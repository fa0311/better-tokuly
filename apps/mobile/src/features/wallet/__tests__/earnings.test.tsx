import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, wallet } from "@tokuly/api";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { EarningsScreen } from "../earnings-screen";
import { PayoutScreen } from "../payout-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
}));
beforeEach(() => said.mockClear());
let mockKeys = 0;
jest.mock("expo-crypto", () => ({ randomUUID: () => `key-${++mockKeys}` }));

const refused = (reason: string) =>
  new ConnectError("", Code.FailedPrecondition, { "x-tokuly-error": reason });

/** The creator's wallet as the server keeps it: what is available, and the requests sent. */
function server(
  available: bigint,
  payouts: wallet.PayoutRequest[] = [],
  payoutAgeRestricted = false,
) {
  const state = {
    available,
    payouts,
    sent: [] as wallet.RequestPayoutRequest[],
    minorPer100Coins: 100n,
  };
  const fail: { summary?: Error; list?: Error; request?: Error; cancel?: Error; lost?: Error } = {};
  const cancelled: string[] = [];
  const client = {
    getEarningsSummary: async () => {
      if (fail.summary) throw fail.summary;
      return create(wallet.GetEarningsSummaryResponseSchema, {
        available: state.available,
        lifetimeEarned: 5000n,
        payoutAgeRestricted,
        period: { gross: 1000n, fee: 300n, net: 700n, count: 4 },
        byReason: [{ reason: "live.gift", label: "Gifts", totals: { net: 700n, count: 4 } }],
        payoutTerms: {
          minCoins: 1000n,
          minorPer100Coins: state.minorPer100Coins,
          currency: "JPY",
          platformFeePercent: 30,
          minAge: 16,
        },
      });
    },
    listPayoutRequests: async () => {
      if (fail.list) throw fail.list;
      return create(wallet.ListPayoutRequestsResponseSchema, { payouts: state.payouts });
    },
    requestPayout: async (request: wallet.RequestPayoutRequest) => {
      state.sent.push(request);
      if (fail.request) throw fail.request;
      if (request.expectedPrice !== (request.coins * state.minorPer100Coins) / 100n)
        throw refused("PRICE_CHANGED");
      const payout = payoutOf({ id: "p9", coins: request.coins });
      state.payouts = [payout, ...state.payouts];
      state.available -= request.coins;
      if (fail.lost) throw fail.lost;
      return create(wallet.RequestPayoutResponseSchema, { payout });
    },
    cancelPayoutRequest: async ({ payoutId }: { payoutId: string }) => {
      cancelled.push(payoutId);
      if (fail.cancel) throw fail.cancel;
      const payout = payoutOf({ id: payoutId, status: wallet.PayoutStatus.CANCELLED });
      state.payouts = [payout];
      return create(wallet.CancelPayoutRequestResponseSchema, { payout });
    },
  };
  const service = { service: () => client };
  jest.mocked(api).mockReturnValue(service as never);
  jest.mocked(currentAccount).mockReturnValue({ api: service } as never);
  jest.mocked(isActive).mockReturnValue(true);
  return { state, fail, cancelled };
}

const payoutOf = (fields: {
  id: string;
  status?: wallet.PayoutStatus;
  coins?: bigint;
  reviewNote?: string;
}) =>
  create(wallet.PayoutRequestSchema, {
    coins: 2000n,
    payoutMinor: 2000n,
    currency: "JPY",
    status: wallet.PayoutStatus.PENDING,
    method: wallet.PayoutMethod.BANK_TRANSFER,
    destination: "Test Bank 001",
    ...fields,
  });

