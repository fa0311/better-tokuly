import type { ReactNode } from "react";

/** On iOS nothing at the edges competes with the app for a drag (`drag-area.android.tsx`). */
export function DragArea({ children }: { children: ReactNode }) {
  return children;
}
