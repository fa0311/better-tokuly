import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { ask, Code, ConnectError, create } from "@tokuly/api";
import { askKeys } from "@tokuly/core/ask";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { leavesAfterSending } from "#/testing/session";
import { FlamesScreen } from "../flames-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  Stack: jest.requireActual("#/testing/header").Stack,
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "key-1" }));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ user: { id: "me" } }) }));

const smile = { emoji: "🌟", text: { ja: "いちばん笑顔がすてきなのは？", en: "Best smile?" } };
const flame = create(ask.FlameSchema, {
  id: "f1",
  question: smile,
  seen: false,
  nextHintPrice: 30n,
});
const hinted = create(ask.FlameSchema, {
  id: "f1",
  question: smile,
  seen: true,
  hints: [{ kind: 1, text: { ja: "同じクラスの人だよ", en: "Same class" } }],
  nextHintPrice: 60n,
});

/** One account's compliment, box and wallet services with `coins`; every write is listed. */
function flamesOf(coins: bigint) {
  const written: { name: string; request: unknown }[] = [];
  const write =
    (name: string, answer: unknown = {}) =>
    async (request: unknown) => {
      written.push({ name, request });
      return answer;
    };
  const client = {
    service: () => ({
      listFlames: async () => ({ flames: [flame] }),
      getFlameSummary: async () => ({
        summary: {
          total: 3,
          thisWeek: 1,
          unseen: 1,
          topQuestions: [{ question: smile, count: 2 }],
        },
      }),
      getTopFlames: async () => ({
        entries: [{ rank: 1, count: 3, user: { id: "me", displayName: "わたし" } }],
      }),
      markFlamesSeen: write("seen", { unseen: 0 }),
      buyHint: write("buy", { flame: hinted, coinsSpent: 30n }),
      blockSender: write("block"),
      getBalance: async () => ({ balance: { coins, version: 1n } }),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  signedIn();
  return written;
}

/** Signed in as one account; `switchAfter` makes another take over once a write was sent. */
function signedIn({ switchAfter = false } = {}) {
  jest
    .mocked(currentAccount)
    .mockImplementation(() => ({ sessionId: "s", userId: "me", api: jest.mocked(api)() }) as never);
  jest.mocked(isActive).mockImplementation(switchAfter ? leavesAfterSending() : () => true);
}

function show(children: ReactNode, queryClient = testQueryClient()) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("flames", () => {
  it("shows the flames, the summary and the ranking, and marks them seen", async () => {
    const written = flamesOf(100n);
    await show(<FlamesScreen />);
    // The total in the summary, and the viewer's count in the ranking.
    expect(await screen.findAllByText("🔥3")).toHaveLength(2);
    expect(screen.getAllByText("いちばん笑顔がすてきなのは？").length).toBeGreaterThan(0);
    expect(screen.getByText("NEW")).toBeTruthy();
    expect(screen.getByText("（あなた）")).toBeTruthy();
    await waitFor(() => expect(written).toEqual([{ name: "seen", request: { all: true } }]));
  });

  it("marks the flames seen only after the list was read, so its NEW marks stay", async () => {
    const written = flamesOf(100n);
    const service = jest.mocked(api)().service as () => Record<string, unknown>;
    const services = service();
    let listed: () => void = () => {};
    jest.mocked(api).mockReturnValue({
      service: () => ({
        ...services,
        listFlames: () =>
          new Promise((resolve) => {
            // The server answers as it stands: seen once marked.
            listed = () => resolve({ flames: [{ ...flame, seen: written.length > 0 }] });
          }),
      }),
    } as never);
    await show(<FlamesScreen />);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(written).toEqual([]);
    listed();
    expect(await screen.findByText("NEW")).toBeTruthy();
    await waitFor(() => expect(written).toEqual([{ name: "seen", request: { all: true } }]));
  });

  it("buys a hint once confirmed, with the balance before and after", async () => {
    const written = flamesOf(100n);
    await show(<FlamesScreen />);
    await fireEvent.press(await screen.findByTestId("flame-buy-hint"));
    expect(await screen.findByText("🪙70")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("hint-confirm"));
    await waitFor(() =>
      expect(written.at(-1)).toEqual({
        name: "buy",
        request: { flameId: "f1", position: 1, expectedPrice: 30n, idempotencyKey: "key-1" },
      }),
    );
    expect(await screen.findByText("同じクラスの人だよ")).toBeTruthy();
  });

  it("asks for the hint it showed when it is tapped again, not for the next one", async () => {
    const written = flamesOf(100n);
    const { listFlames, buyHint, ...others } = (
      jest.mocked(api)().service as () => Record<string, (request?: unknown) => Promise<unknown>>
    )();
    // The first tap's answer is lost, and by the second the list has the hint.
    let taps = 0;
    const service = () => ({
      ...others,
      listFlames: async () => (taps > 0 ? { flames: [hinted] } : listFlames?.()),
      buyHint: async (request: unknown) => {
        const answer = await buyHint?.(request);
        taps += 1;
        if (taps === 1) throw new Error("lost");
        return answer;
      },
    });
    jest.mocked(api).mockReturnValue({ service } as never);
    const queryClient = testQueryClient();
    await show(<FlamesScreen />, queryClient);
    await fireEvent.press(await screen.findByTestId("flame-buy-hint"));
    await screen.findByText("🪙70");
    await fireEvent.press(screen.getByTestId("hint-confirm"));
    await waitFor(() => expect(taps).toBe(1));
    await act(() => queryClient.refetchQueries({ queryKey: askKeys.flames }));
    expect(await screen.findByText("同じクラスの人だよ")).toBeTruthy();
    expect(screen.getByTestId("hint-price")).toHaveTextContent(/🪙30/);
    await fireEvent.press(screen.getByTestId("hint-confirm"));
    await waitFor(() => expect(taps).toBe(2));
    expect(written.filter((entry) => entry.name === "buy")).toEqual(
      Array(2).fill({
        name: "buy",
        request: { flameId: "f1", position: 1, expectedPrice: 30n, idempotencyKey: "key-1" },
      }),
    );
  });

  it("shows a price that changed in the open confirmation, and buys once it is agreed to", async () => {
    const written = flamesOf(100n);
    const { buyHint, ...others } = (
      jest.mocked(api)().service as () => Record<string, (request?: unknown) => Promise<unknown>>
    )();
    let price = 30n;
    const service = () => ({
      ...others,
      listFlames: async () => ({ flames: [{ ...flame, nextHintPrice: price }] }),
      buyHint: async (request: { expectedPrice: bigint }) => {
        const answer = await buyHint?.(request);
        if (request.expectedPrice !== price)
          throw new ConnectError("45 now", Code.FailedPrecondition, {
            "x-tokuly-error": "PRICE_CHANGED",
          });
        return answer;
      },
    });
    jest.mocked(api).mockReturnValue({ service } as never);
    await show(<FlamesScreen />);
    await fireEvent.press(await screen.findByTestId("flame-buy-hint"));
    await screen.findByText("🪙70");
    price = 45n;
    await fireEvent.press(screen.getByTestId("hint-confirm"));
    expect(await screen.findByText("価格が変わったよ。もう一度たしかめてね")).toBeTruthy();
    expect(screen.getByTestId("hint-price")).toHaveTextContent(/🪙45/);
    expect(screen.getByTestId("hint-after")).toHaveTextContent(/🪙55/);
    expect(screen.queryByText("同じクラスの人だよ")).toBeNull();
    await fireEvent.press(screen.getByTestId("hint-confirm"));
    expect(await screen.findByText("同じクラスの人だよ")).toBeTruthy();
    const asked = written.filter((entry) => entry.name === "buy");
    expect(asked.map((entry) => (entry.request as ask.BuyHintRequest).expectedPrice)).toEqual([
      30n,
      45n,
    ]);
  });

  it("sends someone short of coins to the wallet instead", async () => {
    const written = flamesOf(10n);
    await show(<FlamesScreen />);
    await fireEvent.press(await screen.findByTestId("flame-buy-hint"));
    expect(await screen.findByText("コインが20たりないよ")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("hint-to-wallet"));
    expect(router.push).toHaveBeenCalledWith("/wallet");
    expect(written.some((entry) => entry.name === "buy")).toBe(false);
  });

  it("keeps a hint bought for an account that is no longer in use out of the list", async () => {
    const written = flamesOf(100n);
    await show(<FlamesScreen />);
    await fireEvent.press(await screen.findByTestId("flame-buy-hint"));
    await screen.findByText("🪙70");
    signedIn({ switchAfter: true });
    await fireEvent.press(screen.getByTestId("hint-confirm"));
    await waitFor(() => expect(written.at(-1)?.name).toBe("buy"));
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(screen.queryByText("同じクラスの人だよ")).toBeNull();
  });
});
