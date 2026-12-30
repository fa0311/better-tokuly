import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { create, quest } from "@tokuly/api";
import { isSaidHere } from "@tokuly/core/notifications/said-here";
import { useSyncExternalStore } from "react";
import * as Controller from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { openHref } from "#/features/navigation/tabs-under";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import QuestBackground from "../background";
import { clearReveals } from "../celebrate";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/navigation/tabs-under", () => ({ openHref: jest.fn() }));
const mockPath = jest.fn(() => "/chats");
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  usePathname: () => mockPath(),
}));
const mockFrames = new Set<(frame: { body: object }) => void>();
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: (listener: (frame: { body: object }) => void) => {
      mockFrames.add(listener);
      return () => mockFrames.delete(listener);
    },
    onWelcome: () => () => {},
    onStatus: () => () => {},
  }),
}));

const metrics = {
  frame: { x: 0, y: 0, width: 320, height: 640 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function start() {
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={testQueryClient()}>
        <QuestBackground />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return (event: quest.QuestEvent["event"]) =>
    act(async () => {
      const value = create(quest.QuestEventSchema, { event });
      for (const listener of mockFrames) listener({ body: { case: "quest", value } });
    });
}

const level = (reached: number) =>
  ({
    case: "levelUp",
    value: create(quest.LevelUpSchema, { level: reached, coins: 50 }),
  }) as const;

/** A value a mocked hook reads, changed from the test. */
function externalValue<T>(value: T) {
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) {
      value = next;
      for (const listener of listeners) listener();
    },
    watch(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

describe("what quest celebrates", () => {
  afterEach(() => act(async () => clearReveals()));

  it("shows a level reached on a card, which opens the quest page", async () => {
    const push = await start();
    await push(level(4));
    expect(screen.getByText("Lv.4 になった！")).toBeTruthy();
    expect(screen.getByText("🪙 +50")).toBeTruthy();
    expect(said).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("quest-reveal-open"));
    expect(openHref).toHaveBeenCalledWith("/quest");
    expect(screen.queryByTestId("quest-reveal")).toBeNull();
  });

  it("shows one card after the other, and how many wait", async () => {
    const push = await start();
    // Its card is all that is said of a badge: the inbox leaves it to the quest.
    expect(isSaidHere("quest.badge")).toBe(true);
    await push(level(4));
    await push({
      case: "badgeUnlocked",
      value: create(quest.BadgeSchema, { key: "first", emoji: "🏅", name: { ja: "はじめの一歩" } }),
    });
    expect(screen.getByText("ほかにも1こ！")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("quest-reveal-close"));
    expect(screen.getByText("はじめの一歩")).toBeTruthy();
  });

  it("steps back while the person writes, and comes again for its whole time", async () => {
    jest.useFakeTimers();
    const keyboard = externalValue({ isVisible: false, height: 0 });
    const mocked = jest
      .spyOn(Controller, "useKeyboardState")
      .mockImplementation(((select: (state: object) => unknown) =>
        select(useSyncExternalStore(keyboard.watch, keyboard.get))) as never);
    const card = () => screen.queryByTestId("quest-reveal");
    const pass = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

    const push = await start();
    await push(level(4));
    expect(card()).toBeTruthy();
    await pass(3_000);
    await act(async () => keyboard.set({ isVisible: true, height: 300 }));
    expect(card()).toBeNull();
    await pass(20_000);
    await act(async () => keyboard.set({ isVisible: false, height: 0 }));
    expect(card()).toBeTruthy();
    await pass(3_000);
    expect(card()).toBeTruthy();
    await pass(3_000);
    expect(card()).toBeNull();

    mocked.mockRestore();
    jest.useRealTimers();
  });

  it("says a finished mission in a toast", async () => {
    const push = await start();
    await push({
      case: "missionCompleted",
      value: create(quest.MissionSchema, { id: "m1", title: { ja: "スタンプを5こ送る" } }),
    });
    expect(said).toHaveBeenCalledTimes(1);
    expect(said.mock.calls[0]?.[0]).toContain("スタンプを5こ送る");
    expect(screen.queryByTestId("quest-reveal")).toBeNull();
  });
});
