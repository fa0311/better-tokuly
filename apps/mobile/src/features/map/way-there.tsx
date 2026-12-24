import type { TripTarget } from "@tokuly/core/map";
import { type ReactNode, useState } from "react";
import { TripSheet } from "./trip-sheet";

/**
 * 「向かう」 to a place or a point, wherever its thing is shown, as the web's `useWayThere`: how to go is
 * asked, and the trip starts. Render `sheet` once; `open` is the action's own function.
 */
export function useWayThere(
  to: { placeId?: string; lat: number; lng: number; name: string } | undefined,
): { open(): void; sheet: ReactNode } {
  const [visible, setVisible] = useState(false);
  const target: TripTarget | undefined =
    to &&
    (to.placeId
      ? { case: "placeId", value: to.placeId }
      : { case: "position", value: { lat: to.lat, lng: to.lng } });
  return {
    open: () => setVisible(true),
    sheet: to && target && (
      <TripSheet
        visible={visible}
        onClose={() => setVisible(false)}
        destination={{ target, name: to.name }}
      />
    ),
  };
}
