import { type Timestamp, wallet } from "@tokuly/api";
import ArrowLeftRight from "lucide/dist/esm/icons/arrow-left-right.mjs";
import CircleDollarSign from "lucide/dist/esm/icons/circle-dollar-sign.mjs";
import Smile from "lucide/dist/esm/icons/face-slightly-smiling.mjs";
import Gift from "lucide/dist/esm/icons/gift.mjs";
import Landmark from "lucide/dist/esm/icons/landmark.mjs";
import LayoutGrid from "lucide/dist/esm/icons/layout-grid.mjs";
import Package from "lucide/dist/esm/icons/package.mjs";
import Radio from "lucide/dist/esm/icons/radio.mjs";
import ShoppingBag from "lucide/dist/esm/icons/shopping-bag.mjs";
import ShoppingCart from "lucide/dist/esm/icons/shopping-cart.mjs";
import Undo2 from "lucide/dist/esm/icons/undo-2.mjs";
import Wrench from "lucide/dist/esm/icons/wrench.mjs";
import { formatDate, formatNumber, parseDay } from "../format";
import type { IconShape } from "../icons";
import type { Tint } from "../tokens/tints";
import { providerName } from "./checkout";
import { parseMemo } from "./format";

/** How a movement of coins looks and what it is called in the history. */

export const ENTRY_ICON_SHAPES = {
  adjustment: Wrench,
  app: LayoutGrid,
  bonus: Gift,
  coins: CircleDollarSign,
  drop: Package,
  live: Radio,
  payout: Landmark,
  purchase: ShoppingBag,
  refund: Undo2,
  spend: ShoppingCart,
  stamp: Smile,
  transfer: ArrowLeftRight,
} satisfies Record<string, IconShape>;

export type EntryIcon = keyof typeof ENTRY_ICON_SHAPES;

/** `plain`: on the page's own grey, in the theme's ink; the others are bright fills with dark ink. */
export interface EntryLook {
  icon: EntryIcon;
  tint: Tint | "plain";
}

/** By what the first part of a reason names (`daily_bonus`, `live.gift`). */
const TOPICS = new Map<string | undefined, EntryLook>([
  ["purchase", { icon: "purchase", tint: "lime" }],
  ["daily_bonus", { icon: "bonus", tint: "sun" }],
  ["live", { icon: "live", tint: "pink" }],
  ["geo", { icon: "drop", tint: "lime" }],
  ["stamp", { icon: "stamp", tint: "sky" }],
  ["payout", { icon: "payout", tint: "mint" }],
  ["dev", { icon: "app", tint: "sky" }],
]);

/** The icon and colour of a movement: by what it was for when we know it, by its kind otherwise. */
export function entryLook(entry: Pick<wallet.LedgerEntry, "kind" | "reason">): EntryLook {
  if (entry.kind === wallet.EntryKind.REFUND) return { icon: "refund", tint: "coral" };
  const known = TOPICS.get(entry.reason.split(".")[0]);
  if (known) return known;
  switch (entry.kind) {
    case wallet.EntryKind.ADJUSTMENT:
      return { icon: "adjustment", tint: "plain" };
    case wallet.EntryKind.TRANSFER:
      return { icon: "transfer", tint: "pink" };
    case wallet.EntryKind.SPEND:
      return { icon: "spend", tint: "sky" };
    default:
      return { icon: "coins", tint: "sun" };
  }
}

/** `wallet:` key of the word for an entry's kind; a transfer reads differently for its two sides. */
export function entryKindKey(entry: Pick<wallet.LedgerEntry, "kind" | "coinsDelta">) {
  switch (entry.kind) {
    case wallet.EntryKind.GRANT:
      return "kind.grant";
    case wallet.EntryKind.SPEND:
      return "kind.spend";
    case wallet.EntryKind.TRANSFER:
      return entry.coinsDelta < 0n ? "kind.sent" : "kind.received";
    case wallet.EntryKind.REFUND:
      return "kind.refund";
    case wallet.EntryKind.PAYOUT:
      return "kind.payout";
    case wallet.EntryKind.ADJUSTMENT:
      return "kind.adjustment";
    default:
      return "kind.other";
  }
}

/** What a movement is called: what the server says it was for, or its kind. */
export const entryTitle = (
  entry: Pick<wallet.LedgerEntry, "description" | "kind" | "coinsDelta">,
  t: (key: string) => string,
): string => entry.description || t(entryKindKey(entry));

/** The balances a history can be narrowed to, in the order they are offered; their words are `history.filters.<name>`. */
export const LEDGER_ACCOUNTS = {
  all: wallet.LedgerAccount.UNSPECIFIED,
  coins: wallet.LedgerAccount.COINS,
  earnings: wallet.LedgerAccount.EARNINGS,
} as const;
export type LedgerFilter = keyof typeof LEDGER_ACCOUNTS;
export const LEDGER_FILTERS = Object.keys(LEDGER_ACCOUNTS) as LedgerFilter[];

