import type { QueryClient } from "@tanstack/query-core";
import { stamp } from "@tokuly/api";
import { graphemes } from "../format/graphemes";
import { stampKeys } from "./keys";
import { STAMP_NAME_MAX } from "./rules";

/** The creator studio as every app has it: the lists of packs, what a pack allows, and its form's fields. */

/** The states a creator's packs are listed by. */
export const PACK_FILTERS = {
  all: stamp.PackStatus.UNSPECIFIED,
  draft: stamp.PackStatus.DRAFT,
  inReview: stamp.PackStatus.IN_REVIEW,
  published: stamp.PackStatus.PUBLISHED,
  rejected: stamp.PackStatus.REJECTED,
} as const;
export type PackFilter = keyof typeof PACK_FILTERS;

/** Stamps one AddStamps call may carry. */
export const STAMP_ADD_BATCH = 30;
/** Stamps a pack holds, until the creator's profile has answered. */
export const PACK_STAMPS_MAX = 120;

/** A pack's listing as edited in the form. */
export interface PackListing {
  name: string;
  description: string;
  tags: string[];
  /** Coins; 0 = free. */
  price: number;
}

/** The server's refusals of a listing, by the field they are about. */
export const LISTING_FIELDS = {
  PACK_NAME_INVALID: "name",
  PACK_DESCRIPTION_INVALID: "description",
  TAGS_INVALID: "tags",
  PRICE_INVALID: "price",
} as const;

/** The server's refusals of a stamp's text, by the field they are about. */
export const STAMP_META_FIELDS = {
  STAMP_NAME_INVALID: "name",
  STAMP_EMOJI_INVALID: "emoji",
  KEYWORDS_INVALID: "keywords",
} as const;

/** What a creator keeps of one sale, after the platform's share. */
export function netEarnings(price: number, feePercent: number): number {
  return Math.floor((price * (100 - feePercent)) / 100);
}

/** A file name turned into a starting name for a stamp: no extension, no separators. */
export function nameFromFile(fileName: string): string {
  const base = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
  return graphemes(base).slice(0, STAMP_NAME_MAX).join("").trim();
}

/** Where a pack stands, and what its creator may do with it now. */
export function packState(
  pack: stamp.Pack,
  profile: Pick<stamp.CreatorProfile, "trusted" | "maxStampsPerPack"> | undefined,
) {
  const status = pack.summary?.status ?? stamp.PackStatus.DRAFT;
  const declined = status === stamp.PackStatus.REJECTED || status === stamp.PackStatus.REMOVED;
  const inReview = status === stamp.PackStatus.IN_REVIEW;
  const live = status === stamp.PackStatus.PUBLISHED;
  const max = profile?.maxStampsPerPack || PACK_STAMPS_MAX;
  const waiting = pack.review?.pendingStampCount ?? 0;
  const count = pack.summary?.stampCount ?? 0;
  return {
    status,
    declined,
    inReview,
    live,
    submittable: status === stamp.PackStatus.DRAFT || declined,
    /** A published pack takes new stamps only from creators who skip review (and for official packs). */
    canAdd: !inReview && (!live || Boolean(pack.summary?.official) || Boolean(profile?.trusted)),
    max,
    room: Math.max(0, max - count),
    coverId: pack.coverStampId || pack.stamps[0]?.stampRef?.id,
    /** In a pack that never went live every stamp awaits review; the mark only helps once some are approved. */
    allPending: pack.stamps.every((item) => item.pendingReview),
    /** Stamps waiting for review beside approved ones; 0 while that says nothing. */
    pendingStamps: !inReview && waiting < count ? waiting : 0,
  };
}

/**
 * Shows a pack as the server now has it, and lets every list that includes it catch up. `openAs`
 * is the id its page was opened by (the UUID or the short one); without `next` its pages are read again.
 */
export function packChanged(
  queryClient: QueryClient,
  next: stamp.Pack | undefined,
  openAs?: string,
): Promise<unknown> {
  const summary = next?.summary;
  if (summary)
    for (const key of new Set([openAs, summary.id, summary.shortId]))
      if (key) queryClient.setQueryData(stampKeys.pack(key), next);
  return Promise.all(
    [
      ...(summary ? [] : [["stamp", "pack"]]),
      stampKeys.studio,
      stampKeys.library,
      stampKeys.store,
      stampKeys.review,
    ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  );
}
