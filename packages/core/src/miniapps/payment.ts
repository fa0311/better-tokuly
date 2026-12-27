import { errorReason } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import type { ErrorCode } from "@tokuly/miniapp/protocol";
import type { Asked } from "./page";

/**
 * The bridge's `pay`, as every host runs it: the request, the person's answer on the host's own
 * sheet, and what the mini app hears. The sheet shows the payment the server answered, never what the
 * page sent. A request whose sheet goes away unconfirmed, however that happens, is declined.
 */

/**
 * The server's reasons, in the bridge's words. Every reason `AppPaymentService` gives a payer is here
 * (a test reads them from the server's code); any other is `UNAVAILABLE`.
 */
export const PAYMENT_REFUSALS: Readonly<Record<string, ErrorCode>> = {
  PAYMENTS_OFF: "PAYMENTS_OFF",
  INSUFFICIENT_COINS: "INSUFFICIENT_COINS",
  SPENDING_LIMIT_REACHED: "SPENDING_LIMIT",
  RATE_LIMITED: "RATE_LIMITED",
  PAYMENT_DECLINED: "PAYMENT_DECLINED",
  // The person let it lie until it ran out.
  PAYMENT_EXPIRED: "PAYMENT_DECLINED",
  MINI_APP_SCOPE_NOT_GRANTED: "CONSENT_DENIED",
  AMOUNT_INVALID: "INVALID_REQUEST",
  TITLE_INVALID: "INVALID_REQUEST",
  REFERENCE_INVALID: "INVALID_REQUEST",
  IDEMPOTENCY_KEY_INVALID: "INVALID_REQUEST",
  IDEMPOTENCY_KEY_REUSED: "INVALID_REQUEST",
  PAYMENT_REFUNDED: "INVALID_REQUEST",
  OWN_APPLICATION: "INVALID_REQUEST",
  // Of an application that sends the person to a page: a mini app's sheet leads nowhere.
  REDIRECT_URI_MISMATCH: "INVALID_REQUEST",
  CLIENT_NOT_FOUND: "UNAVAILABLE",
  NOT_FOR_BOTS: "UNAVAILABLE",
  APP_NOT_FOUND: "UNAVAILABLE",
  MINI_APP_NOT_FOUND: "UNAVAILABLE",
  DEVELOPER_MODE_OFF: "UNAVAILABLE",
  ADULTS_ONLY: "UNAVAILABLE",
  APP_SUSPENDED: "UNAVAILABLE",
  PAYMENT_NOT_FOUND: "UNAVAILABLE",
  PAYMENT_PAID: "UNAVAILABLE",
};

/** What the mini app is told when the sheet closed over a refusal. Nothing of the person's numbers. */
const CLOSED: Partial<Record<ErrorCode, string>> = {
  PAYMENT_DECLINED: "the person did not pay",
  INSUFFICIENT_COINS: "the person has too few coins",
  SPENDING_LIMIT: "the person's own spending limit does not allow it",
  PAYMENTS_OFF: "this Tokuly takes no payments to applications",
};

/** What the payment sheet shows. */
export interface PaymentSheet {
  /** As the server has it. */
  payment: dev.AppPayment;
  /** The person's yes is on its way: the sheet cannot be closed, and a second tap does nothing. */
  confirming: boolean;
  /** Why the last try did not pay. */
  error?: unknown;
}

/** What a payment needs of its host. A call that answers `undefined` was made for an account that left. */
export interface PaymentHost {
  request(): Promise<dev.AppPayment | undefined>;
  confirm(paymentId: string): Promise<dev.AppPayment | undefined>;
  /** `leaving`: the page itself may be going away, and the call has to outlive it. */
  decline(paymentId: string, leaving: boolean): Promise<unknown>;
  /** Draws the sheet; `undefined` closes it. */
  show(sheet: PaymentSheet | undefined): void;
  /** What the payment needs was withdrawn since it was read: ask the person for it, then start again. */
  askConsent(): void;
  /** `trial`: the developer tried it in their own draft, and no coins moved. */
  paid(trial: boolean): void;
  /** It is over, and the mini app may ask for something else. */
  ended(): void;
}

