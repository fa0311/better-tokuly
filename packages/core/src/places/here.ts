import { geo, toMillis } from "@tokuly/api";
import { distanceMeters } from "../format";

/** How old a pin may be for its owner to still count as being there. */
const FRESH_MS = 15 * 60_000;

/**
 * The user IDs of the friends who are at a place right now, from the pins the viewer's map shows:
 * it says nothing they could not already see there. Approximate, paused and stale pins do not count.
 */
export function friendsAt(
  place: Pick<geo.Place, "center" | "radiusMeters">,
  pins: Iterable<geo.FriendLocation>,
  now: number,
): string[] {
  const { center } = place;
  if (!center) return [];
  return [...pins].flatMap((pin) =>
    pin.position &&
    pin.precision === geo.GhostMode.PRECISE &&
    !pin.sharingPaused &&
    now - toMillis(pin.recordedAt) <= FRESH_MS &&
    distanceMeters(center, pin.position) <= (place.radiusMeters || 100)
      ? [pin.userId]
      : [],
  );
}
