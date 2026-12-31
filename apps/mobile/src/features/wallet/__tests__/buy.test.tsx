import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { create, wallet } from "@tokuly/api";
import * as WebBrowser from "expo-web-browser";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { BuyScreen } from "../buy-screen";
import links from "../links";
import { PurchaseScreen } from "../purchase-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  Stack: jest.requireActual("#/testing/header").Stack,
}));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => ({})) }));
// The first render of a screen in a loaded test run can take longer than the default 5 s.
jest.setTimeout(20_000);
let mockUuid = 0;
jest.mock("expo-crypto", () => ({ randomUUID: () => `uuid-${++mockUuid}` }));

const PACKAGES = [
  create(wallet.CoinPackageSchema, {
    id: "p100",
    coins: 100n,
    bonusCoins: 0n,
    priceMinor: 120n,
    currency: "JPY",
  }),
  create(wallet.CoinPackageSchema, {
    id: "p1200",
    coins: 1_200n,
    bonusCoins: 100n,
    priceMinor: 1_200n,
    currency: "JPY",
    badge: wallet.PackageBadge.BEST_VALUE,
  }),
];

/**
 * The wallet as the server answers it: the packages of the providers it
 * offers, a month's limit with ¥1,000 left, and the purchases it was asked
 * to start, check or cancel. `settle` decides what starting one answers.
 */
