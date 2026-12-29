import { NavigationBar } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import { useScreenInFront } from "#/lib/screen-in-front";
import { useTheme } from "#/lib/theme";

/** Which of the system's bars lie on a surface: both, or under a header the navigation bar alone. */
export type Bars = "both" | "bottom";

/**
 * The one place that says what the system's bars look like. The last one drawn counts, for the bars it
 * names, and what was said before it holds again once it is gone: the app says its theme under all its
 * screens, a full-screen modal that of its window, and what is dark whatever the theme says so for the
 * bars that lie on it (`on="dark"`: a photo, a video, a story, a camera). A screen with another one in
 * front of it says nothing.
 */
export function SystemBars({
  on = "theme",
  bars = "both",
}: {
  on?: "theme" | "dark";
  bars?: Bars;
}) {
  const { dark } = useTheme();
  if (!useScreenInFront()) return null;
  const style = on === "dark" || dark ? "light" : "dark";
  return (
    <>
      {bars === "both" && <StatusBar style={style} />}
      <NavigationBar style={style} />
    </>
  );
}
