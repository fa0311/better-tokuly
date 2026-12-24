import type { QueryClient } from "@tanstack/query-core";
import { geo } from "@tokuly/api";
import type { ClientSource } from "../query";
import { mapKeys } from "./keys";

/**
 * Whether what the viewer posts now goes on the map: the server's answer, from the check that
 * decides it when they post. A position grows old and a new one arrives while a composer is open,
 * so it asks again.
 */
export const postedPlaceQuery = (client: ClientSource<typeof geo.LocationService>) => ({
  queryKey: mapKeys.postedPlace,
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    (await client().getMyLocation({}, { signal })).postedPlace,
  staleTime: 0,
  refetchInterval: 30_000,
});

/**
 * Where the author is now, sent while a composer is open: the server puts what is posted where its
 * newest position of them is, which may be from the last time a map was open. `report` takes one fix
 * and sends it, by its own rules on whether this device shares at all; the answer above is asked
 * again once it is there.
 */
export const postingFixQuery = (report: () => Promise<unknown>) => ({
  queryKey: mapKeys.postingFix,
  queryFn: async ({ client }: { client: QueryClient }) => {
    // Without a fix the last position stands, as it does for a device that does not share.
    await report().catch(() => undefined);
    await client.invalidateQueries({ queryKey: mapKeys.postedPlace });
    return true;
  },
  staleTime: 0,
  gcTime: 0,
  // They may walk on while they write.
  refetchInterval: 60_000,
});

/**
 * Why it does not, as the key of the words; `undefined` when it does, and while that is not known
 * (no answer, a server that does not say): the server decides all the same. While the first fix is
 * `looking`ed for, there is only none yet.
 */
export function postedPlaceRefusal(place: geo.PostedPlace | undefined, looking = false) {
  if (place === geo.PostedPlace.NO_POSITION)
    return looking ? ("onTheMap.looking" as const) : ("onTheMap.noPosition" as const);
  return undefined;
}

/**
 * Whether the choice starts off: they hide their position from everybody, and so say on each thing
 * that it is to be on the map. Otherwise it starts as the setting is.
 */
export const postedPlaceStartsOff = (place: geo.PostedPlace | undefined) =>
  place === geo.PostedPlace.STARTS_OFF;
