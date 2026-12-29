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
import type { IconShape } from "../icons";
import type { Tint } from "../tokens/tints";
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

/** One line of a movement's details, and how it is written. */
export type EntryFact = { label: string } & (
  | { kind: "coins"; coins: bigint; signed: boolean }
  | { kind: "time"; at: Timestamp }
  | { kind: "text"; text: string }
  /** An ID, to be copied and not read. */
  | { kind: "id"; text: string }
);

/** Memo fields holding an ID are for links (`entryLinks`), not for reading. */
const isReference = (key: string) => key === "id" || key.endsWith("_id");

/** Everything about one movement but the person it was with, in the order it is read. */
export function entryFacts(
  entry: wallet.LedgerEntry,
  i18n: { t: (key: string) => string; exists: (key: string) => boolean },
): EntryFact[] {
  const { t } = i18n;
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
  for (const [key, text] of Object.entries(parseMemo(entry.memoJson)))
    if (!isReference(key))
      facts.push({
        label: i18n.exists(`wallet:memo.${key}`) ? t(`memo.${key}`) : key,
        kind: "text",
        text,
      });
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
