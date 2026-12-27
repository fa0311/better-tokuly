import type { QueryClient } from "@tanstack/query-core";
import type { geo } from "@tokuly/api";
import { type ClientSource, goneFor, journal, pushTo, rememberGone, wasGone } from "../query";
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

/**
 * A gathering started, or its members changed. One that a later reading gave otherwise, or found
 * gone, was only late.
 */
export function gatheringTold(queryClient: QueryClient, gathering: geo.Gathering): void {
  const { id, readNumber } = gathering;
  if (wasGone(queryClient, id, readNumber)) return;
  pushTo<geo.Gathering[]>(queryClient, mapKeys.gatherings, (list) => {
    const held = list.find((entry) => entry.id === id);
    if (!held) return [...list, gathering];
    if (held.readNumber > readNumber) return list;
    return list.map((entry) => (entry === held ? gathering : entry));
  });
}

/** It is over, or not for the caller to see any more; `goneReadNumber`: which reading found that. */
export function gatheringEnded(
  queryClient: QueryClient,
  gatheringId: string,
  goneReadNumber = 0n,
): void {
  const goes = goneFor(goneReadNumber);
  rememberGone(queryClient, gatheringId, goneReadNumber);
  pushTo<geo.Gathering[]>(queryClient, mapKeys.gatherings, (list) =>
    list.filter(({ id, readNumber }) => id !== gatheringId || !goes(readNumber)),
  );
}
