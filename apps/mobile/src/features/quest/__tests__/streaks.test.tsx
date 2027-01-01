import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, fromDate, quest } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { StreaksScreen } from "../streaks-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  Stack: jest.requireActual("#/testing/header").Stack,
}));
// The one account signed in all along.
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({
    sessionId: "s1",
    userId: "me",
    api: jest.requireMock("#/lib/api").api(),
  }),
  isActive: () => true,
}));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ timeZone: "Asia/Tokyo" }) }));
const mockOpenDirect = jest.fn(async () => ({ conversation: { id: "c1" } }));
jest.mock("#/features/chat/data", () => ({
  conversationClient: () => ({ openDirect: mockOpenDirect }),
}));

const running = create(quest.StreakSchema, {
  friend: { id: "u1", handle: "aoi", displayName: "あおい" },
  reach: { messages: true, calls: true },
  days: 5,
  bestDays: 12,
  state: quest.StreakState.ACTIVE,
  waitingOn: quest.StreakTurn.MINE,
  // Ends with today: nobody has sent anything yet today.
  expiresAt: fromDate(new Date(Date.now() + 60_000)),
  nextMilestone: 7,
});
const lost = create(quest.StreakSchema, {
  friend: { id: "u2", handle: "sora", displayName: "そら" },
  state: quest.StreakState.LOST,
  lostDays: 30,
  lostAt: fromDate(new Date(Date.now() - 3_600_000)),
  restorableUntil: fromDate(new Date(Date.now() + 20 * 3_600_000)),
});

/** One account's streaks and wallet with `coins`; every write is listed. */
function streaksOf(streaks: quest.Streak[], coins = 500n) {
  const written: { name: string; request: unknown }[] = [];
  const client = {
    service: () => ({
      listStreaks: async () => ({ streaks, restore: { costCoins: 100, available: true } }),
      restoreStreak: async (request: unknown) => {
        written.push({ name: "restore", request });
        return { streak: { days: 30 } };
      },
      getBalance: async () => ({ balance: { coins, version: 1n } }),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  return written;
}

function show(children: ReactNode) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("streaks", () => {
  it("shows a running streak, the way to its milestone, and the chat to keep it going", async () => {
    streaksOf([running]);
    await show(<StreaksScreen />);
    expect(await screen.findByLabelText("あおいと5日連続")).toHaveTextContent(/🔥5/);
    expect(screen.getByText("あおい")).toBeTruthy();
    expect(screen.getByText("あと2日で7日！")).toBeTruthy();
    await fireEvent.press(screen.getByText("送ってつなぐ"));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/chat/c1"));
    expect(mockOpenDirect).toHaveBeenCalledWith({ userId: "u1" });
  });

  it("offers no chat with a friend who takes no messages, and says nothing of it", async () => {
    streaksOf([{ ...running, reach: undefined }]);
    await show(<StreaksScreen />);
    expect(await screen.findByLabelText("あおいと5日連続")).toHaveTextContent(/🔥5/);
    expect(screen.queryByText("送ってつなぐ")).toBeNull();
  });

  it("brings a lost streak back for coins once confirmed", async () => {
    const written = streaksOf([lost]);
    await show(<StreaksScreen />);
    await fireEvent.press(await screen.findByTestId("streak-restore-sora"));
    await fireEvent.press(await screen.findByTestId("streak-restore-confirm"));
    await waitFor(() =>
      expect(written).toEqual([{ name: "restore", request: { userId: "u2", expectedPrice: 100 } }]),
    );
  });

  it("shows a price that changed in the open confirmation, and restores once it is agreed to", async () => {
    streaksOf([lost]);
    const others = (jest.mocked(api)().service as () => Record<string, unknown>)();
    let price = 100;
    const asked: number[] = [];
    const service = () => ({
      ...others,
      listStreaks: async () => ({
        streaks: [lost],
        restore: { costCoins: price, available: true },
      }),
      restoreStreak: async ({ expectedPrice }: { expectedPrice: number }) => {
        asked.push(expectedPrice);
        if (expectedPrice !== price)
          throw new ConnectError("150 now", Code.FailedPrecondition, {
            "x-tokuly-error": "PRICE_CHANGED",
          });
        return { streak: { days: 30 } };
      },
    });
    jest.mocked(api).mockReturnValue({ service } as never);
    await show(<StreaksScreen />);
    await fireEvent.press(await screen.findByTestId("streak-restore-sora"));
    await screen.findByText("🪙500");
    price = 150;
    await fireEvent.press(screen.getByTestId("streak-restore-confirm"));
    expect(await screen.findByText("価格が変わったよ。もう一度たしかめてね")).toBeTruthy();
    expect(await screen.findByText("🪙150")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("streak-restore-confirm"));
    await waitFor(() => expect(asked).toEqual([100, 150]));
    await waitFor(() => expect(screen.queryByTestId("streak-restore-confirm")).toBeNull());
  });

  it("does not open a confirmation again that was closed before the new price arrived", async () => {
    streaksOf([lost]);
    const others = (jest.mocked(api)().service as () => Record<string, unknown>)();
    let refuse = () => {};
    let reads = 0;
    const service = () => ({
      ...others,
      listStreaks: async () => {
        reads += 1;
        return {
          streaks: [lost],
          restore: { costCoins: reads === 1 ? 100 : 150, available: true },
        };
      },
      restoreStreak: () =>
        new Promise((_, reject) => {
          refuse = () =>
            reject(
              new ConnectError("150 now", Code.FailedPrecondition, {
                "x-tokuly-error": "PRICE_CHANGED",
              }),
            );
        }),
    });
    jest.mocked(api).mockReturnValue({ service } as never);
    await show(<StreaksScreen />);
    await fireEvent.press(await screen.findByTestId("streak-restore-sora"));
    await screen.findByText("🪙500");
    await fireEvent.press(screen.getByTestId("streak-restore-confirm"));
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    await waitFor(() => expect(screen.queryByTestId("streak-restore-confirm")).toBeNull());
    await act(async () => refuse());
    await waitFor(() => expect(reads).toBe(2));
    await act(async () => {});
    expect(screen.queryByTestId("streak-restore-confirm")).toBeNull();
  });

  it("does not spend coins that are not there", async () => {
    const written = streaksOf([lost], 10n);
    await show(<StreaksScreen />);
    await fireEvent.press(await screen.findByTestId("streak-restore-sora"));
    await fireEvent.press(await screen.findByTestId("streak-restore-wallet"));
    expect(router.push).toHaveBeenCalledWith("/wallet");
    expect(screen.queryByTestId("streak-restore-confirm")).toBeNull();
    expect(written).toEqual([]);
  });
});
