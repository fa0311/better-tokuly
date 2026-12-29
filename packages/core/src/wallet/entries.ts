import { wallet } from "@tokuly/api";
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
