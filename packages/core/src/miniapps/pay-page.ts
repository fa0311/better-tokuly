import { errorReason } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";

/**
 * Tokuly's page for a payment (`/pay/<id>`), as both apps run it: an application that is no mini app
 * sends the person here, and they go back to it with the outcome.
 */

export type PaymentOutcome = "paid" | "declined" | "expired" | "refunded";

/** Stands over how a payment ended. */
export const OUTCOME_EMOJI: Record<PaymentOutcome, string> = {
  paid: "🎉",
  declined: "🙅",
  expired: "⌛",
  refunded: "↩️",
};

const OUTCOMES: Partial<Record<dev.AppPaymentState, PaymentOutcome>> = {
  [dev.AppPaymentState.PAID]: "paid",
  [dev.AppPaymentState.DECLINED]: "declined",
  [dev.AppPaymentState.EXPIRED]: "expired",
  [dev.AppPaymentState.REFUNDED]: "refunded",
};

/** What became of a payment; `undefined` while it waits for the person. */
export const outcomeOf = (payment: Pick<dev.AppPayment, "state">): PaymentOutcome | undefined =>
  OUTCOMES[payment.state];

/**
 * Whether the payment asks somebody else than `me`: the application's owner can read it too, and answers
 * one only as a trial of their own.
 */
export const asksAnother = (
  payment: Pick<dev.AppPayment, "developer" | "trial">,
  me: string | undefined,
): boolean => !payment.trial && me !== undefined && payment.developer?.id === me;

const OVER = new Set([
  "PAYMENT_PAID",
  "PAYMENT_DECLINED",
  "PAYMENT_EXPIRED",
  "PAYMENT_REFUNDED",
  "PAYMENT_NOT_FOUND",
]);

/** Whether an answer was refused because the payment is over: the page reads it again and says how it ended. */
export const isOver = (error: unknown): boolean => OVER.has(errorReason(error) ?? "");
