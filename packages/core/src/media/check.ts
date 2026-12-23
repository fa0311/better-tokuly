import { media } from "@tokuly/api";

/** A check takes seconds; after this long the screen says that it takes longer than usual. */
export const LONG_CHECK_MS = 60_000;

/**
 * The upload is being looked at before others may see it: it waits for that,
 * or is withheld until a moderator decided. The server tells its owner alone,
 * and the screen says the same in both cases, never why.
 */
export function beingChecked(asset: Pick<media.Asset, "check"> | undefined): boolean {
  return asset !== undefined && asset.check !== media.AssetCheck.UNSPECIFIED;
}
