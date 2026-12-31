package com.shaygu.puff;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Resources;
import android.graphics.Bitmap;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Process;
import android.util.DisplayMetrics;
import android.view.View;
import android.widget.RemoteViews;
import java.util.Calendar;

/** Everything the two home-screen widgets share: sizes, taps, redraws and pinning. */
final class PuffWidgets {
  static final String LINE = "line";
  static final String CHECKIN = "checkin";
  static final String ACTION_COLOR = "com.shaygu.puff.ACTION_WIDGET_AFFIRM";
  static final String ACTION_NEXT = "com.shaygu.puff.ACTION_WIDGET_NEXT";
  static final String ACTION_TICK = "com.shaygu.puff.ACTION_WIDGET_TICK";

  private PuffWidgets() {}

  abstract static class Provider extends AppWidgetProvider {
    abstract String kind();

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
      for (int id : ids) update(context, manager, id, kind());
      scheduleNextLook(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
      update(context, manager, id, kind());
    }

    @Override
    public void onDisabled(Context context) {
      if (!anyPlaced(context)) alarms(context).cancel(tick(context));
    }

    @Override
    public void onReceive(Context context, Intent intent) {
      super.onReceive(context, intent);
      String action = intent == null ? null : intent.getAction();
      if (action == null) return;
      String today = PuffWidgetState.key(Calendar.getInstance());
      switch (action) {
        case ACTION_COLOR:
          AffirmStore.incrementToday(context, today);
          updateAll(context);
          break;
        case ACTION_NEXT:
          AffirmStore.browseNext(context, today);
          updateAll(context);
          break;
        case ACTION_TICK:
        case Intent.ACTION_TIME_CHANGED:
        case Intent.ACTION_TIMEZONE_CHANGED:
          updateAll(context);
          break;
        default:
          break;
      }
    }
  }

  private static Class<?> provider(String kind) {
    return CHECKIN.equals(kind) ? CheckinWidgetProvider.class : AffirmWidgetProvider.class;
  }

  private static int[] placed(Context context, String kind) {
    return AppWidgetManager.getInstance(context).getAppWidgetIds(new ComponentName(context, provider(kind)));
  }

  private static boolean anyPlaced(Context context) {
    return placed(context, LINE).length + placed(context, CHECKIN).length > 0;
  }

  private static Handler background;

  /** For calls from the app: practice saves on every tap, so wait for a pause and draw off the main thread. */
  static synchronized void updateSoon(Context context) {
    if (background == null) {
      HandlerThread thread = new HandlerThread("puff-widgets", Process.THREAD_PRIORITY_BACKGROUND);
      thread.start();
      background = new Handler(thread.getLooper());
    }
    Context app = context.getApplicationContext();
    background.removeCallbacksAndMessages(null);
    background.postDelayed(() -> updateAll(app), 700);
  }

  static void updateAll(Context context) {
    AppWidgetManager manager = AppWidgetManager.getInstance(context);
    if (manager == null || !anyPlaced(context)) return;
    for (String kind : new String[] {LINE, CHECKIN})
      for (int id : placed(context, kind)) update(context, manager, id, kind);
    scheduleNextLook(context);
  }

  static void update(Context context, AppWidgetManager manager, int id, String kind) {
    Bundle o = manager.getAppWidgetOptions(id);
    float minW = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
    float minH = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0);
    float maxW = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, 0);
    float maxH = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
    if (minW < 40 || maxH < 40) {
      minW = maxW = CHECKIN.equals(kind) ? 160 : 330;
      minH = maxH = 160;
    }
    PuffWidgetState state = PuffWidgetState.read(context, Calendar.getInstance());
    // the launcher reports the narrow and tall size for portrait, the wide and short one for landscape
    RemoteViews upright = views(context, kind, minW, maxH, state);
    boolean turns = maxW > minW + 1 || maxH > minH + 1;
    manager.updateAppWidget(
        id, turns ? new RemoteViews(views(context, kind, maxW, minH, state), upright) : upright);
  }

  private static RemoteViews views(Context context, String kind, float w, float h, PuffWidgetState s) {
    DisplayMetrics screen = context.getResources().getDisplayMetrics();
    float scale = screen.density;
    // both orientations travel in one update, and the system refuses more than 1.5 screens of pixels in all
    float most = screen.widthPixels * (float) screen.heightPixels * 0.6f;
    float pixels = w * h * scale * scale;
    if (pixels > most) scale *= (float) Math.sqrt(most / pixels);

    boolean checkin = CHECKIN.equals(kind);
    PuffWidgetArt.Shape shape = PuffWidgetArt.shape(w, h);
    int layout =
        checkin || shape == PuffWidgetArt.Shape.SMALL
            ? R.layout.widget_picture
            : shape == PuffWidgetArt.Shape.WIDE ? R.layout.widget_line_wide : R.layout.widget_line_large;
    float radius = cornerRadius(context);
    Bitmap picture =
        checkin
            ? PuffWidgetArt.checkin(context, w, h, scale, radius, s)
            : PuffWidgetArt.line(context, w, h, scale, radius, s);

    RemoteViews views = new RemoteViews(context.getPackageName(), layout);
    views.setImageViewBitmap(R.id.widget_picture, picture);
    views.setContentDescription(
        R.id.widget_picture,
        checkin
            ? s.headline.replace('\n', ' ') + ". " + s.note + ". " + s.streakLabel()
            : s.line + ". " + s.strokesNote);
    views.setOnClickPendingIntent(android.R.id.background, open(context));
    if (layout != R.layout.widget_picture) {
      // the drawing colors in today's line; another saved line has nothing to color, so it opens the app
      views.setOnClickPendingIntent(R.id.widget_color, s.browsing ? open(context) : send(context, ACTION_COLOR, 1));
      views.setContentDescription(R.id.widget_color, s.copy.optString("color"));
      views.setViewVisibility(R.id.widget_next, s.canBrowse ? View.VISIBLE : View.GONE);
      views.setOnClickPendingIntent(R.id.widget_next, send(context, ACTION_NEXT, 3));
      views.setContentDescription(R.id.widget_next, s.copy.optString("next"));
    }
    return views;
  }

  private static float cornerRadius(Context context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return 24;
    Resources r = context.getResources();
    return r.getDimension(android.R.dimen.system_app_widget_background_radius) / r.getDisplayMetrics().density;
  }

  private static PendingIntent open(Context context) {
    Intent intent = new Intent(context, MainActivity.class);
    intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
    return PendingIntent.getActivity(
        context, 2, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  private static PendingIntent send(Context context, String action, int code) {
    Intent intent = new Intent(context, AffirmWidgetProvider.class).setAction(action);
    return PendingIntent.getBroadcast(
        context, code, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  /* ---------- the look changes with the hour, so redraw then; never wakes the phone up ---------- */

  private static AlarmManager alarms(Context context) {
    return (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
  }

  private static PendingIntent tick(Context context) {
    return send(context, ACTION_TICK, 4);
  }

  private static void scheduleNextLook(Context context) {
    alarms(context).set(AlarmManager.RTC, PuffWidgetState.nextChange(Calendar.getInstance()), tick(context));
  }

  /* ---------- "add to home screen" from inside the app ---------- */

  static boolean canPin(Context context) {
    return Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
        && AppWidgetManager.getInstance(context).isRequestPinAppWidgetSupported();
  }

  static boolean pin(Context context, String kind) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || !canPin(context)) return false;
    return AppWidgetManager.getInstance(context)
        .requestPinAppWidget(new ComponentName(context, provider(kind)), null, null);
  }
}
