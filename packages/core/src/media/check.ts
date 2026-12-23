import { media } from "@tokuly/api";

/** What the server has reached once an upload's files are made: only its check is left (`docs/domains/media.md`). */
const FILES_MADE = 99;

/** A check takes seconds; after this long the screen says that it takes longer than usual. */
export const LONG_CHECK_MS = 60_000;

/**
 * The upload is being looked at before others may see it: it waits for its
 * screening, or is withheld until a moderator decided. Its owner is told the
 * same in both cases, and never why.
 */
export function beingChecked(
  asset: Pick<media.Asset, "held" | "status" | "progress"> | undefined,
): boolean {
  if (!asset) return false;
  return (
    asset.held || (asset.status === media.AssetStatus.PROCESSING && asset.progress >= FILES_MADE)
  );
}
