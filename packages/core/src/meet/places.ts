import { common, type geo } from "@tokuly/api";
import { distanceMeters } from "../format";
import type { MapPoint } from "../map/address";
import { placeKeys } from "../places/keys";
import { type PickedPlace, placeChoices } from "../places/naming";
import type { ClientSource } from "../query";
import { furthest, type Middle } from "./middle";

/** What the server gives of the places around a point at once, and how many of them are proposed. */
const READ = 50;
const PROPOSED = 12;
/** Places this much further from the middle or less are as near to it as another. */
const STEP_METERS = 100;

/** Asked to about ten metres: the server is asked for places at a spot, and told of nobody. */
const askedAt = ({ lat, lng }: MapPoint): MapPoint => ({
  lat: Number(lat.toFixed(4)),
  lng: Number(lng.toFixed(4)),
});

/** The places around the middle, by the search the map and the check-in ask. */
export const placesAround = (
  client: ClientSource<typeof geo.PlaceService>,
  { at }: Pick<Middle, "at">,
) => {
  const near = askedAt(at);
  return {
    queryKey: placeKeys.search("", near),
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      client().searchPlaces({ query: "", near, limit: READ }, { signal }),
    // The list is read and tapped: it is not another one by itself.
    staleTime: Number.POSITIVE_INFINITY,
  };
};

export interface Proposal extends PickedPlace {
  location: MapPoint;
  fromMiddle: number;
}

/**
 * The places to meet at: what everybody asked may read the name of, and nothing that is only the
 * viewer's own (their home). The nearest to the middle first; of those as near, the one with the
 * shorter way for whoever comes from furthest.
 */
export function proposals(
  found: readonly geo.PlaceSearchResult[],
  { at, points }: Pick<Middle, "at" | "points">,
  viewerId: string | undefined,
): Proposal[] {
  const open = found.filter(({ place }) => place?.visibility !== common.Visibility.PRIVATE);
  return placeChoices(open, viewerId)
    .flatMap((place) => {
      const { location } = place;
      // Without a place of its own there is nothing a plan could name (`placeId`).
      if (!location || !place.placeId) return [];
      const fromMiddle = distanceMeters(at, location);
      const way = furthest(location, points);
      return [{ ...place, location, fromMiddle, way }];
    })
    .sort(
      (a, b) =>
        Math.floor(a.fromMiddle / STEP_METERS) - Math.floor(b.fromMiddle / STEP_METERS) ||
        a.way - b.way ||
        a.placeId.localeCompare(b.placeId),
    )
    .slice(0, PROPOSED)
    .map(({ way: _way, ...proposal }) => proposal);
}

/**
 * The form of a new plan with these friends asked along, at that place or, without one, with the
 * place still open. It carries nothing else: from the middle, or from who was reckoned with, a
 * friend could work out where another is whose position they do not see (`docs/domains/geo.md`).
 */
export const meetPlanPath = (
  userIds: readonly string[],
  place?: Pick<PickedPlace, "placeId">,
): string =>
  `/plans/new?invite=${encodeURIComponent(userIds.join(","))}${
    place ? `&place=${encodeURIComponent(place.placeId)}` : ""
  }`;
