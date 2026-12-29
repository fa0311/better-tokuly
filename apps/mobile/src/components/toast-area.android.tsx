import { requireNativeView, requireOptionalNativeModule } from "expo";
import type { ReactNode } from "react";
import { StyleSheet, useWindowDimensions, type ViewProps } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSheetPlace } from "#/lib/layout";

/** `modules/tokuly-toast-area`; `null` in a build without it (an older development client). */
const native = requireOptionalNativeModule<{ overWindow?: boolean }>("TokulyToastArea");
const NativeArea = native ? requireNativeView<ViewProps>("TokulyToastArea") : null;
const WindowArea = native?.overWindow
  ? requireNativeView<ViewProps>("TokulyToastArea", "WindowToastAreaView")
  : null;

/**
 * Lies over the content of its window and holds its toasts: a swipe that begins on a toast is the
 * toast's, whatever is under it (a sheet would take the drag), as is a press of its button. A tap on it
 * is for what lies under it, and a touch beside it passes through.
 * In a sheet it lies over the sheet's whole window, not over the sheet, so that the toasts stand at
 * the top of the screen there too and not on what the sheet asks.
 */
export function ToastArea({ inSheet, children }: { inSheet: boolean; children: ReactNode }) {
  const { height } = useWindowDimensions();
  const { window: width } = useSheetPlace();
  // No gesture root reaches there; where there is one already this is a plain view.
  const root = (
    <GestureHandlerRootView style={StyleSheet.absoluteFill}>{children}</GestureHandlerRootView>
  );
  if (inSheet && WindowArea)
    return <WindowArea style={{ position: "absolute", width, height }}>{root}</WindowArea>;
  if (!NativeArea) return children;
  return <NativeArea style={styles.area}>{root}</NativeArea>;
}

const styles = StyleSheet.create({
  // Above the screens of the navigation, which have an elevation of their own.
  area: { ...StyleSheet.absoluteFill, elevation: 9999 },
});
