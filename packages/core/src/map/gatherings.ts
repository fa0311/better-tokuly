import type { QueryClient } from "@tanstack/query-core";
import type { geo } from "@tokuly/api";
import { type ClientSource, journal, pushTo } from "../query";
import { mapKeys } from "./keys";

type Locations = ClientSource<typeof geo.LocationService>;

export async function readGatherings(
  client: Locations,
  signal?: AbortSignal,
): Promise<geo.Gathering[]> {
  return (await client().listGatherings({}, { signal })).gatherings;
}

/**
 * The gatherings the caller sees, with where their members are. Pushes reach
 * it through `gatheringTold` and `gatheringEnded`
 * (`docs/domains/realtime.md#client-contract`, rule 2): a read made before a
 * gathering ended, or a member left, does not bring them back.
 */
export const gatheringsQuery = (client: Locations) => ({
  queryKey: mapKeys.gatherings,
  queryFn: ({ signal }: { signal: AbortSignal }) => readGatherings(client, signal),
  staleTime: 60_000,
  persister: journal,
});

/** A gathering started, or its members changed. */
export function gatheringTold(queryClient: QueryClient, gathering: geo.Gathering): void {
  pushTo<geo.Gathering[]>(queryClient, mapKeys.gatherings, (list) =>
    list.some(({ id }) => id === gathering.id)
      ? list.map((entry) => (entry.id === gathering.id ? gathering : entry))
      : [...list, gathering],
  );
}

export function gatheringEnded(queryClient: QueryClient, gatheringId: string): void {
  pushTo<geo.Gathering[]>(queryClient, mapKeys.gatherings, (list) =>
    list.filter(({ id }) => id !== gatheringId),
  );
}