const show = (node: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {node}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

/** Opens the form and fills it in. */
async function fillIn(amount: string) {
  await waitFor(async () => expect(await requestButton()).toBeEnabled());
  await fireEvent.press(await requestButton());
  await fireEvent.changeText(screen.getByTestId("payout-amount"), amount);
  await fireEvent.changeText(screen.getByTestId("payout-destination"), "Test Bank 001");
}

const requestButton = async () => screen.findByTestId("payout-request");

describe("asking for a payout", () => {
  it("sends what was typed once, and shows the request that waits", async () => {
    const { state, fail } = server(3000n);
    await show(<EarningsScreen />);
    await waitFor(async () => expect(await requestButton()).toBeEnabled());
    await fireEvent.press(await requestButton());
    // Everything there is, unless another amount is typed.
    expect(screen.getByTestId("payout-amount").props.value).toBe("3000");
    await fireEvent.press(screen.getByTestId("payout-send"));
    await waitFor(() => expect(screen.getByTestId("payout-send")).toBeDisabled());
    expect(state.sent).toHaveLength(0);
    await fireEvent.changeText(screen.getByTestId("payout-amount"), "999");
    await fireEvent.changeText(screen.getByTestId("payout-destination"), " Test Bank 001 ");
    expect(screen.getByTestId("payout-send")).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId("payout-amount"), "3001");
    expect(screen.getByTestId("payout-send")).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId("payout-amount"), "2000");
    expect(screen.getByTestId("payout-send")).toBeEnabled();

    // The answer is lost: the form stays, and sending again is the same request.
    fail.request = new ConnectError("", Code.Unavailable);
    await fireEvent.press(screen.getByTestId("payout-send"));
    await screen.findByTestId("payout-refused");
    fail.request = undefined;
    await fireEvent.press(screen.getByTestId("payout-send"));
    await screen.findByTestId("payout-p9");
    expect(state.sent).toHaveLength(2);
    expect(state.sent[0]).toMatchObject({ coins: 2000n, destination: "Test Bank 001" });
    expect(state.sent[1]?.idempotencyKey).toBe(state.sent[0]?.idempotencyKey);
    expect(screen.queryByTestId("payout-form")).toBeNull();
    // One request at a time.
    expect(await requestButton()).toBeDisabled();
  });

  it("is another request once the form changed, and one however often it is tapped", async () => {
    const { state, fail } = server(3000n);
    await show(<EarningsScreen />);
    await fillIn("2000");
    fail.request = new ConnectError("", Code.Unavailable);
    await fireEvent.press(screen.getByTestId("payout-send"));
    await screen.findByTestId("payout-refused");
    fail.request = undefined;
    await fireEvent.changeText(screen.getByTestId("payout-amount"), "1500");
    const { onPress } = screen.getByTestId("payout-send").props;
    const press = onPress ?? screen.getByTestId("payout-send").props.onClick;
    await act(async () => {
      press({ stopPropagation() {} });
      press({ stopPropagation() {} });
    });
    await screen.findByTestId("payout-p9");
    expect(state.sent.map(({ coins }) => coins)).toEqual([2000n, 1500n]);
    expect(state.sent[1]?.idempotencyKey).not.toBe(state.sent[0]?.idempotencyKey);
  });

  it("shows money that changed in the open form, and asks for it once it is agreed to", async () => {
    const { state } = server(3000n);
    await show(<EarningsScreen />);
    await fillIn("2000");
    expect(screen.getByTestId("payout-money")).toHaveTextContent("￥2,000");
    state.minorPer100Coins = 85n;
    await fireEvent.press(screen.getByTestId("payout-send"));
    await waitFor(() =>
      expect(screen.getByTestId("payout-refused")).toHaveTextContent(/金額が変わったよ/),
    );
    expect(screen.getByTestId("payout-money")).toHaveTextContent("￥1,700");
    expect(state.available).toBe(3000n);
    await fireEvent.press(screen.getByTestId("payout-send"));
    await screen.findByTestId("payout-p9");
    expect(state.sent.map((sent) => [sent.expectedPrice, sent.expectedCurrency])).toEqual([
      [2000n, "JPY"],
      [1700n, "JPY"],
    ]);
    expect(state.sent[1]?.idempotencyKey).not.toBe(state.sent[0]?.idempotencyKey);
  });

  it("says that the request is in progress when only its answer was lost", async () => {
    const { state, fail } = server(3000n);
    await show(<EarningsScreen />);
    await fillIn("3000");
    fail.lost = new ConnectError("", Code.Unavailable);
    await fireEvent.press(screen.getByTestId("payout-send"));
    await waitFor(() =>
      expect(screen.getByTestId("payout-refused")).toHaveTextContent(/進行中の申請/),
    );
    // Not "more than you have": the coins it asked for are the ones it holds.
    expect(screen.queryByText(/0コインまで/)).toBeNull();
    expect(screen.getByTestId("payout-send")).toBeDisabled();
    expect(state.sent).toHaveLength(1);
  });

  it("is not sent as the account switched to", async () => {
    const { state } = server(3000n);
    await show(<EarningsScreen />);
    await fillIn("2000");
    jest.mocked(isActive).mockReturnValue(false);
    await fireEvent.press(screen.getByTestId("payout-send"));
    await waitFor(() => expect(screen.queryByTestId("payout-form")).toBeNull());
    expect(state.sent).toHaveLength(0);
    expect(said).not.toHaveBeenCalled();
  });

  it("says a refusal under the field it is about", async () => {
    const { fail } = server(3000n);
    await show(<EarningsScreen />);
    await waitFor(async () => expect(await requestButton()).toBeEnabled());
    await fireEvent.press(await requestButton());
    await fireEvent.changeText(screen.getByTestId("payout-destination"), "Test Bank 001");
    fail.request = refused("INSUFFICIENT_EARNINGS");
    await fireEvent.press(screen.getByTestId("payout-send"));
    await screen.findByText("収益が足りないよ");
    expect(said).not.toHaveBeenCalled();
  });

  it("is off below the minimum, and does not wait for a list of requests that cannot be read", async () => {
    server(200n);
    await show(<EarningsScreen />);
    expect(await screen.findByTestId("payout-blocked")).toHaveTextContent(/800/);
    expect(await requestButton()).toBeDisabled();
    await screen.unmount();

    const { fail } = server(3000n);
    fail.list = new ConnectError("", Code.Unavailable);
    await show(<EarningsScreen />);
    await screen.findByTestId("payouts-error");
    // The coins held would say that a request is open: the list is not needed to know.
    expect(await requestButton()).toBeEnabled();
  });

  it("waits for the age the server sets, and says so instead of what else is missing", async () => {
    server(200n, [], true);
    await show(<EarningsScreen />);
    // Nobody's birthdate is known here: the sentence says where to give it.
    expect(await screen.findByTestId("payout-under-age")).toHaveTextContent(/16歳/);
    expect(screen.queryByTestId("payout-blocked")).toBeNull();
    expect(await requestButton()).toBeDisabled();
  });
});

