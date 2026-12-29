import { QueryClient } from "@tanstack/query-core";
import { create, wallet } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { walletKeys } from "./keys";
import {
  earningsDates,
  earningsPeriod,
  knownPayoutTerms,
  payoutAmountLine,
  payoutAttempt,
  payoutBlock,
  payoutBlockLine,
  payoutSteps,
} from "./payouts";

const { PayoutStatus } = wallet;
const payout = (status: wallet.PayoutStatus, more: { reviewNote?: string } = {}) =>
  create(wallet.PayoutRequestSchema, { id: "p", status, coins: 500n, ...more });

describe("the period of the earnings", () => {
  it("starts on whole local days and months", () => {
    const now = new Date(2026, 2, 3, 15, 30);
    expect(earningsPeriod("7d", now).from).toEqual(new Date(2026, 1, 25));
    expect(earningsPeriod("30d", now).from).toEqual(new Date(2026, 1, 2));
    expect(earningsPeriod("90d", now).bucket).toBe(wallet.EarningsBucket.DAY);
    expect(earningsPeriod("12m", now)).toEqual({
      from: new Date(2025, 3, 1),
      bucket: wallet.EarningsBucket.MONTH,
    });
  });
});

describe("the points of the earnings", () => {
  it("are days, and months over a year", () => {
    expect(earningsDates("30d").short).toBe("dayNumeric");
    expect(earningsDates("12m").short).toBe("month");
  });
});

describe("asking for a payout", () => {
  const summary = (available: bigint) =>
    create(wallet.GetEarningsSummaryResponseSchema, { available, payoutTerms: { minCoins: 500n } });

  it("takes the minimum", () => {
    expect(payoutBlock(summary(499n), [])).toEqual({
      underAge: false,
      open: false,
      short: 1n,
      share: 0.998,
      canRequest: false,
    });
    expect(payoutBlock(summary(500n), []).canRequest).toBe(true);
  });

  it("waits for a request that is still open, and not for one that is over", () => {
    const blocked = (status: wallet.PayoutStatus) =>
      !payoutBlock(summary(900n), [payout(status)]).canRequest;
    expect([PayoutStatus.PENDING, PayoutStatus.APPROVED].every(blocked)).toBe(true);
    expect([PayoutStatus.PAID, PayoutStatus.REJECTED, PayoutStatus.CANCELLED].some(blocked)).toBe(
      false,
    );
  });

  it("waits while coins are held for a request, before the list says so", () => {
    const held = create(wallet.GetEarningsSummaryResponseSchema, {
      ...summary(900n),
      pendingPayout: 500n,
    });
    expect(payoutBlock(held, [])).toMatchObject({ open: true, canRequest: false });
    expect(payoutBlock(summary(900n), undefined)).toMatchObject({ open: false, canRequest: false });
  });

  it("says why in words: the age before a request, a request before the coins", () => {
    const block = { underAge: true, open: true, short: 5n };
    const person = { minAge: 18, birthdateKnown: true };
    const key = (over: Partial<typeof block>, known = true) =>
      payoutBlockLine({ ...block, ...over }, { ...person, birthdateKnown: known })?.key;
    expect(key({})).toBe("earnings.blockedAge");
    expect(key({}, false)).toBe("earnings.blockedBirthdate");
    expect(key({ underAge: false })).toBe("earnings.blockedOpen");
    expect(key({ underAge: false, open: false })).toBe("earnings.blockedMinimum");
    expect(key({ underAge: false, open: false, short: 0n })).toBeUndefined();
  });

  it("answers an amount with the number that is in its way", () => {
    expect(payoutAmountLine("PAYOUT_BELOW_MINIMUM", 900n, 500n)?.values.coins).toBe("500");
    expect(payoutAmountLine("INSUFFICIENT_EARNINGS", 900n, 500n)?.values.coins).toBe("900");
    expect(payoutAmountLine("AMOUNT_INVALID", 900n, 500n)?.key).toBe("payout.form.amountInvalid");
    expect(payoutAmountLine(undefined, 900n, 500n)).toBeUndefined();
  });

  it("waits for the age the server sets, however much there is", () => {
    const young = create(wallet.GetEarningsSummaryResponseSchema, {
      ...summary(900n),
      payoutAgeRestricted: true,
    });
    expect(payoutBlock(young, [])).toMatchObject({ underAge: true, canRequest: false });
  });

  it("is closed where the server names no terms", () => {
    const none = create(wallet.GetEarningsSummaryResponseSchema, { available: 900n });
    expect(payoutBlock(none, []).canRequest).toBe(false);
  });
});

describe("an attempt at a payout", () => {
  const asked = {
    coins: 500n,
    expectedPrice: 500n,
    expectedCurrency: "JPY",
    method: wallet.PayoutMethod.BANK_TRANSFER,
    destination: "Test Bank 001",
    note: "",
  };
  let keys = 0;
  const newKey = () => `k${++keys}`;

  it("keeps its key while it asks for the same, and is another once anything changed", () => {
    const first = payoutAttempt(undefined, asked, newKey);
    expect(payoutAttempt(first, { ...asked }, newKey).idempotencyKey).toBe(first.idempotencyKey);
    for (const change of [
      { coins: 501n },
      { expectedPrice: 425n },
      { expectedCurrency: "USD" },
      { method: wallet.PayoutMethod.PAYPAL },
      { destination: "Test Bank 002" },
      { note: "By Friday" },
    ])
      expect(payoutAttempt(first, { ...asked, ...change }, newKey).idempotencyKey).not.toBe(
        first.idempotencyKey,
      );
  });
});

describe("the terms of payouts", () => {
  it("are the ones the server said last, whatever period was asked for", () => {
    const queryClient = new QueryClient();
    expect(knownPayoutTerms(queryClient)).toBeUndefined();
    const at = (range: string, minorPer100Coins: bigint, updatedAt: number) =>
      queryClient.setQueryData(
        walletKeys.earningsSummary(range),
        create(wallet.GetEarningsSummaryResponseSchema, { payoutTerms: { minorPer100Coins } }),
        { updatedAt },
      );
    at("7d", 85n, 2000);
    at("30d", 100n, 1000);
    expect(knownPayoutTerms(queryClient)?.minorPer100Coins).toBe(85n);
  });
});

describe("the steps of a payout", () => {
  const names = (status: wallet.PayoutStatus) =>
    payoutSteps(payout(status)).map(({ name, state }) => `${name}:${state}`);

  it("lead to the money, or to where it was stopped", () => {
    expect(names(PayoutStatus.PENDING)).toEqual([
      "requested:done",
      "reviewing:ahead",
      "paying:ahead",
    ]);
    expect(names(PayoutStatus.APPROVED)).toEqual([
      "requested:done",
      "approved:done",
      "paying:ahead",
    ]);
    expect(names(PayoutStatus.PAID)).toEqual(["requested:done", "approved:done", "paid:done"]);
    expect(names(PayoutStatus.CANCELLED)).toEqual(["requested:done", "cancelled:stopped"]);
  });

  it("carry the reason of a rejection and say the coins went back", () => {
    const [, rejected] = payoutSteps(payout(PayoutStatus.REJECTED, { reviewNote: "口座名" }));
    expect(rejected).toMatchObject({
      state: "stopped",
      returned: true,
      note: { label: "payout.rejectedReason", text: "口座名" },
    });
  });
});
