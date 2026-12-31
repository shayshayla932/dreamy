package com.shaygu.puff;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;
import org.json.JSONObject;

public final class AffirmStore {
  private static final String PREFS = "affirm_pingu_widget";
  private static final String KEY_DAY = "day";
  private static final String KEY_COUNT = "count";
  private static final String KEY_LINE = "line";
  private static final String KEY_STREAK = "streak";
  private static final String KEY_STATE = "state";
  private static final String KEY_BROWSE = "browse";
  private static final String KEY_BROWSE_DAY = "browse_day";

  private AffirmStore() {}

  private static SharedPreferences prefs(Context context) {
    return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
  }

  public static void syncToday(Context context, String day, int count) {
    if (day == null || day.isEmpty()) return;
    prefs(context)
      .edit()
      .putString(KEY_DAY, day)
      .putInt(KEY_COUNT, Math.max(0, count))
      .apply();
  }

  public static int getCountForDay(Context context, String day) {
    SharedPreferences p = prefs(context);
    String storedDay = p.getString(KEY_DAY, "");
    if (day == null || !day.equals(storedDay)) return 0;
    return p.getInt(KEY_COUNT, 0);
  }

  public static String getTodayJson(Context context, String day) {
    try {
      JSONObject obj = new JSONObject();
      SharedPreferences p = prefs(context);
      String storedDay = p.getString(KEY_DAY, day);
      int count = storedDay != null && storedDay.equals(day) ? p.getInt(KEY_COUNT, 0) : 0;
      obj.put("day", day);
      obj.put("count", count);
      return obj.toString();
    } catch (Exception e) {
      return "{\"day\":\"" + day + "\",\"count\":0}";
    }
  }

  public static int incrementToday(Context context, String day) {
    SharedPreferences p = prefs(context);
    String storedDay = p.getString(KEY_DAY, "");
    int count = day.equals(storedDay) ? p.getInt(KEY_COUNT, 0) : 0;
    count += 1;
    p.edit().putString(KEY_DAY, day).putInt(KEY_COUNT, count).apply();
    return count;
  }

  public static void syncWidget(Context context, String line, int streak) {
    prefs(context)
      .edit()
      .putString(KEY_LINE, line == null ? "" : line.trim())
      .putInt(KEY_STREAK, Math.max(0, streak))
      .apply();
  }

  public static String getLine(Context context) {
    return prefs(context).getString(KEY_LINE, "");
  }

  public static int getStreak(Context context) {
    return prefs(context).getInt(KEY_STREAK, 0);
  }

  /** Everything the widgets need from the app, written by puff-widget.js. */
  public static void syncState(Context context, String json) {
    if (json == null || json.length() > 60000) return;
    try {
      new JSONObject(json);
    } catch (Exception e) {
      return;
    }
    prefs(context).edit().putString(KEY_STATE, json).apply();
  }

  public static JSONObject getState(Context context) {
    try {
      return new JSONObject(prefs(context).getString(KEY_STATE, "{}"));
    } catch (Exception e) {
      return new JSONObject();
    }
  }

  /** How many times "show another line" was tapped today. A new day starts at today's line again. */
  public static int getBrowse(Context context, String day) {
    SharedPreferences p = prefs(context);
    return day.equals(p.getString(KEY_BROWSE_DAY, "")) ? p.getInt(KEY_BROWSE, 0) : 0;
  }

  public static void browseNext(Context context, String day) {
    int next = getBrowse(context, day) + 1;
    prefs(context).edit().putString(KEY_BROWSE_DAY, day).putInt(KEY_BROWSE, next).apply();
  }

  /** Puff as dressed in the app, one picture per face: awake, happy, asleep. */
  static File puffFile(Context context, String face) {
    return new File(context.getFilesDir(), "widget_puff_" + face + ".png");
  }

  public static boolean savePuff(Context context, String face, String base64) {
    if (!"awake".equals(face) && !"happy".equals(face) && !"asleep".equals(face)) return false;
    if (base64 == null || base64.length() > 3000000) return false;
    try {
      byte[] png = Base64.decode(base64, Base64.DEFAULT);
      if (png.length < 100) return false;
      File target = puffFile(context, face);
      File fresh = new File(target.getPath() + ".tmp");
      try (FileOutputStream out = new FileOutputStream(fresh)) {
        out.write(png);
      }
      return fresh.renameTo(target);
    } catch (Exception e) {
      return false;
    }
  }
}
