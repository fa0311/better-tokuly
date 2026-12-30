import { requireNativeView, requireOptionalNativeModule } from "expo";
import type { ViewProps } from "react-native";

// A build from before it does not have it.
const NativeWindowKeyboard = requireOptionalNativeModule("TokulyWindowKeyboard")
  ? requireNativeView<ViewProps>("TokulyWindowKeyboard")
  : null;

/**
 * In a window of the platform's own that React Native draws in (a sheet): makes the keyboard library
 * follow the keyboard and the focused field there (`modules/tokuly-window-keyboard`).
 */
export const WindowKeyboard = () =>
  NativeWindowKeyboard && <NativeWindowKeyboard pointerEvents="none" style={{ height: 0 }} />;
