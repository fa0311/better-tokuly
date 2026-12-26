import { readFileSync } from "node:fs";
import { join } from "node:path";
import { create } from "@bufbuild/protobuf";
import { Code, ConnectError } from "@connectrpc/connect";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import type { Response } from "@tokuly/miniapp/protocol";
import { describe, expect, it, vi } from "vitest";
import { pageCalls } from "./page";
import { PAYMENT_REFUSALS, type PaymentSheet, startPayment } from "./payment";

const PAY = {
  method: "pay",
  amount: 1,
  title: "what the page says",
  reference: "",
  idempotencyKey: "order-0001",
} as const;

const inState = (state: dev.AppPaymentState) =>
  create(dev.AppPaymentSchema, { id: "p1", amount: 100n, title: "ヒント5回", state });
const REQUESTED = inState(dev.AppPaymentState.REQUESTED);
const PAID = inState(dev.AppPaymentState.PAID);

const refused = (reason: string) =>
  new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": reason });
const lost = () => new ConnectError("the connection went", Code.Unavailable);

/** A promise the test settles. */
function held<T>() {
  let resolve: (value: T) => void = () => undefined;
  let reject: (error: Error) => void = () => undefined;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

async function start(
  calls: Partial<
    Record<"request" | "confirm" | "decline", () => Promise<dev.AppPayment | undefined>>
  > = {},
  consented = false,
) {
  const heard: unknown[] = [];
  const page = pageCalls((response: Response) =>
    heard.push("error" in response ? response.error.data.reason : response.result),
  );
  let sheet: PaymentSheet | undefined;
  const host = {
    request: vi.fn(calls.request ?? (async () => REQUESTED)),
    confirm: vi.fn(calls.confirm ?? (async () => PAID)),
    decline: vi.fn(calls.decline ?? (async () => inState(dev.AppPaymentState.DECLINED))),
    show: vi.fn((next: PaymentSheet | undefined) => {
      sheet = next;
    }),
    askConsent: vi.fn(),
    paid: vi.fn(),
    ended: vi.fn(),
  };
  const payment = startPayment(page.asked("1", PAY), host, consented);
  await new Promise((resolve) => setTimeout(resolve, 0));
  return { payment, host, page, heard, sheet: () => sheet };
}

describe("a payment", () => {
  it("shows what the server answered, and says paid once the person confirmed", async () => {
    const { payment, host, heard, sheet } = await start();
    expect(sheet()?.payment).toMatchObject({ amount: 100n, title: "ヒント5回" });
    expect(heard).toEqual([]);
    await payment.confirm();
    expect(heard).toEqual([{ id: "p1", state: "paid" }]);
    expect(sheet()).toBeUndefined();
    expect(host.paid).toHaveBeenCalledExactlyOnceWith(false);
    expect(host.ended).toHaveBeenCalledOnce();
    expect(host.decline).not.toHaveBeenCalled();
  });

  it("is confirmed once by two taps, and cannot be closed while the yes is on its way", async () => {
    const answer = held<dev.AppPayment>();
    const { payment, host, heard, sheet } = await start({ confirm: () => answer.promise });
    const first = payment.confirm();
    void payment.confirm();
    await payment.close(false);
    expect(sheet()?.confirming).toBe(true);
    expect(host.decline).not.toHaveBeenCalled();
    answer.resolve(PAID);
    await first;
    await payment.confirm();
    expect(host.confirm).toHaveBeenCalledOnce();
    expect(heard).toEqual([{ id: "p1", state: "paid" }]);
  });

  it("is declined when its sheet is closed, and the page is told why it was not paid", async () => {
    const closed = await start();
    await closed.payment.close(false);
    expect(closed.host.decline).toHaveBeenCalledWith("p1", false);
    expect(closed.heard).toEqual(["PAYMENT_DECLINED"]);
    const short = await start();
    await short.payment.close(true);
    expect(short.host.decline).toHaveBeenCalledOnce();
    expect(short.heard).toEqual(["INSUFFICIENT_COINS"]);
  });

  it("keeps the sheet with the reason after a refusal; closing it then names the reason", async () => {
    const { payment, host, heard, sheet } = await start({
      confirm: async () => {
        throw refused("SPENDING_LIMIT_REACHED");
      },
    });
    await payment.confirm();
    expect(sheet()).toMatchObject({ confirming: false, error: expect.any(ConnectError) });
    expect(heard).toEqual([]);
    await payment.close(false);
    expect(host.decline).toHaveBeenCalledOnce();
    expect(heard).toEqual(["SPENDING_LIMIT"]);
  });

  it("says of a trial that it was one, to the host", async () => {
    const trial = (state: dev.AppPaymentState) => ({ ...inState(state), trial: true });
    const { payment, host, heard } = await start({
      request: async () => trial(dev.AppPaymentState.REQUESTED),
      confirm: async () => trial(dev.AppPaymentState.PAID),
    });
    await payment.confirm();
    expect(heard).toEqual([{ id: "p1", state: "paid" }]);
    expect(host.paid).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("never says unpaid of a payment that may have been paid", async () => {
    const confirm = async () => {
      throw lost();
    };
    const wasPaid = await start({
      confirm,
      decline: async () => {
        throw refused("PAYMENT_PAID");
      },
    });
    await wasPaid.payment.confirm();
    await wasPaid.payment.close(false);
    expect(wasPaid.heard).toEqual([{ id: "p1", state: "paid" }]);
    const givenBack = await start({
      confirm,
      decline: async () => {
        throw refused("PAYMENT_REFUNDED");
      },
    });
    await givenBack.payment.confirm();
    await givenBack.payment.close(false);
    expect(givenBack.heard).toEqual(["INVALID_REQUEST"]);
    const unknown = await start({ confirm, decline: confirm });
    await unknown.payment.confirm();
    await unknown.payment.close(false);
    expect(unknown.heard).toEqual(["UNAVAILABLE"]);
  });

  it("is declined when the mini app goes away, also when the request was still on its way", async () => {
    const shown = await start();
    shown.page.left();
    await shown.payment.leave();
    expect(shown.host.decline).toHaveBeenCalledWith("p1", true);
    expect(shown.sheet()).toBeUndefined();
    expect(shown.heard).toEqual([]);

    const answer = held<dev.AppPayment>();
    const early = await start({ request: () => answer.promise });
    await early.payment.leave();
    answer.resolve(REQUESTED);
    await vi.waitFor(() => expect(early.host.ended).toHaveBeenCalledOnce());
    expect(early.host.decline).toHaveBeenCalledWith("p1", true);
    expect(early.host.show).not.toHaveBeenCalledWith(
      expect.objectContaining({ confirming: false }),
    );
  });

  it("lets a yes that was on its way count when the mini app goes, and declines after a failed one", async () => {
    const answer = held<dev.AppPayment>();
    const { payment, host } = await start({ confirm: () => answer.promise });
    const confirmed = payment.confirm();
    await payment.leave();
    expect(host.decline).not.toHaveBeenCalled();
    answer.reject(refused("INSUFFICIENT_COINS"));
    await confirmed;
    expect(host.decline).toHaveBeenCalledOnce();
    expect(host.ended).toHaveBeenCalledOnce();
  });

  it("asked again under the same key is the same payment: no second sheet for one that is over", async () => {
    for (const [state, said] of [
      [dev.AppPaymentState.PAID, { id: "p1", state: "paid" }],
      [dev.AppPaymentState.DECLINED, "PAYMENT_DECLINED"],
      [dev.AppPaymentState.EXPIRED, "INVALID_REQUEST"],
      [dev.AppPaymentState.REFUNDED, "INVALID_REQUEST"],
    ] as const) {
      const { heard, sheet, host } = await start({ request: async () => inState(state) });
      expect(heard).toEqual([said]);
      expect(sheet()).toBeUndefined();
      expect(host.confirm).not.toHaveBeenCalled();
      expect(host.ended).toHaveBeenCalledOnce();
    }
  });

  it("asks for the scope again when it was withdrawn meanwhile, once", async () => {
    const request = async () => {
      throw refused("MINI_APP_SCOPE_NOT_GRANTED");
    };
    const first = await start({ request });
    expect(first.host.askConsent).toHaveBeenCalledOnce();
    expect(first.heard).toEqual([]);
    const second = await start({ request }, true);
    expect(second.host.askConsent).not.toHaveBeenCalled();
    expect(second.heard).toEqual(["CONSENT_DENIED"]);
  });
});

it("has a word of the bridge for every reason the service gives a payer", () => {
  const repo = join(import.meta.dirname, "../../../..");
  const source = readFileSync(join(repo, "backend/crates/dev/src/payments.rs"), "utf8");
  const raised = [...source.matchAll(/"([A-Z][A-Z]*(?:_[A-Z]+)+)"/g)].map((match) => match[1]);
  const proto = readFileSync(join(repo, "proto/tokuly/dev/v1/dev.proto"), "utf8");
  const service = /service AppPaymentService \{([\s\S]*?)\n\}/.exec(proto)?.[1] ?? "";
  const documented = [...service.matchAll(/((?:^ {2}\/\/.*\n)+) {2}rpc (\w+)/gm)].flatMap(
    ([, comment = "", rpc = ""]) => {
      if (rpc === "RefundAppPayment") return [];
      const errors = comment.replace(/\n? *\/\/ ?/g, " ").split("Errors:")[1] ?? "";
      return errors.replace(/\([^()]*\)/g, "").match(/\b[A-Z]+(?:_[A-Z]+)+\b/g) ?? [];
    },
  );
  expect(documented).toContain("SPENDING_LIMIT_REACHED");
  const ownersOnly = new Set(["PAYMENT_NOT_PAID", "REFUND_IMPOSSIBLE"]);
  const reasons = new Set(
    [...raised, ...documented].filter((name) => name && !ownersOnly.has(name)),
  );
  expect(reasons.size).toBeGreaterThan(15);
  expect([...reasons].filter((reason) => !(reason && reason in PAYMENT_REFUSALS))).toEqual([]);
});