export interface Payment {
  /** The person says yes. */
  confirm(): Promise<void>;
  /** The person closes the sheet, in any way but by paying. `short`: they have too few coins. */
  close(short: boolean): Promise<void>;
  /** The mini app was closed or went to another page. A yes that is on its way still counts. */
  leave(): Promise<void>;
}

/** Runs one `pay`. `consented`: the person allowed it just now, so a refusal of the scope is final. */
export function startPayment(asked: Asked, host: PaymentHost, consented: boolean): Payment {
  /** Asked for and before the person, until it is over. */
  let payment: dev.AppPayment | undefined;
  let confirming = false;
  let left = false;
  /** The last confirmation got no answer: it may have paid. */
  let unsure = false;
  let refusal: ErrorCode | undefined;

  const over = (say?: () => void) => {
    payment = undefined;
    say?.();
    host.show(undefined);
    host.ended();
  };
  const paid = ({ id, trial }: dev.AppPayment) =>
    over(() => {
      asked.answer({ id, state: "paid" });
      host.paid(trial);
    });

  const decline = async (short: boolean) => {
    if (!payment) return;
    const closed = payment;
    const { id } = closed;
    const code = refusal ?? (short ? "INSUFFICIENT_COINS" : "PAYMENT_DECLINED");
    payment = undefined;
    host.show(undefined);
    let known = true;
    try {
      await host.decline(id, left);
    } catch (error) {
      const reason = errorReason(error);
      if (reason === "PAYMENT_PAID") return paid(closed);
      // Paid, and given back since: neither a payment to deliver on nor a "no".
      if (reason === "PAYMENT_REFUNDED")
        return over(() => asked.refuse("INVALID_REQUEST", "this payment was given back"));
      known = !unsure;
    }
    over(() =>
      known
        ? asked.refuse(code, CLOSED[code] ?? "the payment could not be made")
        : asked.refuse(
            "UNAVAILABLE",
            `no answer came: read payment ${id} before asking for another`,
          ),
    );
  };

  const request = async () => {
    let answered: dev.AppPayment | undefined;
    try {
      answered = await host.request();
    } catch (error) {
      const reason = errorReason(error) ?? "";
      if (reason === "MINI_APP_SCOPE_NOT_GRANTED" && !consented && !left) return host.askConsent();
      const code = PAYMENT_REFUSALS[reason] ?? "UNAVAILABLE";
      return over(() =>
        asked.refuse(
          code,
          code !== "UNAVAILABLE" && error instanceof Error
            ? error.message
            : "the payment could not be asked for",
        ),
      );
    }
    if (!answered) return over(() => asked.refuse("UNAVAILABLE", "another account is signed in"));
    switch (answered.state) {
      case dev.AppPaymentState.REQUESTED:
        payment = answered;
        if (left) return decline(false);
        return host.show({ payment, confirming });
      // The same key as before: the same payment, whatever became of it.
      case dev.AppPaymentState.PAID:
        return paid(answered);
      case dev.AppPaymentState.DECLINED:
        return over(() =>
          asked.refuse(
            "PAYMENT_DECLINED",
            "the person declined this payment; another one takes another idempotencyKey",
          ),
        );
      default:
        return over(() =>
          asked.refuse(
            "INVALID_REQUEST",
            "this idempotencyKey is of a payment that ran out or was given back; use another",
          ),
        );
    }
  };
  void request();

  return {
    async confirm() {
      if (!payment || confirming) return;
      const { id } = payment;
      confirming = true;
      host.show({ payment, confirming });
      try {
        const answered = await host.confirm(id);
        if (answered) return paid(answered);
        return over(() => asked.refuse("UNAVAILABLE", "another account is signed in"));
      } catch (error) {
        confirming = false;
        const reason = errorReason(error);
        unsure = reason === undefined;
        refusal = reason === undefined ? undefined : (PAYMENT_REFUSALS[reason] ?? "UNAVAILABLE");
        if (left) return decline(false);
        host.show({ payment, confirming, error });
      }
    },
    async close(short) {
      if (!confirming) await decline(short);
    },
    async leave() {
      left = true;
      if (!confirming) await decline(false);
    },
  };
}
