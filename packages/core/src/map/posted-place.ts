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
 * Why it does not, as the key of the words; `undefined` when it does, and while that is not known
 * (no answer, a server that does not say): the server decides all the same.
 */
export function postedPlaceRefusal(place: geo.PostedPlace | undefined) {
  if (place === geo.PostedPlace.NO_POSITION) return "onTheMap.noPosition" as const;
  return undefined;
}

/**
 * Whether the choice starts off: they hide their position from everybody, and so say on each thing
 * that it is to be on the map. Otherwise it starts as the setting is.
 */
export const postedPlaceStartsOff = (place: geo.PostedPlace | undefined) =>
  place === geo.PostedPlace.STARTS_OFF;
