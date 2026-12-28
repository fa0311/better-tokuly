import type { ReactNode } from "react";

/** iOS draws the toasts in a window above the sheets, where nothing competes for a touch. */
export function ToastArea({ children }: { inSheet: boolean; children: ReactNode }) {
  return children;
}
