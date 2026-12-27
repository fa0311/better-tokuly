import type { QueryClient } from "@tanstack/query-core";
import { type Timestamp, wallet } from "@tokuly/api";
import { reread } from "../query";
import { rememberBalance, rememberPayout } from "./cache";
import { walletKeys } from "./keys";

/** The creator's side of the wallet as every app has it: the periods of the earnings, and a payout from the request to the money. */

const { PayoutStatus: S } = wallet;

/** The periods earnings are looked at in. */
export const EARNINGS_RANGES = ["7d", "30d", "12m"] as const;
export type EarningsRange = (typeof EARNINGS_RANGES)[number];

/** The period a range covers, ending `now`, cut on local day (or month) boundaries so buckets are whole. */
export function earningsPeriod(
  range: EarningsRange,
  now = new Date(),
): { from: Date; bucket: wallet.EarningsBucket } {
  if (range === "12m")
    return {
      from: new Date(now.getFullYear(), now.getMonth() - 11, 1),
      bucket: wallet.EarningsBucket.MONTH,
    };
  const days = range === "7d" ? 7 : 30;
  return {
    from: new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1)),
    bucket: wallet.EarningsBucket.DAY,
  };
}

/**
 * What stands between the person and a payout: their age (which no coins and no waiting for a
 * request change), a request still open, too few coins, or nothing.
 */
export function payoutBlock(
  summary: Pick<
    wallet.GetEarningsSummaryResponse,
    "available" | "payoutTerms" | "payoutAgeRestricted"
  >,
  payouts: readonly wallet.PayoutRequest[],
): { underAge: boolean; open: boolean; short: bigint; canRequest: boolean } {
  const underAge = summary.payoutAgeRestricted;
  const open = payouts.some(isOpenPayout);
  const minimum = summary.payoutTerms?.minCoins ?? 0n;
  const short = minimum > summary.available ? minimum - summary.available : 0n;
  return {
    underAge,
    open,
    short,
    canRequest:
      summary.payoutTerms !== undefined &&
      !underAge &&
      short === 0n &&
      summary.available > 0n &&
      !open,
  };
}

/** True while a request still holds the person's earnings (waiting for review or for the money). */
export function isOpenPayout(payout: Pick<wallet.PayoutRequest, "status">): boolean {
  return payout.status === S.PENDING || payout.status === S.APPROVED;
}

const STATUS_NAMES: Partial<Record<wallet.PayoutStatus, string>> = {
  [S.PENDING]: "pending",
  [S.APPROVED]: "approved",
  [S.REJECTED]: "rejected",
  [S.PAID]: "paid",
  [S.CANCELLED]: "cancelled",
};

/** The i18n key (in the `wallet` namespace) of a payout's state. */
export const payoutStatusKey = (status: wallet.PayoutStatus): string =>
  `payout.status.${STATUS_NAMES[status] ?? "unknown"}`;

/** The ways a payout is received, in the order they are offered. */
export const PAYOUT_METHODS = {
  bank: wallet.PayoutMethod.BANK_TRANSFER,
  paypal: wallet.PayoutMethod.PAYPAL,
  giftCard: wallet.PayoutMethod.GIFT_CARD,
  other: wallet.PayoutMethod.OTHER,
} as const;
export type PayoutMethodName = keyof typeof PAYOUT_METHODS;
export const PAYOUT_METHOD_NAMES = Object.keys(PAYOUT_METHODS) as PayoutMethodName[];

/** The i18n key (in the `wallet` namespace) of a payout method. */
export function payoutMethodKey(method: wallet.PayoutMethod): string {
  const name = PAYOUT_METHOD_NAMES.find((key) => PAYOUT_METHODS[key] === method);
  return `payout.method.${name ?? "unknown"}`;
}

/** What a payout request asks for, as it is sent. */
export interface PayoutAsked {
  coins: bigint;
  /** The money the form shows for them, in the minor unit of `expectedCurrency`. */
  expectedPrice: bigint;
  expectedCurrency: string;
  method: wallet.PayoutMethod;
  destination: string;
  note: string;
}
/** One attempt at a payout: what it asks for, under one idempotency key however often it is sent. */
export type PayoutAttempt = PayoutAsked & { idempotencyKey: string };

