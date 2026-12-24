import { requireNativeView, requireOptionalNativeModule } from "expo";
import type { ReactNode } from "react";
import { StyleSheet, type ViewProps } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

/** `modules/tokuly-toast-area`; `null` in a build without it (an older development client). */
const NativeArea = requireOptionalNativeModule("TokulyToastArea")
  ? requireNativeView<ViewProps>("TokulyToastArea")
  : null;

/**
 * Lies over the content of its window and holds its toasts: a touch that begins on a toast is the
 * toast's, whatever is under it (a sheet would take the drag), and one beside it passes through.
 */
export function ToastArea({ children }: { children: ReactNode }) {
  if (!NativeArea) return children;
  return (
    <NativeArea style={styles.area}>
      {/* A sheet's window has no gesture root; where there is one already this is a plain view. */}
      <GestureHandlerRootView style={StyleSheet.absoluteFill}>{children}</GestureHandlerRootView>
    </NativeArea>
  );
}

const styles = StyleSheet.create({
  // Above the screens of the navigation, which have an elevation of their own.
  area: { ...StyleSheet.absoluteFill, elevation: 9999 },
});
