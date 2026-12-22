import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, wallet } from "@tokuly/api";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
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
function server(available: bigint, payouts: wallet.PayoutRequest[] = []) {
  const state = { available, payouts, sent: [] as wallet.RequestPayoutRequest[] };
  const fail: { summary?: Error; list?: Error; request?: Error; cancel?: Error } = {};
  const client = {
    getEarningsSummary: async () => {
      if (fail.summary) throw fail.summary;
      return create(wallet.GetEarningsSummaryResponseSchema, {
        available: state.available,
        lifetimeEarned: 5000n,
        period: { gross: 1000n, fee: 300n, net: 700n, count: 4 },
        byReason: [{ reason: "live.gift", label: "Gifts", totals: { net: 700n, count: 4 } }],
        payoutTerms: {
          minCoins: 1000n,
          minorPer100Coins: 100n,
          currency: "JPY",
          platformFeePercent: 30,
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
      const payout = payoutOf({ id: "p9", coins: request.coins });
      state.payouts = [payout, ...state.payouts];
      state.available -= request.coins;
      return create(wallet.RequestPayoutResponseSchema, { payout });
    },
    cancelPayoutRequest: async ({ payoutId }: { payoutId: string }) => {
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
  return { state, fail };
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

const requestButton = async () => screen.findByTestId("payout-request");

describe("asking for a payout", () => {
  it("sends what was typed once, and shows the request that waits", async () => {
    const { state, fail } = server(3000n);
    await show(<EarningsScreen />);
    await waitFor(async () => expect(await requestButton()).toBeEnabled());
    await fireEvent.press(await requestButton());
    // Everything there is, unless another amount is typed.
    expect(screen.getByTestId("payout-amount").props.value).toBe("3000");
    expect(screen.getByTestId("payout-send")).toBeDisabled();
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

  it("is off below the minimum, and until the requests are known", async () => {
    server(200n);
    await show(<EarningsScreen />);
    expect(await screen.findByTestId("payout-blocked")).toHaveTextContent(/800/);
    expect(await requestButton()).toBeDisabled();
    await screen.unmount();

    const { fail } = server(3000n);
    fail.list = new ConnectError("", Code.Unavailable);
    await show(<EarningsScreen />);
    await screen.findByTestId("payouts-error");
    expect(await requestButton()).toBeDisabled();
    fail.list = undefined;
    await fireEvent.press(screen.getByTestId("payouts-error-retry"));
    await waitFor(async () => expect(await requestButton()).toBeEnabled());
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
    await answerNextConfirm(true);
    await screen.findByTestId("payout-step-cancelled");
    expect(screen.queryByTestId("payout-cancel")).toBeNull();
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
