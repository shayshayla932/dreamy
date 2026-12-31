package com.shaygu.puff;

/** The affirmation widget. The class keeps its first name so widgets already on a home screen stay there. */
public class AffirmWidgetProvider extends PuffWidgets.Provider {
  @Override
  String kind() {
    return PuffWidgets.LINE;
  }
}
