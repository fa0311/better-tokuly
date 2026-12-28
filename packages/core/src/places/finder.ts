import type { common, geo } from "@tokuly/api";
import type { ClientSource } from "../query";
import { placeKeys } from "./keys";
import { type LatLng, placeEmoji } from "./model";
import { mayNamePlace, type PickedPlace } from "./naming";

/**
 * The one way to find a place, in both apps (`PlaceFinder`): one field, one kind of row. Without
 * words it lists the viewer's own places, then those around; with words, what the server finds by
 * name, the viewer's own first, names of areas too.
 */

/** A row of the finder. `placeId` is empty for an area or an address, which has no page. */
export interface FoundPlace extends PickedPlace {
  /** The viewer's own. */
  mine: boolean;
  /** Whether it may be written where others read it (`mayNamePlace`); an area always may. */
  named: boolean;
  location: LatLng;
  /** How far it is from where the device is; missing while that is not known. */
  distanceMeters?: number;
  friendsVisited: readonly common.UserSummary[];
}

/** Asked to about ten metres: the server is asked for places at a spot, and told of nobody. */
export const askedAt = ({ lat, lng }: LatLng): LatLng => ({
  lat: Number(lat.toFixed(4)),
  lng: Number(lng.toFixed(4)),
});

/** What the server finds for the words, those around `near` first; without words, what is around. */
export const placeFinderQuery = (
  client: ClientSource<typeof geo.PlaceService>,
  words: string,
  near: LatLng | null,
) => {
  const at = near && askedAt(near);
  return {
    queryKey: placeKeys.search(words, at),
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      client().searchPlaces({ query: words, near: at ?? undefined, limit: 20 }, { signal }),
    enabled: words !== "" || at !== null,
    staleTime: 60_000,
  };
};

/** One of the viewer's places has no distance of its own yet; a result of the search brings one. */
type Result = geo.PlaceSearchResult | { place: geo.Place; distanceMeters?: number };

/** Rows of what was found. `forOthers`: it will be read by others, so only by `mayNamePlace`. */
export function foundPlaces(
  results: readonly Result[],
  viewerId: string | undefined,
  { forOthers }: { forOthers: boolean },
): FoundPlace[] {
  return results.flatMap((result): FoundPlace[] => {
    const { place, distanceMeters } = result;
    const spot = "position" in result ? result : undefined;
    if (place && forOthers && !mayNamePlace(place, viewerId)) return [];
    const at = place?.center ?? spot?.position;
    const name = place?.name || spot?.name;
    if (!name || !at) return [];
    return [
      {
        placeId: place?.id ?? "",
        mine: place !== undefined && place.ownerId === viewerId,
        named: !place || mayNamePlace(place, viewerId),
        name,
        address: place?.address || spot?.address || "",
        location: { lat: at.lat, lng: at.lng },
        emoji: place ? placeEmoji(place) : "📍",
        distanceMeters,
        friendsVisited: spot?.friendsVisited ?? [],
      },
    ];
  });
}

/** What stands in the finder before anything is typed: `mine`, then what is `around` and not mine. */
export function placesAtRest(
  mine: readonly geo.Place[],
  around: readonly geo.PlaceSearchResult[],
  viewerId: string | undefined,
  options: { forOthers: boolean },
): { mine: FoundPlace[]; around: FoundPlace[] } {
  const away = new Map(around.map(({ place, distanceMeters }) => [place?.id, distanceMeters]));
  const own = mine.map((place) => ({ place, distanceMeters: away.get(place.id) }));
  return {
    // Where one is comes first; the rest stay in their own order.
    mine: foundPlaces(
      own.sort((a, b) => (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity) || 0),
      viewerId,
      options,
    ),
    around: foundPlaces(
      around.filter(({ place }) => place?.ownerId !== viewerId),
      viewerId,
      options,
    ),
  };
}
