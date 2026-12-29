import type { QueryClient } from "@tanstack/query-core";
import { social, type stamp } from "@tokuly/api";
import type { ClientSource } from "../query";
import { stampQueries } from "../stamps/queries";
import type { MapEffect } from "./effects";

type Store = ClientSource<typeof stamp.StampStoreService>;

/** A stamp never changes: it is looked up once. */
const lookUp = async (queryClient: QueryClient, store: Store, id: string) =>
  (
    await queryClient.fetchQuery({
      ...stampQueries.stamp(store, id),
      staleTime: Number.POSITIVE_INFINITY,
    })
  ).stamp?.stampRef;

/** What is played waits this long for the name of its stamp, at most. */
const NAME_WITHIN_MS = 1_500;

/**
 * Hands on what happens on the map, a received stamp with what the stamp is called: a reaction
 * brings its id only. Anything else goes on at once, and a stamp whose name does not come in time
 * as it is.
 */
export function withStampName(
  queryClient: QueryClient,
  store: Store,
  effect: MapEffect,
  play: (effect: MapEffect) => void,
): void {
  const thrown = effect.kind === "reaction" ? effect.reaction : undefined;
  if (thrown?.kind !== social.MapReactionKind.STAMP || !thrown.stamp || thrown.stamp.name) {
    play(effect);
    return;
  }
  let waiting = true;
  const go = (named: MapEffect) => {
    if (!waiting) return;
    waiting = false;
    clearTimeout(late);
    play(named);
  };
  const late = setTimeout(() => go(effect), NAME_WITHIN_MS);
  lookUp(queryClient, store, thrown.stamp.id).then(
    (found) =>
      go(
        found && effect.kind === "reaction"
          ? { ...effect, reaction: { ...effect.reaction, stamp: found } }
          : effect,
      ),
    () => go(effect),
  );
}

/**
 * The picture of a thrown stamp, once `load` has it on the device (it answers where from);
 * `undefined` where there is none to show (no stamp, one that is gone, a picture that does not
 * load). A received reaction brings the stamp's id only: it is looked up as a stamp in a message
 * is.
 */
export async function stampPicture(
  queryClient: QueryClient,
  store: Store,
  { kind, stamp: thrown }: social.MapReaction,
  load: (url: string) => Promise<string>,
): Promise<string | undefined> {
  if (kind !== social.MapReactionKind.STAMP || !thrown) return;
  try {
    const url = thrown.imageUrl || (await lookUp(queryClient, store, thrown.id))?.imageUrl;
    return url ? await load(url) : undefined;
  } catch {
    return;
  }
}
