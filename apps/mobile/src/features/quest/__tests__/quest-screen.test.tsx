import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, quest, wallet } from "@tokuly/api";
import { rememberBalance } from "@tokuly/core/wallet";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { clearReveals, useReveals } from "../celebrate";
import { QuestScreen } from "../quest-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Stack: jest.requireActual("#/testing/header").Stack,
}));

const M = quest.MissionState;
const later = { seconds: BigInt(Math.floor(Date.now() / 1000) + 3600), nanos: 0 };

/**
 * The quest and wallet domains as the server answers them: one mission done
 * and waiting, the claims it was sent (answered when `answer()` is called),
 * and a balance that the claim raises on the server.
 */
function server(start: quest.MissionState = M.COMPLETED) {
  let state = start;
  let coins = 100n;
  let switched = false;
  const claims: string[] = [];
  const rerolls: string[] = [];
  let answer = () => {};
  let lose = () => {};
  const mission = () =>
    create(quest.MissionSchema, {
      id: "m1",
      key: "stamps_5",
      title: { ja: "スタンプを5こ送る", en: "Send 5 stamps" },
      progress: 5n,
      target: 5n,
      state,
      rerollable: state === M.ACTIVE,
      reward: { coins: 10, xp: 20 },
      endsAt: later,
    });
  const client = {
    service: () => ({
      getProgress: async () => ({
        progress: create(quest.ProgressSchema, {
          level: { level: 3, totalXp: 120n, xpIntoLevel: 20n, xpForNextLevel: 100n },
          xpToday: 20,
          badgeCount: 2,
        }),
      }),
      listMissions: async () =>
        create(quest.ListMissionsResponseSchema, {
          daily: [mission()],
          rerollsLeft: 1,
          dailyBonus: { claimed: 0, required: 3, reward: { coins: 30 } },
        }),
      getBalance: async () => ({ balance: { coins } }),
      rerollMission: ({ missionId }: { missionId: string }) => {
        rerolls.push(missionId);
        return new Promise(() => {});
      },
      claimMission: ({ missionId }: { missionId: string }) => {
        claims.push(missionId);
        return new Promise((resolve, reject) => {
          lose = () => {
            state = M.CLAIMED;
            coins += 10n;
            reject(new Error("the connection dropped before the answer arrived"));
          };
          answer = () => {
            state = M.CLAIMED;
            coins += 10n;
            resolve(
              create(quest.ClaimMissionResponseSchema, {
                mission: mission(),
                reward: { coins: 10, xp: 20 },
                granted: true,
              }),
            );
          };
        });
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return {
    claims,
    rerolls,
    answer: () => answer(),
    /** The server grants the claim, but its answer never reaches the phone. */
    loseAnswer: () => lose(),
    switchAccount: () => {
      switched = true;
    },
  };
}

async function show(children: ReactNode, queryClient = testQueryClient()) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("the quest screen", () => {
  afterEach(() => {
    jest.clearAllMocks();
    clearReveals();
  });

  it("shows the level, the coins and today's missions", async () => {
    server();
    await show(<QuestScreen />);
    expect((await screen.findByTestId("quest-level")).props.children).toBe(3);
    expect(await screen.findByText("スタンプを5こ送る")).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId("balance-pill")).toHaveTextContent("🪙 100"));
    expect(screen.getByText("受け取り 0 / 3")).toBeTruthy();
  });

  it("shows no mission before the level over it has its size", async () => {
    server();
    const { service } = api();
    let answer = () => {};
    const asked = new Promise<void>((resolve) => {
      answer = resolve;
    });
    jest.mocked(api).mockReturnValue({
      service: (of: never) => {
        const all = service(of) as unknown as { getProgress(): Promise<unknown> };
        return { ...all, getProgress: () => asked.then(all.getProgress) };
      },
    } as never);
    await show(<QuestScreen />);
    // It was read, and is not under a finger yet.
    await waitFor(() =>
      expect(screen.getByText("スタンプを5こ送る", { includeHiddenElements: true })).toBeTruthy(),
    );
    expect(screen.queryByText("スタンプを5こ送る")).toBeNull();
    await act(async () => answer());
    expect(await screen.findByText("スタンプを5こ送る")).toBeOnTheScreen();
  });

  it("shows the wallet's balance: coins that arrive elsewhere in the app arrive here", async () => {
    server();
    const queryClient = testQueryClient();
    await show(<QuestScreen />, queryClient);
    await waitFor(() => expect(screen.getByTestId("balance-pill")).toHaveTextContent("🪙 100"));
    // A login bonus claimed in the wallet, or a push of the wallet's.
    rememberBalance(queryClient, create(wallet.BalanceSchema, { coins: 115n, revision: 2n }));
    await waitFor(() => expect(screen.getByTestId("balance-pill")).toHaveTextContent("🪙 115"));
  });

  it("sends a claim once however often it is tapped, and then shows the server's balance", async () => {
    const api = server();
    await show(<QuestScreen />);
    const claim = await screen.findByTestId("mission-claim-stamps_5");
    await fireEvent.press(claim);
    await fireEvent.press(claim);
    await fireEvent.press(claim);
    expect(api.claims).toEqual(["m1"]);
    api.answer();
    await waitFor(() => expect(screen.getByText("受け取りずみ")).toBeTruthy());
    await waitFor(() => expect(screen.getByTestId("balance-pill")).toHaveTextContent("🪙 110"));
    expect(api.claims).toEqual(["m1"]);
    // A card says it (the background draws it), not a toast as well.
    expect(useReveals.getState().queue).toMatchObject([
      { reveal: { kind: "claim", mission: { id: "m1" }, reward: { coins: 10, xp: 20 } } },
    ]);
    expect(said).not.toHaveBeenCalled();
  });

  it("reads the balance and the mission again when a claim's answer is lost", async () => {
    const api = server();
    await show(<QuestScreen />);
    await waitFor(() => expect(screen.getByTestId("balance-pill")).toHaveTextContent("🪙 100"));
    await fireEvent.press(await screen.findByTestId("mission-claim-stamps_5"));
    api.loseAnswer();
    await waitFor(() => expect(screen.getByText("受け取りずみ")).toBeTruthy());
    await waitFor(() => expect(screen.getByTestId("balance-pill")).toHaveTextContent("🪙 110"));
    expect(api.claims).toEqual(["m1"]);
  });

  it("sends one reroll however often it is asked for and confirmed", async () => {
    const api = server(M.ACTIVE);
    await show(<QuestScreen />);
    const reroll = await screen.findByTestId("mission-reroll-stamps_5");
    await fireEvent.press(reroll);
    await fireEvent.press(reroll);
    expect(pendingConfirms()).toHaveLength(2);
    await act(async () => {
      answerConfirm(true);
      answerConfirm(true);
    });
    await waitFor(() => expect(api.rerolls).toEqual(["m1"]));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(api.rerolls).toEqual(["m1"]);
  });

  it("drops a claim answered after an account switch", async () => {
    const api = server();
    await show(<QuestScreen />);
    await fireEvent.press(await screen.findByTestId("mission-claim-stamps_5"));
    api.switchAccount();
    api.answer();
    await waitFor(() => expect(api.claims).toEqual(["m1"]));
    expect(said).not.toHaveBeenCalled();
    expect(screen.queryByText("受け取りずみ")).toBeNull();
  });
});
