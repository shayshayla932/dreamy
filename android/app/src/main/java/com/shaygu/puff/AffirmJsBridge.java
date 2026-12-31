package com.shaygu.puff;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class AffirmJsBridge {
  private final Activity activity;

  public AffirmJsBridge(Activity activity) {
    this.activity = activity;
  }

  private String todayKey() {
    return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
  }

  @JavascriptInterface
  public void syncToday(String day, int count) {
    AffirmStore.syncToday(activity, day, count);
    PuffWidgets.updateSoon(activity);
  }

  @JavascriptInterface
  public void syncWidget(String line, int streak) {
    AffirmStore.syncWidget(activity, line, streak);
    PuffWidgets.updateSoon(activity);
  }

  @JavascriptInterface
  public void syncWidgetState(String json) {
    AffirmStore.syncState(activity, json);
    PuffWidgets.updateSoon(activity);
  }

  @JavascriptInterface
  public boolean saveWidgetPuff(String face, String base64) {
    return AffirmStore.savePuff(activity, face, base64);
  }

  @JavascriptInterface
  public boolean canPinWidget() {
    return PuffWidgets.canPin(activity);
  }

  @JavascriptInterface
  public boolean pinWidget(String kind) {
    return PuffWidgets.pin(activity, kind);
  }

  @JavascriptInterface
  public String getToday() {
    return AffirmStore.getTodayJson(activity, todayKey());
  }

  @JavascriptInterface
  public void close() {
    activity.runOnUiThread(activity::finish);
  }
}
