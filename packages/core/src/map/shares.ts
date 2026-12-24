import type { QueryClient } from "@tanstack/query-core";
import { type geo, toMillis } from "@tokuly/api";
import { type ClientSource, reread } from "../query";
import { mapKeys } from "./keys";

/** Live shares, the same in both apps: one's position for somebody outside Tokuly, by a link, for a set time. */

type Locations = ClientSource<typeof geo.LocationService>;

/** How long a link may live; `key` is the word's, under `map:shares.durations`. */
export const SHARE_DURATIONS = [
  { seconds: 15 * 60, key: "m15" },
  { seconds: 60 * 60, key: "h1" },
  { seconds: 4 * 60 * 60, key: "h4" },
  { seconds: 24 * 60 * 60, key: "h24" },
] as const;

export const liveSharesQuery = (client: Locations) => ({
  queryKey: mapKeys.shares,
  queryFn: async () => (await client().listLiveShares({})).shares,
  staleTime: 30_000,
});

/** Those that still work. */
export const runningShares = (shares: readonly geo.LiveShare[] | undefined, now: number) =>
  (shares ?? []).filter((share) => toMillis(share.expiresAt) > now);

/** A new link, already on the list when this answers. */
export async function createShare(
  queryClient: QueryClient,
  client: Locations,
  input: { seconds: number; label: string },
): Promise<geo.LiveShare | undefined> {
  const { share } = await client().createLiveShare({
    durationSeconds: input.seconds,
    label: input.label.trim(),
  });
  await reread(queryClient, [mapKeys.shares]);
  return share;
}

/** The link stops working, now. */
export async function revokeShare(
  queryClient: QueryClient,
  client: Locations,
  shareId: string,
): Promise<void> {
  await client().revokeLiveShare({ shareId });
  queryClient.setQueryData<geo.LiveShare[]>(mapKeys.shares, (list) =>
    list?.filter(({ id }) => id !== shareId),
  );
}
