import { media } from "@tokuly/api";

/** A check takes seconds; after this long the screen says that it takes longer than usual. */
export const LONG_CHECK_MS = 60_000;

/**
 * The upload is being looked at before others may see it: it waits for that,
 * or is withheld until a moderator decided. The server tells its owner alone,
 * and the screen says the same in both cases, never why.
 */
export function beingChecked(asset: Pick<media.Asset, "check"> | undefined): boolean {
  const { WAITING, WITHHELD } = media.AssetCheck;
  return asset?.check === WAITING || asset?.check === WITHHELD;
}

/**
 * The upload can be used, but only for people its owner chooses (friends, a
 * circle, a chat): shown to everyone it would be refused and withheld. A
 * composer says so before that is tried.
 */
export function chosenPeopleOnly(asset: Pick<media.Asset, "check"> | undefined): boolean {
  return asset?.check === media.AssetCheck.CHOSEN_PEOPLE_ONLY;
}
