package com.shaygu.puff;

import android.content.Context;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * What both widgets show at one moment. The app may not have been opened for days, so the
 * streak and the state of today are worked out again here instead of trusting the last sync.
 * ios-widget/PuffWidgetState.swift follows the same rules; change both together.
 */
final class PuffWidgetState {
  static final int STROKES = 33;
  private static final int[] MILESTONES = {7, 14, 21, 30, 50, 100, 200, 365};

  static final class Day {
    String label;
    String art = "";
    boolean active;
    boolean today;
  }

  String mood;
  String headline;
  String note;
  /** day, evening or night */
  String scene;
  /** awake, happy or asleep */
  String face;
  int count;
  int streak;
  boolean done;
  /** Puff wears something that reaches past its body, so it is drawn a little smaller. */
  boolean wide;
  final List<Day> week = new ArrayList<>();

  String line;
  String art;
  String strokesNote;
  boolean browsing;
  boolean canBrowse;
  JSONObject copy;

  static String key(Calendar day) {
    return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(day.getTime());
  }

  static PuffWidgetState read(Context context, Calendar now) {
    String today = key(now);
    return of(
        AffirmStore.getState(context),
        AffirmStore.getCountForDay(context, today),
        AffirmStore.getBrowse(context, today),
        AffirmStore.getLine(context),
        now,
        readCopy(context));
  }

  static PuffWidgetState of(
      JSONObject app, int count, int browse, String oldLine, Calendar now, JSONObject allCopy) {
    PuffWidgetState s = new PuffWidgetState();
    s.copy = allCopy.optJSONObject("zh".equals(app.optString("lang")) ? "zh" : "en");
    if (s.copy == null) s.copy = new JSONObject();
    String today = key(now);
    Calendar before = (Calendar) now.clone();
    before.add(Calendar.DAY_OF_MONTH, -1);
    String yesterday = key(before);

    JSONObject days = app.optJSONObject("days");
    if (days == null) days = new JSONObject();
    String last = app.optString("last", "");
    boolean active = count > 0 || days.has(today) || today.equals(last);
    s.count = count;
    s.wide = app.optBoolean("wide");
    s.done = count >= STROKES || today.equals(app.optString("full", ""));
    if (today.equals(last)) s.streak = Math.max(1, app.optInt("streak", 0));
    else s.streak = (yesterday.equals(last) ? app.optInt("streak", 0) : 0) + (active ? 1 : 0);

    int hour = now.get(Calendar.HOUR_OF_DAY);
    boolean night = hour >= 21 || hour < 5;
    boolean asleep = hour >= 23 || hour < 5;
    s.scene = night ? "night" : hour >= 17 ? "evening" : "day";
    boolean milestone = false;
    for (int m : MILESTONES) milestone |= m == s.streak;

    if (s.done) s.mood = milestone ? "milestone" : night ? "goodnight" : "done";
    else if (count > 0) s.mood = "started";
    else if (active) s.mood = "noted";
    else if (last.isEmpty()) s.mood = "first";
    else if (asleep) s.mood = "asleep";
    else if (s.streak == 0) s.mood = "back";
    else s.mood = night ? "late" : hour >= 17 ? "evening" : hour >= 11 ? "day" : "morning";
    s.face = "asleep".equals(s.mood) || (s.done && night) ? "asleep" : active ? "happy" : "awake";

    JSONObject moods = s.copy.optJSONObject("checkin");
    JSONArray words = moods == null ? null : moods.optJSONArray(s.mood);
    s.headline = s.fill(words == null ? "" : words.optString(0));
    s.note = s.fill(words == null ? "" : words.optString(1));

    JSONArray names = s.copy.optJSONArray("week");
    for (int i = 6; i >= 0; i--) {
      Calendar c = (Calendar) now.clone();
      c.add(Calendar.DAY_OF_MONTH, -i);
      Day d = new Day();
      String k = key(c);
      d.today = i == 0;
      d.active = days.has(k) || (d.today && active);
      d.art = days.optString(k, "");
      if (d.active && d.art.isEmpty()) d.art = app.optString("art", "flower");
      d.label = names == null ? "" : names.optString(c.get(Calendar.DAY_OF_WEEK) - 1);
      s.week.add(d);
    }

    s.line = app.optString("line", "").trim();
    if (s.line.isEmpty()) s.line = oldLine == null ? "" : oldLine.trim();
    s.art = app.optString("art", "flower");
    JSONArray lines = app.optJSONArray("lines");
    int others = lines == null ? 0 : lines.length();
    s.canBrowse = others > 0 && !s.line.isEmpty();
    int at = s.canBrowse ? browse % (others + 1) : 0;
    JSONObject other = at > 0 ? lines.optJSONObject(at - 1) : null;
    if (other != null) {
      s.browsing = true;
      s.line = other.optString("t");
      s.art = other.optString("a", "flower");
    }
    if (s.line.isEmpty()) s.line = s.copy.optString("line");
    s.strokesNote =
        s.fill(
            s.copy.optString(
                s.browsing ? "saved" : s.done ? "strokesAll" : count > 0 ? "strokes" : "strokes0"));
    return s;
  }

  String fill(String text) {
    return text.replace("{n}", String.valueOf(count))
        .replace("{left}", String.valueOf(Math.max(0, STROKES - count)))
        .replace("{streak}", String.valueOf(streak));
  }

  String streakLabel() {
    return fill(copy.optString("streakLabel"));
  }

  /** The next time of day at which the widgets look different. */
  static long nextChange(Calendar now) {
    int[] hours = {0, 5, 11, 17, 21, 23, 24};
    Calendar next = (Calendar) now.clone();
    int hour = now.get(Calendar.HOUR_OF_DAY);
    for (int h : hours) {
      if (h <= hour) continue;
      next.set(Calendar.HOUR_OF_DAY, h % 24);
      if (h == 24) next.add(Calendar.DAY_OF_MONTH, 1);
      break;
    }
    next.set(Calendar.MINUTE, 0);
    next.set(Calendar.SECOND, 5);
    next.set(Calendar.MILLISECOND, 0);
    return next.getTimeInMillis();
  }

  private static JSONObject copyCache;

  static JSONObject readCopy(Context context) {
    if (copyCache != null) return copyCache;
    try (InputStream in = context.getAssets().open(PuffWidgetArt.ROOT + "widgets/copy.json")) {
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      byte[] buffer = new byte[4096];
      for (int n = in.read(buffer); n > 0; n = in.read(buffer)) out.write(buffer, 0, n);
      return copyCache = new JSONObject(out.toString("UTF-8"));
    } catch (Exception e) {
      return new JSONObject();
    }
  }
}