/** How many of the latest movements the front page of the wallet shows. */
export const RECENT_ENTRIES = 6;

type Words = (key: string) => string;

/** One line of a movement's details, and how it is written. */
export type EntryFact = { label: string } & (
  | { kind: "coins"; coins: bigint; signed: boolean }
  | { kind: "time"; at: Timestamp }
  | { kind: "text"; text: string }
  /** An ID, to be copied and not read. */
  | { kind: "id"; text: string }
);

/** What earned it, as `memo.from` names it (`content_type` of a settlement). */
const SOURCES = ["note", "video", "short", "live"];

/**
 * What a domain noted about a movement (`memo_json`), in words and in the order it is read. A field that is not
 * here is not for reading: the IDs are for links (`entryLinks`), and a name of the server's says nothing.
 */
function memoFacts(entry: wallet.LedgerEntry, t: Words, language: string): EntryFact[] {
  const memo = parseMemo(entry.memoJson);
  const facts: EntryFact[] = [];
  const say = (key: string, text: string | undefined) => {
    if (text) facts.push({ label: t(`memo.${key}`), kind: "text", text });
  };
  const number = (text: string | undefined, share = 1) =>
    text && formatNumber(language, Number(text) / share, { decimals: 3 });
  const coins = (key: string, amount: bigint) => {
    if (amount > 0n)
      facts.push({ label: t(`memo.${key}`), kind: "coins", coins: amount, signed: false });
  };
  if (memo.sku) {
    // A package is called by its coins, as in the shop.
    const bonus = BigInt(memo.bonus_coins ?? 0);
    coins("package", (entry.coinsDelta < 0n ? -entry.coinsDelta : entry.coinsDelta) - bonus);
    coins("bonus", bonus);
  }
  say("provider", memo.provider && providerName(memo.provider, t));
  say("streak", number(memo.streak));
  const day = parseDay(memo.date ?? memo.day ?? "");
  say("date", day ? formatDate(language, day, "dateWords") : undefined);
  say("level", number(memo.level));
  say("hint", number(memo.hint));
  say("packName", memo.pack_name);
  say("appName", memo.app_name);
  say("title", memo.title);
  if (memo.content_type && SOURCES.includes(memo.content_type))
    say("from", t(`memo.source.${memo.content_type}`));
  say("impressions", number(memo.impressions));
  say("perThousand", number(memo.rpm_coins));
  // Thousandths of a coin that were not enough for one.
  say("carriedIn", number(memo.carry_before, 1000));
  say("carriedOut", number(memo.carry_after, 1000));
  return facts;
}

/** Everything about one movement but the person it was with, in the order it is read. */
export function entryFacts(
  entry: wallet.LedgerEntry,
  { t, language }: { t: Words; language: string },
): EntryFact[] {
  const facts: EntryFact[] = [];
  const coins = (label: string, amount: bigint, signed = false) =>
    facts.push({ label: t(label), kind: "coins", coins: amount, signed });
  if (entry.coinsDelta !== 0n) coins("entry.coins", entry.coinsDelta, true);
  if (entry.earningsDelta !== 0n) coins("entry.earnings", entry.earningsDelta, true);
  // The platform fee comes out of what the recipient gets; the payer simply paid the amount.
  if (entry.fee > 0n && entry.earningsDelta !== 0n) {
    coins("entry.amount", entry.amount);
    coins("entry.fee", -entry.fee, true);
  }
  if (entry.createdAt) facts.push({ label: t("entry.when"), kind: "time", at: entry.createdAt });
  if (entry.refunded)
    facts.push({ label: t("entry.state"), kind: "text", text: t("ledger.refunded") });
  facts.push(...memoFacts(entry, t, language));
  facts.push({ label: t("entry.id"), kind: "id", text: entry.id });
  if (entry.refundOfEntryId)
    facts.push({ label: t("entry.refundOf"), kind: "id", text: entry.refundOfEntryId });
  return facts;
}

/** What a movement leads to. */
export interface EntryLink {
  to: "purchase" | "payout" | "pack" | "app";
  id: string;
  /** `wallet:` key of its words. */
  label: string;
}

const LINKS = [
  ["purchase", "purchase_id", "entry.openPurchase"],
  ["payout", "payout_id", "entry.openPayout"],
  ["pack", "pack_id", "entry.openPack"],
  ["app", "app_id", "entry.openApp"],
] as const;

/** The pages a movement leads to, by the IDs in its memo. */
export function entryLinks(entry: Pick<wallet.LedgerEntry, "memoJson">): EntryLink[] {
  const memo = parseMemo(entry.memoJson);
  return LINKS.flatMap(([to, field, label]) => {
    const id = memo[field];
    return id ? [{ to, id, label }] : [];
  });
}
