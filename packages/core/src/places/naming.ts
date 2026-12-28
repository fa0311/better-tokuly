import { common, type geo } from "@tokuly/api";
import type { LatLng } from "./model";

/**
 * Whether a place may be written where others read it (a plan, an event): the viewer's own, or a
 * public one. Someone else's place for friends is not passed on (`docs/domains/geo.md`).
 */
export function mayNamePlace(
  place: Pick<geo.Place, "ownerId" | "visibility">,
  viewerId: string | undefined,
): boolean {
  return place.ownerId === viewerId || place.visibility === common.Visibility.PUBLIC;
}

/** A place chosen for something others read. `placeId` is empty for a spot that has no page. */
export interface PickedPlace {
  placeId: string;
  name: string;
  address: string;
  location?: LatLng;
  emoji: string;
}
