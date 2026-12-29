import { QueryClient } from "@tanstack/query-core";
import { create, wallet } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  checkoutStep,
  coinPile,
  DEVELOPMENT_PROVIDER,
  knownPackage,
  packageAgreed,
  parseCoins,
  payoutMoney,
  providerName,
  purchasePrice,
  purchaseState,
  purchaseTimeLeft,
  safeCheckoutUrl,
  shopProvider,
  typedDigits,
} from "./checkout";
import { walletKeys } from "./keys";

describe("a package", () => {
  const pkg = create(wallet.CoinPackageSchema, {
    id: "p1",
    coins: 1000n,
    bonusCoins: 60n,
    priceMinor: 980n,
    currency: "JPY",
  });

  it("is agreed to at its price and with all its coins", () => {
    expect(packageAgreed(pkg)).toEqual({
      packageId: "p1",
      expectedPrice: 980n,
      expectedCurrency: "JPY",
      expectedCoins: 1060n,
    });
  });

  it("is found as the shop has it now", () => {
    const queryClient = new QueryClient();
    expect(knownPackage(queryClient, "p1")).toBeUndefined();
    queryClient.setQueryData(
      walletKeys.packages,
      create(wallet.ListCoinPackagesResponseSchema, { packages: [pkg] }),
    );
    expect(knownPackage(queryClient, "p1")).toEqual(pkg);
    expect(knownPackage(queryClient, "p2")).toBeUndefined();
  });
});

describe("payoutMoney", () => {
  it("applies the rate per 100 coins and rounds down", () => {
    expect(payoutMoney(1200n, 100n)).toBe(1200n);
    expect(payoutMoney(1250n, 50n)).toBe(625n);
    expect(payoutMoney(199n, 1n)).toBe(1n);
  });
});

describe("parseCoins", () => {
  it("reads plain, separated and full-width digits", () => {
    expect(parseCoins("1200")).toBe(1200n);
    expect(parseCoins(" 1,200 ")).toBe(1200n);
    expect(parseCoins("１２００")).toBe(1200n);
  });

  it("rejects anything that is not a whole number", () => {
    for (const text of ["", "12.5", "-3", "abc", "1e3"]) expect(parseCoins(text)).toBeUndefined();
  });
});

describe("checkoutStep", () => {
  it("sends a pending purchase to the provider's page when there is one", () => {
    expect(
      checkoutStep({
        status: wallet.PurchaseStatus.PENDING,
        checkoutUrl: "https://pay.example/c/1",
      }),
    ).toBe("redirect");
    expect(checkoutStep({ status: wallet.PurchaseStatus.PENDING, checkoutUrl: "" })).toBe(
      "waiting",
    );
  });

  it("maps the settled states", () => {
    expect(checkoutStep({ status: wallet.PurchaseStatus.COMPLETED, checkoutUrl: "" })).toBe(
      "completed",
    );
    expect(checkoutStep({ status: wallet.PurchaseStatus.FAILED, checkoutUrl: "" })).toBe("failed");
    expect(checkoutStep({ status: wallet.PurchaseStatus.CANCELLED, checkoutUrl: "" })).toBe(
      "cancelled",
    );
    expect(checkoutStep({ status: wallet.PurchaseStatus.EXPIRED, checkoutUrl: "" })).toBe(
      "expired",
    );
  });
});

describe("safeCheckoutUrl", () => {
  it("lets web addresses through and nothing else", () => {
    expect(safeCheckoutUrl("https://pay.example/c/1")).toBe("https://pay.example/c/1");
    expect(safeCheckoutUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeCheckoutUrl("not a url")).toBeUndefined();
  });
});

describe("how a purchase reads", () => {
  const t = (key: string) => ` ${key}`.trim();
  const { PurchaseStatus } = wallet;

  it("waits in one word, on a page or on the provider", () => {
    const waiting = { status: PurchaseStatus.PENDING, checkoutUrl: "" };
    expect(purchaseState(waiting)).toEqual({ name: "pending", tone: "wait" });
    expect(purchaseState({ ...waiting, checkoutUrl: "https://pay.example" }).name).toBe("pending");
    expect(purchaseState({ ...waiting, status: PurchaseStatus.FAILED }).tone).toBe("bad");
  });

  it("says that a test purchase cost nothing", () => {
    const purchase = { priceMinor: 1200n, currency: "JPY", provider: "stripe" };
    expect(purchasePrice(purchase, "en", t)).toBe("¥1,200");
    expect(purchasePrice({ ...purchase, provider: DEVELOPMENT_PROVIDER }, "en", t)).toBe(
      "¥1,200 purchases.receipt.notCharged",
    );
  });

  it("names its provider", () => {
    expect(providerName("stripe", t)).toBe("Stripe");
    expect(providerName(DEVELOPMENT_PROVIDER, t)).toBe("provider.development");
    expect(providerName("", t)).toBe("provider.unknown");
  });

  it("can be paid until its time is over", () => {
    const purchase = create(wallet.PurchaseSchema, { expiresAt: { seconds: 600n } });
    expect(purchaseTimeLeft(purchase, 0)).toEqual({
      key: "purchase.expiresInMinutes",
      values: { minutes: 10 },
    });
    expect(purchaseTimeLeft(purchase, 600_000)).toBeUndefined();
    expect(purchaseTimeLeft(create(wallet.PurchaseSchema), 0)).toBeUndefined();
  });
});

describe("the shop", () => {
  it("pays with the provider picked while it is there, else with the first", () => {
    expect(shopProvider(["a", "b"], "b")).toBe("b");
    expect(shopProvider(["a"], "b")).toBe("a");
    expect(shopProvider(["a"], null)).toBe("a");
    expect(shopProvider([], null)).toBe("");
  });

  it("piles more coins on a bigger package", () => {
    expect([100n, 500n, 1_000n, 3_000n, 10_000n].map(coinPile)).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("typedDigits", () => {
  it("keeps the digits of what was typed, full-width ones too", () => {
    expect(typedDigits("１,２００円")).toBe("1200");
    expect(typedDigits("abc")).toBe("");
  });
});
