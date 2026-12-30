import { requireNativeView, requireOptionalNativeModule } from "expo";
import { findNodeHandle, type HostInstance, type ViewProps } from "react-native";

// A build from before it does not have it, or only its view.
const native = requireOptionalNativeModule<{ typeOn?(field: number): Promise<void> }>(
  "TokulyWindowKeyboard",
);
const NativeWindowKeyboard = native ? requireNativeView<ViewProps>("TokulyWindowKeyboard") : null;

/**
 * In a window of the platform's own that React Native draws in (a sheet): makes the keyboard library
 * follow the keyboard and the focused field there (`modules/tokuly-window-keyboard`).
 */
export const WindowKeyboard = () =>
  NativeWindowKeyboard && <NativeWindowKeyboard pointerEvents="none" style={{ height: 0 }} />;

/** Brings the keyboard back to a field, its caret where it was, once the window it is in is in front again. */
export function typeOn(input: HostInstance) {
  const field = findNodeHandle(input);
  if (field) void native?.typeOn?.(field);
}