/**
 * The attempt `asked` belongs to: `last` again while the form says the same (its answer may have
 * been lost), a new one once anything in it changed. Under the old key the server would answer a
 * changed request with the one it already has, or refuse the key as used; under a new one it says
 * that a request is open.
 */
export function payoutAttempt(
  last: PayoutAttempt | undefined,
  asked: PayoutAsked,
  newKey: () => string,
): PayoutAttempt {
  const same =
    last &&
    last.coins === asked.coins &&
    last.expectedPrice === asked.expectedPrice &&
    last.expectedCurrency === asked.expectedCurrency &&
    last.method === asked.method &&
    last.destination === asked.destination &&
    last.note === asked.note;
  return same ? last : { ...asked, idempotencyKey: newKey() };
}

/**
 * The terms of payouts as the server said them last. The form keeps the ones it opened with, so that the
 * money it shows changes under nobody's finger, until the server refuses that money (`PRICE_CHANGED`).
 */
export function knownPayoutTerms(queryClient: QueryClient): wallet.PayoutTerms | undefined {
  let latest: { at: number; terms: wallet.PayoutTerms | undefined } | undefined;
  for (const { state } of queryClient.getQueryCache().findAll({ queryKey: walletKeys.earnings })) {
    const summary = state.data as wallet.GetEarningsSummaryResponse | undefined;
    if (summary && (!latest || state.dataUpdatedAt > latest.at))
      latest = { at: state.dataUpdatedAt, terms: summary.payoutTerms };
  }
  return latest?.terms;
}

/** Which field of the request form a refusal of the server belongs under. */
export const PAYOUT_FIELDS = {
  AMOUNT_INVALID: "amount",
  INSUFFICIENT_EARNINGS: "amount",
  PAYOUT_BELOW_MINIMUM: "amount",
  PAYOUT_DESTINATION_INVALID: "destination",
  PAYOUT_NOTE_TOO_LONG: "note",
} as const;

/** One stage of a payout's way: reached, where it was stopped, or still ahead. */
export interface PayoutStep {
  /** The stage, also its key under `payout.steps`. */
  name: string;
  state: "done" | "stopped" | "ahead";
  at?: Timestamp;
  /** What the team wrote at this stage, under its label's key. */
  note?: { label: string; text: string };
  /** The stage ends the request and the coins went back to the earnings. */
  returned?: boolean;
}

/** A payout from the request to the money, or to where it was stopped. */
export function payoutSteps(payout: wallet.PayoutRequest): PayoutStep[] {
  const requested: PayoutStep = { name: "requested", state: "done", at: payout.createdAt };
  const said = (label: string, text: string) => (text ? { label, text } : undefined);
  if (payout.status === S.CANCELLED)
    return [requested, { name: "cancelled", state: "stopped", returned: true }];
  if (payout.status === S.REJECTED)
    return [
      requested,
      {
        name: "rejected",
        state: "stopped",
        at: payout.reviewedAt,
        note: said("payout.rejectedReason", payout.reviewNote),
        returned: true,
      },
    ];
  const reviewed = payout.status === S.APPROVED || payout.status === S.PAID;
  const paid = payout.status === S.PAID;
  return [
    requested,
    reviewed
      ? {
          name: "approved",
          state: "done",
          at: payout.reviewedAt,
          note: said("payout.reviewNote", payout.reviewNote),
        }
      : { name: "reviewing", state: "ahead" },
    {
      name: paid ? "paid" : "paying",
      state: paid ? "done" : "ahead",
      at: payout.paidAt,
      note: said("payout.paymentReference", payout.paymentReference),
    },
  ];
}

/** Puts the answer to a request, or to its withdrawal, where the wallet is shown. */
export function payoutAnswered(
  queryClient: QueryClient,
  answer: { payout?: wallet.PayoutRequest; balance?: wallet.Balance },
): void {
  rememberBalance(queryClient, answer.balance);
  rememberPayout(queryClient, answer.payout);
  void reread(queryClient, [walletKeys.ledgers]);
}
