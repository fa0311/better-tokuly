import type { QueryClient } from "@tanstack/query-core";
import { social, type stamp } from "@tokuly/api";
import type { ClientSource } from "../query";
import { stampQueries } from "../stamps/queries";

/**
 * The picture of a thrown stamp, once `load` has it on the device (it answers where from);
 * `undefined` where there is none to show (no stamp, one that is gone, a picture that does not
 * load). A received reaction brings the stamp's id only: it is looked up as a stamp in a message
 * is. A stamp never changes its picture.
 */
export async function stampPicture(
  queryClient: QueryClient,
  store: ClientSource<typeof stamp.StampStoreService>,
  { kind, stamp: thrown }: social.MapReaction,
  load: (url: string) => Promise<string>,
): Promise<string | undefined> {
  if (kind !== social.MapReactionKind.STAMP || !thrown) return;
  try {
    const known = { ...stampQueries.stamp(store, thrown.id), staleTime: Number.POSITIVE_INFINITY };
    const url = thrown.imageUrl || (await queryClient.fetchQuery(known)).stamp?.stampRef?.imageUrl;
    return url ? await load(url) : undefined;
  } catch {
    return;
  }
}
