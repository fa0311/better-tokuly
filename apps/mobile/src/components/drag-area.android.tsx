import { requireNativeView, requireOptionalNativeModule } from "expo";
import type { ReactNode } from "react";
import type { ViewProps } from "react-native";

/** `modules/tokuly-drag-area`; `null` in a build from before it. */
const NativeArea = requireOptionalNativeModule("TokulyDragArea")
  ? requireNativeView<ViewProps>("TokulyDragArea")
  : null;

/**
 * Around a control at the side of the screen that is dragged: a drag that begins on it is the
 * control's, and not the system's back gesture.
 */
export function DragArea({ children }: { children: ReactNode }) {
  return NativeArea ? <NativeArea>{children}</NativeArea> : children;
}
