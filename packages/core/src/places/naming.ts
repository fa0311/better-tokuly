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

/** What of the places found (or the viewer's own) can be chosen, by `mayNamePlace`. */
export function placeChoices(
  found: readonly (geo.PlaceSearchResult | { place: geo.Place })[],
  viewerId: string | undefined,
): PickedPlace[] {
  return found.flatMap((result): PickedPlace[] => {
    const { place } = result;
    const spot = "position" in result ? result : undefined;
    if (place && !mayNamePlace(place, viewerId)) return [];
    const at = place?.center ?? spot?.position;
    const name = place?.name || spot?.name;
    if (!name) return [];
    return [
      {
        placeId: place?.id ?? "",
        name,
        address: place?.address || spot?.address || "",
        location: at && { lat: at.lat, lng: at.lng },
        emoji: place?.emoji || "📍",
      },
    ];
  });
}
