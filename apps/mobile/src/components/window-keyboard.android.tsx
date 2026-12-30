import { requireNativeView, requireOptionalNativeModule } from "expo";
import { findNodeHandle, type HostInstance, type ViewProps } from "react-native";

// A build from before it does not have it, or only its view.
const native = requireOptionalNativeModule<{
  typeOn?(field: number): Promise<void>;
  pageUnder?: boolean;
}>("TokulyWindowKeyboard");
const NativeWindowKeyboard = native ? requireNativeView<ViewProps>("TokulyWindowKeyboard") : null;
const NativePageUnder = native?.pageUnder
  ? requireNativeView<ViewProps & { covered: boolean }>("TokulyWindowKeyboard", "PageUnderView")
  : null;

/**
 * In a window of the platform's own that React Native draws in (a sheet): makes the keyboard library
 * follow the keyboard and the focused field there (`modules/tokuly-window-keyboard`).
 */
export const WindowKeyboard = () =>
  NativeWindowKeyboard && <NativeWindowKeyboard pointerEvents="none" style={{ height: 0 }} />;

/**
 * In the page a window over it is opened from (a sheet, a full-screen modal): while that is up (`covered`) no field of
 * the page takes the focus. Android gives it by itself once a key is typed in the other window, and would bring the
 * keyboard up over the page when that is gone.
 */
export const PageUnder = ({ covered }: { covered: boolean }) =>
  NativePageUnder && (
    <NativePageUnder
      covered={covered}
      pointerEvents="none"
      style={{ position: "absolute", width: 0, height: 0 }}
    />
  );

/** Brings the keyboard back to a field, its caret where it was, once the window it is in is in front again. */
export function typeOn(input: HostInstance) {
  const field = findNodeHandle(input);
  if (field) void native?.typeOn?.(field);
}
