package com.shaygu.puff;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.view.View;
import java.io.File;
import java.io.FileOutputStream;
import java.util.Calendar;
import java.util.GregorianCalendar;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.Shadows;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;
import org.robolectric.shadows.ShadowAppWidgetManager;

/**
 * Checks the widgets' rules and draws every size and state with the real drawing code.
 * Run: npm run www && npx cap sync android && cd android && ./gradlew testDebugUnitTest
 * The pictures land in android/app/build/widget-previews/.
 */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 35)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
public class WidgetTest {
  static final File OUT = new File("build/widget-previews");
  static final String[] ART = {"flower", "heart", "path", "orange", "moon", "door", "rainbow"};
  JSONObject copy;
  Context context;

  @Before
  public void setUp() throws Exception {
    OUT.mkdirs();
    context = RuntimeEnvironment.getApplication();
    copy = PuffWidgetState.readCopy(context);
    assertTrue("run npx cap sync android first", copy.has("en"));
  }

  static Calendar at(int hour) {
    return new GregorianCalendar(2026, Calendar.JUNE, 18, hour, 20);
  }

  /** An app state whose last practiced day was `ago` days before June 18, with `streak` days behind it. */
  static JSONObject app(int streak, int ago) throws Exception {
    JSONObject days = new JSONObject();
    for (int i = 0; i < streak; i++) {
      Calendar c = at(12);
      c.add(Calendar.DAY_OF_MONTH, -ago - i);
      days.put(PuffWidgetState.key(c), ART[i % ART.length]);
    }
    Calendar last = at(12);
    last.add(Calendar.DAY_OF_MONTH, -ago);
    return new JSONObject()
        .put("lang", "en").put("line", "I am already enough as I am").put("art", "flower")
        .put("streak", streak).put("last", streak > 0 ? PuffWidgetState.key(last) : "").put("days", days)
        .put("lines", new JSONArray().put(new JSONObject().put("t", "Tonight I will sleep deeply").put("a", "moon")));
  }

  PuffWidgetState state(JSONObject app, int count, int hour) {
    return PuffWidgetState.of(app, count, 0, "", at(hour), copy);
  }

  @Test
  public void streakSurvivesUntilTheDayIsOver() throws Exception {
    assertEquals(12, state(app(12, 1), 0, 9).streak);
    assertEquals("a stroke from the widget counts at once", 13, state(app(12, 1), 1, 9).streak);
    assertEquals("today was already counted by the app", 12, state(app(12, 0), 5, 9).streak);
    assertEquals(0, state(app(12, 2), 0, 9).streak);
    assertEquals(1, state(app(12, 2), 3, 9).streak);
  }

  @Test
  public void moodFollowsTheDay() throws Exception {
    assertEquals("first", state(app(0, 0), 0, 9).mood);
    assertEquals("back", state(app(4, 3), 0, 9).mood);
    assertEquals("morning", state(app(4, 1), 0, 8).mood);
    assertEquals("day", state(app(4, 1), 0, 13).mood);
    assertEquals("evening", state(app(4, 1), 0, 18).mood);
    assertEquals("late", state(app(4, 1), 0, 21).mood);
    assertEquals("asleep", state(app(4, 1), 0, 23).mood);
    assertEquals("started", state(app(4, 0), 12, 13).mood);
    assertEquals("noted", state(app(4, 0), 0, 13).mood);
    assertEquals("done", state(app(4, 0), 33, 13).mood);
    assertEquals("goodnight", state(app(4, 0), 40, 22).mood);
    assertEquals("milestone", state(app(6, 1), 33, 13).mood);
    JSONObject visualized = app(4, 0).put("full", "2026-06-18");
    assertTrue(state(visualized, 0, 13).done);
  }

  @Test
  public void weekEndsToday() throws Exception {
    PuffWidgetState s = state(app(2, 1), 0, 9);
    assertEquals(7, s.week.size());
    assertTrue(s.week.get(6).today);
    assertFalse(s.week.get(6).active);
    assertTrue(s.week.get(5).active && s.week.get(4).active);
    assertFalse(s.week.get(3).active);
    assertEquals("T", s.week.get(6).label);
  }

  @Test
  public void browsingComesBackToTodaysLine() throws Exception {
    JSONObject app = app(3, 1);
    assertEquals("I am already enough as I am", PuffWidgetState.of(app, 0, 0, "", at(9), copy).line);
    assertTrue(PuffWidgetState.of(app, 0, 1, "", at(9), copy).browsing);
    assertFalse(PuffWidgetState.of(app, 0, 2, "", at(9), copy).browsing);
    assertEquals("an update keeps the line the old widget had", "Old line",
        PuffWidgetState.of(new JSONObject(), 0, 0, "Old line", at(9), copy).line);
  }

  @Test
  public void nextChangeIsAlwaysAhead() {
    for (int h = 0; h < 24; h++) {
      long wait = PuffWidgetState.nextChange(at(h)) - at(h).getTimeInMillis();
      assertTrue("hour " + h, wait > 0 && wait <= 6L * 3600000);
    }
  }

