package com.shaygu.puff;

/** The check-in widget: Puff changes with the hour, the streak and what was colored in today. */
public class CheckinWidgetProvider extends PuffWidgets.Provider {
  @Override
  String kind() {
    return PuffWidgets.CHECKIN;
  }
}
