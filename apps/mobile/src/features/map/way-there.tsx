import { wayTo } from "@tokuly/core/map";
import { type ReactNode, useState } from "react";
import { TripSheet } from "./trip-sheet";

/**
 * 「向かう」 to a plan, a place or a point, wherever its thing is shown, as the web's `useWayThere`: how to go is
 * asked, and the trip starts. Render `sheet` once; `open` is the action's own function.
 */
export function useWayThere(to: Parameters<typeof wayTo>[0] | undefined): {
  open(): void;
  sheet: ReactNode;
} {
  const [visible, setVisible] = useState(false);
  return {
    open: () => setVisible(true),
    sheet: to && (
      <TripSheet visible={visible} onClose={() => setVisible(false)} destination={wayTo(to)} />
    ),
  };
}