  @Test
  public void placedWidgetsDrawAndAnswerTaps() throws Exception {
    AppWidgetManager manager = AppWidgetManager.getInstance(context);
    ShadowAppWidgetManager shadow = Shadows.shadowOf(manager);
    Calendar yesterday = Calendar.getInstance();
    yesterday.add(Calendar.DAY_OF_MONTH, -1);
    AffirmStore.syncState(context, app(3, 1).put("last", PuffWidgetState.key(yesterday)).toString());
    int line = shadow.createWidget(AffirmWidgetProvider.class, R.layout.widget_line_wide);
    int checkin = shadow.createWidget(CheckinWidgetProvider.class, R.layout.widget_picture);
    for (int[] size : new int[][] {{330, 160}, {330, 340}}) {
      Bundle o = new Bundle();
      o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, size[0]);
      o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, size[0]);
      o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, size[1]);
      o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, size[1]);
      manager.updateAppWidgetOptions(line, o);
      PuffWidgets.update(context, manager, line, PuffWidgets.LINE);
      View v = shadow.getViewFor(line);
      assertTrue(v.findViewById(R.id.widget_picture).getContentDescription().toString().startsWith("I am already"));
      assertTrue(v.findViewById(R.id.widget_color).hasOnClickListeners());
      assertEquals(View.VISIBLE, v.findViewById(R.id.widget_next).getVisibility());
    }
    PuffWidgets.update(context, manager, checkin, PuffWidgets.CHECKIN);
    assertTrue(shadow.getViewFor(checkin).findViewById(R.id.widget_picture).getContentDescription().toString().contains("3-day streak"));

    new AffirmWidgetProvider().onReceive(context, new Intent(PuffWidgets.ACTION_COLOR));
    assertEquals(1, AffirmStore.getCountForDay(context, PuffWidgetState.key(Calendar.getInstance())));
    new AffirmWidgetProvider().onReceive(context, new Intent(PuffWidgets.ACTION_NEXT));
    assertTrue(PuffWidgetState.read(context, Calendar.getInstance()).browsing);
  }

  void shot(String name, boolean checkin, float w, float h, PuffWidgetState s) throws Exception {
    Bitmap b = checkin
        ? PuffWidgetArt.checkin(context, w, h, 3, 24, s)
        : PuffWidgetArt.line(context, w, h, 3, 24, s);
    try (FileOutputStream out = new FileOutputStream(new File(OUT, name + ".png"))) {
      b.compress(Bitmap.CompressFormat.PNG, 100, out);
    }
  }

  static final float[][] SIZES = {{164, 172}, {344, 172}, {344, 360}};
  static final String[] SIZE = {"s", "m", "l"};

  @Test
  public void drawPreviews() throws Exception {
    Object[][] moods = {
      {"first", app(0, 0), 0, 10}, {"back", app(5, 4), 0, 10}, {"morning", app(12, 1), 0, 8}, {"day", app(12, 1), 0, 13},
      {"evening", app(12, 1), 0, 18}, {"late", app(12, 1), 0, 21}, {"asleep", app(12, 1), 0, 23}, {"started", app(12, 1), 14, 13},
      {"started_eve", app(12, 1), 21, 18}, {"started_late", app(12, 1), 9, 21}, {"noted", app(13, 0), 0, 13}, {"done", app(12, 1), 33, 13},
      {"done_eve", app(12, 1), 33, 18}, {"goodnight", app(12, 1), 33, 22}, {"milestone", app(29, 1), 33, 13}, {"hundreds", app(364, 1), 0, 13},
    };
    for (Object[] m : moods)
      for (int i = 0; i < 3; i++)
        shot("checkin_" + m[0] + "_" + SIZE[i], true, SIZES[i][0], SIZES[i][1], state((JSONObject) m[1], (int) m[2], (int) m[3]));
    Object[][] lines = {
      {"blank", "I am already enough as I am", "flower", 0}, {"started", "I am already enough as I am", "flower", 14}, {"done", "I am already enough as I am", "flower", 33},
      {"door", "The right work is finding me", "door", 33}, {"heart", "I am loved without trying", "heart", 33}, {"moon", "Tonight I will sleep deeply", "moon", 20},
      {"moon_done", "Tonight I will sleep deeply", "moon", 33},
      {"orange", "My body feels light and strong", "orange", 33}, {"path", "I know where I am going", "path", 26}, {"rainbow", "Good people find their way to me", "rainbow", 33},
      {"sea", "I wake up by the ocean", "sea", 33},
      {"long", "Every day I am becoming the calm, confident and wonderfully generous person I always knew that I could be", "path", 8},
    };
    for (Object[] m : lines)
      for (int i = 0; i < 3; i++)
        shot("line_" + m[0] + "_" + SIZE[i], false, SIZES[i][0], SIZES[i][1], state(app(12, 1).put("line", m[1]).put("art", m[2]), (int) m[3], 13));
    JSONObject zh = app(12, 1).put("lang", "zh").put("line", "我本来的样子，就已经足够好");
    for (int i = 0; i < 3; i++) {
      shot("checkin_zh_" + SIZE[i], true, SIZES[i][0], SIZES[i][1], state(zh, 0, 13));
      shot("line_zh_" + SIZE[i], false, SIZES[i][0], SIZES[i][1], state(zh, 14, 13));
    }
    float[][] odd = {{140, 110}, {150, 220}, {280, 110}, {250, 250}, {400, 190}, {164, 380}};
    for (float[] o : odd) {
      shot("checkin_odd_" + (int) o[0] + "x" + (int) o[1], true, o[0], o[1], state(app(12, 1), 0, 13));
      shot("line_odd_" + (int) o[0] + "x" + (int) o[1], false, o[0], o[1], state(app(12, 1), 14, 13));
    }
  }
}
