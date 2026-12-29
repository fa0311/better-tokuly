import type { QueryClient } from "@tanstack/query-core";
import { toMillis, wallet } from "@tokuly/api";
import { formatMoney } from "../format/money";
import { timeLeft, type WalletLine } from "./format";
import { walletKeys } from "./keys";

/** What a payout of `coins` pays at the current rate, in the minor unit of the payout currency. */
export function payoutMoney(coins: bigint, minorPer100Coins: bigint): bigint {
  return (coins * minorPer100Coins) / 100n;
}

const halfWidth = (text: string) =>
  text.replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0));

/** What a field for a whole number keeps of what was typed: its digits, full-width ones too. */
export const typedDigits = (text: string): string => halfWidth(text).replace(/\D/g, "");

/**
 * Reads a coin amount typed by a person: digits, optionally full-width (the
 * Japanese keyboard's default) and with thousands separators. `undefined`
 * for anything that is not a whole number.
 */
export function parseCoins(text: string): bigint | undefined {
  const digits = halfWidth(text.trim()).replace(/[,，\s]/g, "");
  return /^\d{1,15}$/.test(digits) ? BigInt(digits) : undefined;
}

/**
 * What the buyer of a package agrees to, as its confirmation shows it. The purchase names it, and the
 * server starts it on these terms or not at all: a confirmation keeps the package it opened with, whatever the
 * shop says since, until the server refuses its price (`PRICE_CHANGED`).
 */
export function packageAgreed(
  pkg: Pick<wallet.CoinPackage, "id" | "priceMinor" | "currency" | "coins" | "bonusCoins">,
) {
  return {
    packageId: pkg.id,
    expectedPrice: pkg.priceMinor,
    expectedCurrency: pkg.currency,
    expectedCoins: pkg.coins + pkg.bonusCoins,
  };
}

/** The package as the shop has it now; `undefined` when it is not on sale. */
export function knownPackage(queryClient: QueryClient, id: string): wallet.CoinPackage | undefined {
  return queryClient
    .getQueryData<wallet.ListCoinPackagesResponse>(walletKeys.packages)
    ?.packages.find((pkg) => pkg.id === id);
}

/** Where a purchase stands, as the next thing the buyer can do about it. */
export type CheckoutStep =
  /** Paid; the coins are in the wallet. */
  | "completed"
  /** Waiting for a payment on the provider's hosted page (`checkout_url`). */
  | "redirect"
  /** Waiting for a payment the provider collects without a hosted page (an embedded form, an in-app purchase). */
  | "waiting"
  | "failed"
  | "cancelled"
  | "expired";

export function checkoutStep(
  purchase: Pick<wallet.Purchase, "status" | "checkoutUrl">,
): CheckoutStep {
  switch (purchase.status) {
    case wallet.PurchaseStatus.COMPLETED:
      return "completed";
    case wallet.PurchaseStatus.FAILED:
      return "failed";
    case wallet.PurchaseStatus.CANCELLED:
      return "cancelled";
    case wallet.PurchaseStatus.EXPIRED:
      return "expired";
    default:
      return purchase.checkoutUrl ? "redirect" : "waiting";
  }
}

/** Only web addresses may be opened as a checkout page (never `javascript:` and the like). */
export function safeCheckoutUrl(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

// ───────────── How a purchase reads ─────────────

/** Name of the built-in provider that hands out coins without taking money. */
export const DEVELOPMENT_PROVIDER = "development";

/** A provider's name for people; the development provider says what it is. */
export function providerName(provider: string, t: (key: string) => string): string {
  if (provider === DEVELOPMENT_PROVIDER) return t("provider.development");
  return provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : t("provider.unknown");
}

/** The provider a purchase goes through: the one picked while the shop has it, else the shop's first. */
export const shopProvider = (providers: readonly string[], picked: string | null): string =>
  picked !== null && providers.includes(picked) ? picked : (providers[0] ?? "");

/** What a purchase cost; one of the development provider says that nothing was charged. */
export function purchasePrice(
  purchase: Pick<wallet.Purchase, "priceMinor" | "currency" | "provider">,
  language: string,
  t: (key: string) => string,
): string {
  const price = formatMoney(purchase.priceMinor, purchase.currency, language);
  return purchase.provider === DEVELOPMENT_PROVIDER
    ? `${price} ${t("purchases.receipt.notCharged")}`
    : price;
}

/** How the state of a purchase or a payout is coloured; its word carries the meaning. */
export type StateTone = "neutral" | "wait" | "good" | "info" | "bad";

const STEP_STATES: Record<CheckoutStep, { name: string; tone: StateTone }> = {
  completed: { name: "completed", tone: "good" },
  // Waiting on a page or on the provider reads the same.
  redirect: { name: "pending", tone: "wait" },
  waiting: { name: "pending", tone: "wait" },
  failed: { name: "failed", tone: "bad" },
  cancelled: { name: "cancelled", tone: "neutral" },
  expired: { name: "expired", tone: "neutral" },
};

/** The state of a purchase as a small label; its word is `purchase.status.<name>`. */
export const purchaseState = (purchase: Pick<wallet.Purchase, "status" | "checkoutUrl">) =>
  STEP_STATES[checkoutStep(purchase)];

/** How long an unpaid purchase can still be paid; `undefined` when that time is over or was not said. */
export function purchaseTimeLeft(
  purchase: Pick<wallet.Purchase, "expiresAt">,
  now: number,
): WalletLine | undefined {
  const until = toMillis(purchase.expiresAt);
  return until > now
    ? timeLeft(until, now, "purchase.expiresInHours", "purchase.expiresInMinutes")
    : undefined;
}

// ───────────── The shelf ─────────────

const BADGES: Partial<Record<wallet.PackageBadge, { key: string; tint: "pink" | "lime" | "sun" }>> =
  {
    [wallet.PackageBadge.POPULAR]: { key: "shop.badge.popular", tint: "pink" },
    [wallet.PackageBadge.BEST_VALUE]: { key: "shop.badge.bestValue", tint: "lime" },
    [wallet.PackageBadge.LIMITED]: { key: "shop.badge.limited", tint: "sun" },
  };

/** The word and the fill of a package's badge; `undefined` without one. */
export const packageBadge = (pkg: Pick<wallet.CoinPackage, "badge">) => BADGES[pkg.badge];

/** How many coins the pile on a package has: it grows with the package. */
export function coinPile(coins: bigint): number {
  return coins >= 10_000n ? 5 : coins >= 3_000n ? 4 : coins >= 1_000n ? 3 : coins >= 500n ? 2 : 1;
}
