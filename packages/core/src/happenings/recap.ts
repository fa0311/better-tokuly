import type { feed } from "@tokuly/api";
import { length } from "@turf/length";
import { mapKeys } from "../map/keys";
import { type ClientSource, journal } from "../query";
import type { Listing } from "./listing";
import type { Happening, Point } from "./model";
import { listedHappenings, type Standing } from "./sources";

/**
 * One trip's recap, for the sheet that is open on it, however long ago the trip was. It is a listing
 * like the map's own: what leaves the map (`./listing`) leaves this one too, the whole recap or one
 * thing posted on the way.
 */
export const recapListing = (
  client: ClientSource<typeof feed.HappeningService>,
  whereId: string,
) => ({
  queryKey: mapKeys.happeningsIn(`recap:${whereId}`),
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<Listing> =>
    (await client().listHappenings({ whereId }, { signal })).happenings,
  persister: journal,
  staleTime: 60_000,
});

/**
 * The recap in its listing; `null` when it is not on the map (any more). Not simply the first of the
 * listing: what is pushed from anywhere is in every one.
 */
export function recapIn(listing: Listing, whereId: string, standing: Standing): Happening | null {
  const entry = listing.find(({ activity }) => activity?.where?.id === whereId);
  const [thing] = entry ? listedHappenings([entry], standing) : [];
  return thing?.way ? thing : null;
}

/** How long a way is on the ground. */
export const wayMeters = (points: readonly Point[]): number =>
  length(
    {
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: points.map(({ lng, lat }) => [lng, lat]) },
    },
    { units: "meters" },
  );
