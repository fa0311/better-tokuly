import type { QueryClient } from "@tanstack/query-core";
import { errorReason, type geo } from "@tokuly/api";
import { distanceMeters } from "../format";
import { mapKeys } from "../map/keys";
import type { OwnPosition } from "../map/reporting";
import { type ClientSource, reread } from "../query";
import { walletKeys } from "../wallet/keys";

/** What the server takes for being there (`drops.rs`): within this, or within the fix's own accuracy up to the second. */
const REACH_METERS = 100;
const MAX_REACH_METERS = 250;

/**
 * Whether this device believes it is where a drop lies, for what its sheet offers. Whether it is,
 * the server decides from what the phone last reported.
 */
export function seemsThere(
  own: Pick<OwnPosition, "lat" | "lng" | "accuracyMeters"> | null,
  drop: Pick<geo.Drop, "where"> | undefined,
): boolean {
  const point = drop?.where?.point;
  if (!own || !point) return false;
  const reach = Math.min(MAX_REACH_METERS, Math.max(REACH_METERS, own.accuracyMeters));
  return distanceMeters(own, point) <= reach;
}

/** Refusals about the position the server has, which may be from before the phone came here. */
const OF_THE_POSITION: ReadonlySet<string | undefined> = new Set([
  "DROP_POSITION_STALE",
  "DROP_POSITION_MOCKED",
  "DROP_NOT_HERE",
]);

/**
 * Opens a drop. When the server refuses for where it has this phone, `report` tells it where that is
 * now, and it is asked once more; what `report` cannot tell, the server's refusal says. Answers with
 * the drop as it is open now, with what was found in it.
 */
export async function openDrop(
  queryClient: QueryClient,
  client: ClientSource<typeof geo.DropService>,
  dropId: string,
  report: () => Promise<unknown>,
): Promise<geo.Drop | undefined> {
  const open = async () => (await client().openDrop({ dropId })).drop;
  let drop: geo.Drop | undefined;
  try {
    drop = await open();
  } catch (error) {
    if (!OF_THE_POSITION.has(errorReason(error))) throw error;
    await report();
    drop = await open();
  }
  if (drop) queryClient.setQueryData(mapKeys.drop(dropId), drop);
  void reread(queryClient, [
    mapKeys.dropOpenings(dropId),
    mapKeys.happenings,
    ...(drop?.gift?.foundCoins ? [walletKeys.balance] : []),
  ]);
  return drop;
}