describe("a payout request", () => {
  it("is withdrawn after a question", async () => {
    const { state } = server(0n, [payoutOf({ id: "p1" })]);
    await show(<PayoutScreen payoutId="p1" />);
    await fireEvent.press(await screen.findByTestId("payout-cancel"));
    await answerNextConfirm(false);
    expect(state.payouts[0]?.status).toBe(wallet.PayoutStatus.PENDING);
    await fireEvent.press(screen.getByTestId("payout-cancel"));
    await waitFor(() => expect(pendingConfirms()[0]?.send).toBeDefined());
    await answerNextConfirm(true);
    await screen.findByTestId("payout-step-cancelled");
    expect(screen.queryByTestId("payout-cancel")).toBeNull();
  });

  it("is asked about and withdrawn once, and only by the account that was asked", async () => {
    const { cancelled } = server(0n, [payoutOf({ id: "p1" })]);
    await show(<PayoutScreen payoutId="p1" />);
    await fireEvent.press(await screen.findByTestId("payout-cancel"));
    await fireEvent.press(screen.getByTestId("payout-cancel"));
    expect(pendingConfirms()).toHaveLength(1);
    jest.mocked(isActive).mockReturnValue(false);
    await answerNextConfirm(true);
    expect(cancelled).toEqual([]);
    jest.mocked(isActive).mockReturnValue(true);
    await fireEvent.press(screen.getByTestId("payout-cancel"));
    await answerNextConfirm(true);
    await screen.findByTestId("payout-step-cancelled");
    expect(cancelled).toEqual(["p1"]);
  });

  it("shows why it was declined, and says so when there is none", async () => {
    server(0n, [
      payoutOf({ id: "p1", status: wallet.PayoutStatus.REJECTED, reviewNote: "No such account" }),
    ]);
    await show(<PayoutScreen payoutId="p1" />);
    await screen.findByText(/No such account/);
    expect(screen.queryByTestId("payout-cancel")).toBeNull();
    await screen.unmount();
    await show(<PayoutScreen payoutId="p2" />);
    await waitFor(() => expect(screen.queryByTestId("wallet-payout-screen")).toBeNull());
    expect(screen.queryByTestId("payout-error")).toBeNull();
  });
});