function server({
  providers = ["development"],
  settle = "completed",
  switchOnCancel = false,
}: {
  providers?: string[];
  settle?: "completed" | "pending";
  /** Another account takes over while a cancel is on its way. */
  switchOnCancel?: boolean;
} = {}) {
  let switched = false;
  let paid = false;
  const started: wallet.StartPurchaseRequest[] = [];
  const confirmed: wallet.ConfirmPurchaseRequest[] = [];
  const cancelled: string[] = [];
  let answerStart = () => {};
  /** What the shop charges for its first package now; the screen may have been told less. */
  let now = PACKAGES[0]!;
  const purchase = (status: wallet.PurchaseStatus) =>
    create(wallet.PurchaseSchema, {
      id: "buy1",
      packageId: "p1200",
      coins: 1_200n,
      bonusCoins: 100n,
      priceMinor: 1_200n,
      currency: "JPY",
      provider: providers[0],
      status,
      checkoutUrl: settle === "pending" ? "https://pay.example/c/1" : "",
    });
  const current = () =>
    purchase(
      paid
        ? wallet.PurchaseStatus.COMPLETED
        : settle === "completed"
          ? wallet.PurchaseStatus.COMPLETED
          : wallet.PurchaseStatus.PENDING,
    );
  const client = {
    service: () => ({
      listCoinPackages: async () => ({ packages: [now, ...PACKAGES.slice(1)], providers }),
      getBalance: async () => ({ balance: create(wallet.BalanceSchema, { coins: 50n }) }),
      getSpendingLimit: async () => ({
        limit: create(wallet.SpendingLimitSchema, {
          limitYen: 5000n,
          spentYen: 4000n,
          remainingYen: 1000n,
        }),
      }),
      getPurchase: async () => ({ purchase: current() }),
      startPurchase: (request: wallet.StartPurchaseRequest) => {
        started.push(request);
        if (request.packageId === now.id && request.expectedPrice !== now.priceMinor)
          return Promise.reject(
            new ConnectError("150 now", Code.FailedPrecondition, {
              "x-tokuly-error": "PRICE_CHANGED",
            }),
          );
        return new Promise((resolve) => {
          answerStart = () => resolve({ purchase: current(), balance: undefined });
        });
      },
      confirmPurchase: async (request: wallet.ConfirmPurchaseRequest) => {
        confirmed.push(request);
        if (request.providerProof) paid = true;
        return {
          purchase: purchase(
            paid ? wallet.PurchaseStatus.COMPLETED : wallet.PurchaseStatus.PENDING,
          ),
        };
      },
      cancelPurchase: async (request: { purchaseId: string }) => {
        cancelled.push(request.purchaseId);
        if (switchOnCancel) switched = true;
        return { purchase: purchase(wallet.PurchaseStatus.CANCELLED) };
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return {
    started,
    confirmed,
    cancelled,
    answerStart: () => answerStart(),
    reprice: (pkg: wallet.CoinPackage) => {
      now = pkg;
    },
    switchAccount: () => {
      switched = true;
    },
  };
}

async function show(children: ReactNode) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("the coin shop", () => {
  afterEach(() => jest.clearAllMocks());

  it("lays out the packages with their bonus, badge and price, and the month's limit", async () => {
    server();
    await show(<BuyScreen />);
    expect(await screen.findByTestId("wallet-package-p100")).toBeTruthy();
    expect(screen.getByText("おトク")).toBeTruthy();
    expect(screen.getByText("+100 ボーナス")).toBeTruthy();
    expect(screen.getByText("￥120")).toBeTruthy();
    expect(screen.getByText("今月はあと ￥1,000 まで使えるよ")).toBeTruthy();
    expect(screen.getByTestId("wallet-development-note")).toBeTruthy();
  });

  it("says the shop is closed when the server has no provider", async () => {
    server({ providers: [] });
    await show(<BuyScreen />);
    expect(await screen.findByText("ただいまコインを購入できないよ")).toBeTruthy();
  });

  it("keeps a package past the month's limit from being bought", async () => {
    server();
    await show(<BuyScreen />);
    await screen.findByTestId("wallet-package-p100");
    await waitFor(() => expect(screen.getByText("上限オーバー")).toBeTruthy());
    expect(screen.getByTestId("wallet-package-p1200").props.accessibilityState?.disabled).toBe(
      true,
    );
  });

  it("buys with the development provider: one request with the attempt's key, then the coins", async () => {
    const api = server();
    await show(<BuyScreen />);
    await fireEvent.press(await screen.findByTestId("wallet-package-p100"));
    await fireEvent.press(await screen.findByTestId("wallet-purchase-confirm"));
    await fireEvent.press(screen.getByTestId("wallet-purchase-confirm"));
    await waitFor(() => expect(api.started).toHaveLength(1));
    expect(api.started[0]).toMatchObject({
      packageId: "p100",
      provider: "development",
      expectedPrice: 120n,
      expectedCurrency: "JPY",
      expectedCoins: 100n,
      idempotencyKey: expect.stringMatching(/^uuid-/),
    });
    api.answerStart();
    expect(await screen.findByText("コインが届いたよ！")).toBeTruthy();
    expect(screen.getByTestId("wallet-purchase-total").props.children).toBe("🪙 +1,300");
  });

  it("shows a price that changed in the open confirmation, and buys once it is agreed to", async () => {
    const api = server();
    await show(<BuyScreen />);
    await fireEvent.press(await screen.findByTestId("wallet-package-p100"));
    await screen.findByTestId("wallet-purchase-confirm");
    api.reprice(
      create(wallet.CoinPackageSchema, {
        id: "p100",
        coins: 100n,
        bonusCoins: 5n,
        priceMinor: 150n,
        currency: "JPY",
      }),
    );
    await fireEvent.press(screen.getByTestId("wallet-purchase-confirm"));
    await waitFor(() =>
      expect(screen.getByTestId("wallet-purchase-repriced")).toHaveTextContent(/価格が変わったよ/),
    );
    const sheet = within(screen.getByTestId("wallet-purchase-sheet"));
    expect(sheet.getByText(/￥150/)).toBeTruthy();
    expect(sheet.getByText("🪙 105")).toBeTruthy();
    expect(said).not.toHaveBeenCalled();
    expect(api.started).toHaveLength(1);

    await fireEvent.press(screen.getByTestId("wallet-purchase-confirm"));
    await waitFor(() => expect(api.started).toHaveLength(2));
    expect(api.started[1]).toMatchObject({ expectedPrice: 150n, expectedCoins: 105n });
    expect(api.started[1]?.idempotencyKey).not.toBe(api.started[0]?.idempotencyKey);
    api.answerStart();
    expect(await screen.findByText("コインが届いたよ！")).toBeTruthy();
  });

  it("opens a hosted checkout in the browser and asks the provider when the person is back", async () => {
    const api = server({ providers: ["stripe"], settle: "pending" });
    await show(<BuyScreen />);
    await fireEvent.press(await screen.findByTestId("wallet-package-p100"));
    await fireEvent.press(await screen.findByTestId("wallet-purchase-confirm"));
    await waitFor(() => expect(api.started).toHaveLength(1));
    api.answerStart();
    await fireEvent.press(await screen.findByTestId("wallet-purchase-open"));
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith("https://pay.example/c/1");
    await waitFor(() => expect(api.confirmed).toHaveLength(1));
    expect(api.confirmed[0]).toMatchObject({ purchaseId: "buy1", providerProof: "" });
  });

  it("drops a purchase answered after an account switch", async () => {
    const api = server();
    await show(<BuyScreen />);
    await fireEvent.press(await screen.findByTestId("wallet-package-p100"));
    await fireEvent.press(await screen.findByTestId("wallet-purchase-confirm"));
    await waitFor(() => expect(api.started).toHaveLength(1));
    api.switchAccount();
    api.answerStart();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.queryByText("コインが届いたよ！")).toBeNull();
    expect(said).not.toHaveBeenCalled();
  });
});

describe("one purchase", () => {
  afterEach(() => jest.clearAllMocks());

  it("asks the provider once as it opens, with the proof it came back with, and shows the receipt", async () => {
    const api = server({ settle: "pending" });
    await show(<PurchaseScreen purchaseId="buy1" proof="cs_123" />);
    await waitFor(() => expect(api.confirmed).toHaveLength(1));
    expect(api.confirmed[0]).toMatchObject({ purchaseId: "buy1", providerProof: "cs_123" });
    expect(await screen.findByText("コインが届いたよ！")).toBeTruthy();
    expect(screen.getByTestId("wallet-purchase-receipt")).toBeTruthy();
    expect(api.confirmed).toHaveLength(1);
  });

  it("tells the person when the money has not arrived yet, and can give up", async () => {
    const api = server({ providers: ["stripe"], settle: "pending" });
    await show(<PurchaseScreen purchaseId="buy1" />);
    await waitFor(() => expect(api.confirmed).toHaveLength(1));
    await fireEvent.press(await screen.findByTestId("wallet-purchase-check"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("まだお支払いが確認できていないよ"));
    await fireEvent.press(screen.getByTestId("wallet-purchase-cancel"));
    await waitFor(() => expect(api.cancelled).toEqual(["buy1"]));
    expect(await screen.findByText("この購入はキャンセルされたよ")).toBeTruthy();
  });

  it("shows nothing of a cancel answered after an account switch", async () => {
    const api = server({ providers: ["stripe"], settle: "pending", switchOnCancel: true });
    await show(<PurchaseScreen purchaseId="buy1" />);
    await fireEvent.press(await screen.findByTestId("wallet-purchase-cancel"));
    await act(async () => {});
    expect(api.cancelled).toEqual(["buy1"]);
    expect(screen.queryByText("この購入はキャンセルされたよ")).toBeNull();
  });
});

describe("purchase links", () => {
  const screenFor = (path: string) => {
    for (const target of links) {
      const match = path.match(target.path);
      if (match) return target.screen(match, path);
    }
    return null;
  };

  it("opens the shop and one purchase", () => {
    expect(screenFor("/wallet/buy")).toBe("/wallet/buy");
    expect(screenFor("/wallet/purchases/abc")).toBe("/wallet/purchases/abc");
  });
});
