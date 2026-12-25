import type { wallet } from "@tokuly/api";
import * as v from "valibot";
import { textRule } from "../text-rules";
import { parseCoins } from "./checkout";
import { ownLimitProblem } from "./limit";

/**
 * The rules of the wallet's other forms, with the server's reasons (`limits.rs`, and for the staff
 * `packages.rs`, `payouts.rs`, `adjustments.rs`). The payout request's are in `./payout-rules`.
 */

/** A monthly limit of one's own, in yen as typed. */
export const ownLimitRule = (limit: Pick<wallet.SpendingLimit, "ceilingYen">) =>
  v.pipe(
    v.string(),
    v.rawCheck(({ dataset, addIssue }) => {
      if (!dataset.typed || dataset.value === "") return;
      const yen = parseCoins(dataset.value);
      const problem = yen === undefined ? "SPENDING_LIMIT_INVALID" : ownLimitProblem(limit, yen);
      if (problem) addIssue({ message: problem });
    }),
  );

/** Which field a refusal of a limit typed in belongs under. */
export const OWN_LIMIT_FIELD_OF_REASON = {
  SPENDING_LIMIT_INVALID: "amount",
  SPENDING_LIMIT_RESTRICTED: "amount",
} as const;

// ───────────── Coin packages ─────────────

/** The most coins one posting moves (`postings::MAX_AMOUNT`). */
const COINS_MAX = 100_000_000n;
const PRICE_MAX = 1_000_000_000_000n;

const amountRule = (min: bigint, max: bigint, reason: string) =>
  v.pipe(
    v.string(),
    v.transform(parseCoins),
    v.check((amount) => amount !== undefined && amount >= min && amount <= max, reason),
  );

export const packageSkuRule = v.pipe(
  v.string(),
  v.trim(),
  v.regex(/^[a-z0-9_.-]{3,64}$/, "SKU_INVALID"),
);
export const packageCoinsRule = amountRule(1n, COINS_MAX, "COINS_INVALID");
/** The bonus on top of `coins` (as typed): one posting carries both. */
export const packageBonusRule = (coins: string) =>
  amountRule(0n, COINS_MAX - (parseCoins(coins) ?? 0n), "BONUS_INVALID");
/** In the currency's smallest unit. */
export const packagePriceRule = amountRule(1n, PRICE_MAX, "PRICE_INVALID");
export const packageCurrencyRule = v.pipe(
  v.string(),
  v.trim(),
  v.toUpperCase(),
  v.regex(/^[A-Z]{3}$/, "CURRENCY_INVALID"),
);
/** The end of a sale from `from` on (both `YYYY-MM-DDTHH:MM`); either may be open. */
export const packageUntilRule = (from: string) =>
  v.pipe(
    v.string(),
    v.check((until) => !until || !from || until > from, "AVAILABILITY_INVALID"),
  );

// ───────────── Payouts and corrections ─────────────

export const REVIEW_NOTE_MAX = 500;
export const PAYMENT_REFERENCE_MAX = 200;
export const ADJUSTMENT_REASON_MAX = 500;

/** The word to who asked for a payout: a rejection has one. */
export const reviewNoteRule = (required: boolean) =>
  textRule({
    max: REVIEW_NOTE_MAX,
    reason: "REVIEW_NOTE_TOO_LONG",
    required: required && "REVIEW_NOTE_REQUIRED",
  });
export const paymentReferenceRule = textRule({
  max: PAYMENT_REFERENCE_MAX,
  reason: "PAYMENT_REFERENCE_TOO_LONG",
});
export const adjustmentReasonRule = textRule({
  max: ADJUSTMENT_REASON_MAX,
  reason: "REASON_TOO_LONG",
  required: "REASON_REQUIRED",
});
