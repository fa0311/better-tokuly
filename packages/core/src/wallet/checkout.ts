import type { QueryClient } from "@tanstack/query-core";
import { wallet } from "@tokuly/api";
import { walletKeys } from "./keys";

/** What a payout of `coins` pays at the current rate, in the minor unit of the payout currency. */
export function payoutMoney(coins: bigint, minorPer100Coins: bigint): bigint {
  return (coins * minorPer100Coins) / 100n;
}

/**
 * Reads a coin amount typed by a person: digits, optionally full-width (the
 * Japanese keyboard's default) and with thousands separators. `undefined`
 * for anything that is not a whole number.
 */
export function parseCoins(text: string): bigint | undefined {
  const digits = text
    .trim()
    .replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0))
    .replace(/[,，\s]/g, "");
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
