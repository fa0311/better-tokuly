/** The library that draws home-screen widgets (`react-native-android-widget`). */
export type HomeWidgets = typeof import("react-native-android-widget");

/** Only Android builds have a widget (`home-widget.android.ts`). */
export const homeWidgets: HomeWidgets | null = null;
