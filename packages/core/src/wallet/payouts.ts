import type { QueryClient } from "@tanstack/query-core";
import { type Timestamp, wallet } from "@tokuly/api";
import { formatDay, parseDay } from "../format";
import { reread } from "../query";
import { type SpanOfAYear, spanStart } from "../span";
import { rememberBalance, rememberPayout } from "./cache";
import type { StateTone } from "./checkout";
import { coinValues, type WalletLine } from "./format";
import { walletKeys } from "./keys";

/** The creator's side of the wallet as every app has it: the periods of the earnings, and a payout from the request to the money. */

const { PayoutStatus: S } = wallet;

/** The period a span covers, ending `now`, cut on local day (or month) boundaries so buckets are whole. */
export function earningsPeriod(
  span: SpanOfAYear,
  now = new Date(),
): { from: Date; bucket: wallet.EarningsBucket } {
  return {
    from: parseDay(spanStart(span, formatDay(now)))!,
    bucket: span === "12m" ? wallet.EarningsBucket.MONTH : wallet.EarningsBucket.DAY,
  };
}

/** How the points of a period's chart are named, on the axis and in full. */
export const earningsDates = (span: SpanOfAYear) =>
  span === "12m"
    ? ({ short: "month", long: "yearMonth" } as const)
    : ({ short: "dayNumeric", long: "dayLongWeekday" } as const);

/**
 * What stands between the person and a payout: their age (which no coins and no waiting for a
 * request change), a request still open, too few coins, or nothing. `payouts` are `undefined` while
 * they are being read: one of them could be open.
 */
export function payoutBlock(
  summary: Pick<
    wallet.GetEarningsSummaryResponse,
    "available" | "pendingPayout" | "payoutTerms" | "payoutAgeRestricted"
  >,
  payouts: readonly wallet.PayoutRequest[] | undefined,
): {
  underAge: boolean;
  open: boolean;
  short: bigint;
  /** How far the earnings are on the way to the least that is paid out, 0 to 1. */
  share: number;
  canRequest: boolean;
} {
  const underAge = summary.payoutAgeRestricted;
  // The coins held say it too, and may be read again before the list is.
  const open = summary.pendingPayout > 0n || (payouts?.some(isOpenPayout) ?? false);
  const minimum = summary.payoutTerms?.minCoins ?? 0n;
  const short = minimum > summary.available ? minimum - summary.available : 0n;
  return {
    underAge,
    open,
    short,
    share: minimum > 0n ? Math.min(1, Number(summary.available) / Number(minimum)) : 0,
    canRequest:
      payouts !== undefined &&
      summary.payoutTerms !== undefined &&
      !underAge &&
      short === 0n &&
      summary.available > 0n &&
      !open,
  };
}

/** Why nothing can be asked for now, in words; `undefined` when nothing is in the way. */
export function payoutBlockLine(
  { underAge, open, short }: Pick<ReturnType<typeof payoutBlock>, "underAge" | "open" | "short">,
  person: { minAge: number | undefined; birthdateKnown: boolean },
): WalletLine | undefined {
  if (underAge)
    return {
      key: person.birthdateKnown ? "earnings.blockedAge" : "earnings.blockedBirthdate",
      values: { age: person.minAge },
    };
  if (open) return { key: "earnings.blockedOpen", values: {} };
  if (short > 0n) return { key: "earnings.blockedMinimum", values: coinValues(short) };
  return undefined;
}

/** The form's words for a refusal of `payoutAmountRule`, with the numbers in them. */
export function payoutAmountLine(
  reason: string | undefined,
  available: bigint,
  minimum: bigint,
): WalletLine | undefined {
  if (!reason) return undefined;
  if (reason === "PAYOUT_BELOW_MINIMUM")
    return { key: "payout.form.belowMinimum", values: coinValues(minimum) };
  if (reason === "INSUFFICIENT_EARNINGS")
    return { key: "payout.form.aboveAvailable", values: coinValues(available) };
  return { key: "payout.form.amountInvalid", values: {} };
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

const STATUS_TONES: Partial<Record<wallet.PayoutStatus, StateTone>> = {
  [S.PENDING]: "wait",
  [S.APPROVED]: "info",
  [S.REJECTED]: "bad",
  [S.PAID]: "good",
};

/** The colour of a payout's state. */
export const payoutTone = (status: wallet.PayoutStatus): StateTone =>
  STATUS_TONES[status] ?? "neutral";

/** What stands before the team's word on a request: a rejection gives its reason. */
export const reviewNoteKey = (status: wallet.PayoutStatus) =>
  status === S.REJECTED ? "payout.rejectedReason" : "payout.reviewNote";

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

/**
 * A request or its withdrawal failed. It may have been an answer lost after it went through, or a
 * review a moment ago: what the server has is read again.
 */
export function payoutUnclear(queryClient: QueryClient): void {
  void reread(queryClient, [walletKeys.payouts, walletKeys.earnings]);
}
