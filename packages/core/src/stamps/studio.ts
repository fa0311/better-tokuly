import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import { stamp } from "@tokuly/api";
import { graphemes } from "../format/graphemes";
import { changePages, pushToAll, without } from "../query";
import { stampKeys } from "./keys";
import { parseStampWords, STAMP_NAME_MAX } from "./rules";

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
  /** For adults only. */
  adultsOnly: boolean;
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

/** The listing as its form holds it: the tags and the price as they are typed. */
export interface PackForm {
  name: string;
  description: string;
  tags: string;
  paid: boolean;
  price: string;
  adultsOnly: boolean;
}

export function packForm(listing?: PackListing): PackForm {
  return {
    name: listing?.name ?? "",
    description: listing?.description ?? "",
    tags: listing?.tags.map((tag) => `#${tag}`).join(" ") ?? "",
    paid: (listing?.price ?? 0) > 0,
    price: listing?.price ? String(listing.price) : "",
    adultsOnly: listing?.adultsOnly ?? false,
  };
}

export function packListing(form: PackForm): PackListing {
  return {
    name: form.name.trim(),
    description: form.description.trim(),
    tags: parseStampWords(form.tags),
    price: form.paid ? Number(form.price.trim()) : 0,
    adultsOnly: form.adultsOnly,
  };
}

/**
 * What saving a listing sends: only what was changed in its form since `before`, so that a price
 * set on another device meanwhile is not put back by somebody who renamed the pack.
 */
export function packChanges(
  before: PackForm,
  after: PackForm,
): Partial<Omit<PackListing, "tags">> & { tags?: { tags: string[] } } {
  const was = packListing(before);
  const { name, description, tags, price, adultsOnly } = packListing(after);
  return {
    ...(name === was.name ? {} : { name }),
    ...(description === was.description ? {} : { description }),
    ...(tags.join() === was.tags.join() ? {} : { tags: { tags } }),
    ...(price === was.price ? {} : { price }),
    ...(adultsOnly === was.adultsOnly ? {} : { adultsOnly }),
  };
}

/**
 * The form over a newer state of the pack: what was changed in it since `before` stays, the rest
 * follows the server. Whether it costs something and how much is one choice.
 */
export function carryPackEdits(before: PackForm, form: PackForm, now: PackForm): PackForm {
  const priced = form.paid !== before.paid || form.price !== before.price;
  return {
    name: form.name === before.name ? now.name : form.name,
    description: form.description === before.description ? now.description : form.description,
    tags: form.tags === before.tags ? now.tags : form.tags,
    paid: priced ? form.paid : now.paid,
    price: priced ? form.price : now.price,
    adultsOnly: form.adultsOnly === before.adultsOnly ? now.adultsOnly : form.adultsOnly,
  };
}

/** A stamp's text as its form holds it: the search words as they are typed. */
export interface StampText {
  name: string;
  emoji: string;
  keywords: string;
}

/** What saving a stamp's text sends: only what was changed in it since `before`. */
export function stampTextChanges(
  before: StampText,
  after: StampText,
): { name?: string; emoji?: string; keywords?: { keywords: string[] } } {
  const name = after.name.trim();
  const emoji = after.emoji.trim();
  const keywords = parseStampWords(after.keywords);
  return {
    ...(name === before.name.trim() ? {} : { name }),
    ...(emoji === before.emoji.trim() ? {} : { emoji }),
    ...(keywords.join() === parseStampWords(before.keywords).join()
      ? {}
      : { keywords: { keywords } }),
  };
}

/**
 * What a creator keeps of one sale: the ledger rounds the platform's share down to whole coins
 * (`ledger_tx::fee_of`), so the odd coin is the creator's.
 */
export function netEarnings(price: number, feePercent: number): number {
  return price - Math.floor((price * feePercent) / 100);
}

const STAMP_FILE = /\.(png|apng|webp|gif|jpe?g|lottie)$/i;
const STAMP_TYPES = ["image/png", "image/apng", "image/webp", "image/gif", "image/jpeg"];

/** Whether a file can be a stamp by its name or type: a file chooser may offer every file there is. */
export function isStampFile(name: string, contentType = ""): boolean {
  return STAMP_FILE.test(name) || STAMP_TYPES.includes(contentType);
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
    /** The listing, the stamps' words and their order can be changed. */
    editable: !inReview,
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

/** Takes a pack the caller deleted out of their packs at once. What else may show it is read again by the app. */
export function dropPack(queryClient: QueryClient, packId: string): void {
  pushToAll<InfiniteData<stamp.ListMyPacksResponse>>(queryClient, stampKeys.everyMyPacks, (data) =>
    changePages(data, "packs", (packs) => without(packs, (pack) => pack.id === packId)),
  );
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
