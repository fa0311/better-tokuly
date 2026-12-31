import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity, quest } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api, profileClient } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PersonScreen } from "../person-screen";
import { ShowcaseScreen } from "../showcase-screen";
import { XpScreen } from "../xp-screen";

jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: jest.fn(),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({
    sessionId: "s1",
    userId: "u1",
    api: jest.requireMock("#/lib/api").api(),
  }),
  isActive: () => true,
}));
jest.mock("#/features/session/store", () => ({
  useMe: () => ({ timeZone: "Asia/Tokyo", user: { id: "u1", handle: "me" } }),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Stack: jest.requireActual("#/testing/header").Stack,
}));

const badge = (key: string, title?: string) =>
  create(quest.BadgeSchema, {
    key,
    name: { ja: `バッジ${key}`, en: key },
    emoji: "💬",
    title: title ? { ja: title, en: title } : undefined,
    owned: true,
    earnedAt: { seconds: 1_790_000_000n, nanos: 0 },
  });
const badges = ["a", "b", "c", "d", "e", "f"].map((key) => badge(key, key === "a" ? "王さま" : ""));

function server({
  shown = ["b"],
  fails = false,
  refuse = false,
  relationship = identity.Relationship.FRIENDS,
  hidden = false,
} = {}) {
  const sent: { showcase: string[][]; title: string[]; reads: number; slow?: Promise<void> } = {
    showcase: [],
    title: [],
    reads: 0,
  };
  let showcase = shown;
  const answer = () => showcase.flatMap((key) => badges.filter((item) => item.key === key));
  const service = {
    listUserBadges: async () => {
      if (fails) throw new Error("the connection dropped");
      const read = create(quest.ListUserBadgesResponseSchema, { badges, showcase: answer() });
      sent.reads++;
      await sent.slow;
      return read;
    },
    setShowcase: async ({ badgeKeys }: { badgeKeys: string[] }) => {
      sent.showcase.push(badgeKeys);
      if (refuse) throw new Error("no");
      showcase = badgeKeys;
      return {};
    },
    setTitle: async ({ badgeKey }: { badgeKey: string }) => {
      sent.title.push(badgeKey);
      return {};
    },
    getProgress: async () => ({
      progress: create(quest.ProgressSchema, {
        level: { level: 2 },
        sources: [{ source: { key: "chat", emoji: "💬", name: { ja: "チャット" } }, xpToday: 15 }],
      }),
    }),
    listEarningRules: async () => {
      if (fails) throw new Error("the connection dropped");
      return create(quest.ListEarningRulesResponseSchema, {
        sources: [{ key: "chat", emoji: "💬", name: { ja: "チャット" }, dailyCap: 50 }],
        rules: [
          { key: "send", source: "chat", text: { ja: "メッセージを送る" }, xp: 5, live: true },
          { key: "call", source: "chat", text: { ja: "通話する" }, xp: 9, live: false },
        ],
        curve: { firstLevelXp: 100, stepXp: 20, thresholds: [100n, 220n] },
      });
    },
    listXpHistory: async ({ page }: { page: { cursor: string } }) =>
      create(quest.ListXpHistoryResponseSchema, {
        days: [
          {
            date: page.cursor ? "2025-01-01" : "2025-01-02",
            xp: page.cursor ? 7 : 30,
            sources: [{ source: "chat", xp: 7 }],
          },
        ],
        page: { hasMore: !page.cursor, nextCursor: page.cursor ? "" : "next" },
      }),
    getProfile: async () =>
      create(quest.GetProfileResponseSchema, {
        profile: {
          hidden,
          level: 7,
          badgeCount: 6,
          showcase: hidden ? [] : answer(),
        },
      }),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  jest.mocked(profileClient).mockReturnValue({
    getProfile: async () => ({
      profile: create(identity.ProfileSchema, {
        user: { id: "u2", handle: "hana", displayName: "はな" },
        relationship,
      }),
    }),
  } as never);
  return sent;
}

const show = (children: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {children}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

afterEach(() => jest.clearAllMocks());

describe("the showcase", () => {
  it("adds one badge after another without losing the first", async () => {
    const sent = server();
    await show(<ShowcaseScreen />);
    await fireEvent.press(await screen.findByTestId("showcase-badge-a"));
    await fireEvent.press(await screen.findByTestId("showcase-badge-c"));
    await waitFor(() =>
      expect(sent.showcase).toEqual([
        ["b", "a"],
        ["b", "a", "c"],
      ]),
    );
    await fireEvent.press(await screen.findByTestId("showcase-remove-b"));
    await waitFor(() => expect(sent.showcase.at(-1)).toEqual(["a", "c"]));
  });

  it("keeps a badge chosen while the list is read again after the one before", async () => {
    const sent = server();
    await show(<ShowcaseScreen />);
    const first = await screen.findByTestId("showcase-badge-a");
    let arrive = () => {};
    sent.slow = new Promise((resolve) => {
      arrive = resolve;
    });
    await fireEvent.press(first);
    // The read that began after the first choice was saved has not answered yet.
    await waitFor(() => expect(sent.reads).toBe(2));
    await fireEvent.press(screen.getByTestId("showcase-badge-c"));
    await act(async () => arrive());
    await fireEvent.press(await screen.findByTestId("showcase-remove-b"));
    await waitFor(() => expect(sent.showcase.at(-1)).toEqual(["a", "c"]));
  });

  it("counts two taps that come before the screen is drawn again", async () => {
    const sent = server();
    await show(<ShowcaseScreen />);
    const [first, second] = [
      await screen.findByTestId("showcase-badge-a"),
      screen.getByTestId("showcase-badge-c"),
    ];
    await act(async () => {
      void fireEvent.press(first);
      void fireEvent.press(second);
    });
    await waitFor(() => expect(sent.showcase.at(-1)).toEqual(["b", "a", "c"]));
  });

  it("takes no sixth badge", async () => {
    const sent = server({ shown: ["a", "b", "c", "d", "e"] });
    await show(<ShowcaseScreen />);
    const sixth = await screen.findByTestId("showcase-badge-f");
    expect(sixth.props.accessibilityState).toMatchObject({ disabled: true });
    await fireEvent.press(sixth);
    expect(sent.showcase).toEqual([]);
  });

  it("goes back to what the server has when a change is refused", async () => {
    const sent = server({ refuse: true });
    await show(<ShowcaseScreen />);
    await fireEvent.press(await screen.findByTestId("showcase-badge-a"));
    await waitFor(() => expect(sent.showcase).toHaveLength(1));
    await waitFor(() => expect(screen.queryByTestId("showcase-remove-a")).toBeNull());
    expect(screen.getByTestId("showcase-remove-b")).toBeTruthy();
  });

  it("wears a title once", async () => {
    const sent = server();
    await show(<ShowcaseScreen />);
    await fireEvent.press(await screen.findByTestId("showcase-title-none"));
    await fireEvent.press(screen.getByTestId("showcase-title-a"));
    await waitFor(() => expect(sent.title).toEqual(["a"]));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
  });

  it("offers another try when the badges cannot be read", async () => {
    server({ fails: true });
    await show(<ShowcaseScreen />);
    expect(await screen.findByTestId("quest-showcase-failed")).toBeTruthy();
    expect(screen.queryByTestId("showcase-title-none")).toBeNull();
  });
});

describe("the XP guide", () => {
  it("lists the rules under the day's cap, then the days", async () => {
    server();
    await show(<XpScreen tab="rules" />);
    expect(await screen.findByText("メッセージを送る")).toBeTruthy();
    expect(await screen.findByText(/15.*50/)).toBeTruthy();
    expect(screen.getByTestId("quest-xp-levels")).toBeTruthy();
  });

  it("reads further days on request", async () => {
    server();
    await show(<XpScreen tab="history" />);
    expect(await screen.findByText(/\+30/)).toBeTruthy();
    expect(screen.queryByText(/\+7/)).toBeNull();
    await fireEvent.press(await screen.findByTestId("quest-xp-more"));
    expect(await screen.findByText(/\+7/)).toBeTruthy();
  });

  it("offers another try when the rules cannot be read", async () => {
    server({ fails: true });
    await show(<XpScreen tab="rules" />);
    expect(await screen.findByTestId("quest-xp-rules-failed")).toBeTruthy();
  });
});

describe("a person's quest page", () => {
  it("shows a friend's showcase and their other badges", async () => {
    server();
    await show(<PersonScreen handle="hana" />);
    await fireEvent.press(await screen.findByTestId("quest-person-badge-b"));
    expect(router.push).toHaveBeenCalledWith("/quest/badges/b");
    expect(await screen.findByTestId("quest-person-badge-a")).toBeTruthy();
    expect(screen.queryByTestId("quest-person-edit")).toBeNull();
  });

  it("shows a stranger the showcase alone", async () => {
    server({ relationship: identity.Relationship.NONE });
    await show(<PersonScreen handle="hana" />);
    expect(await screen.findByTestId("quest-person-badge-b")).toBeTruthy();
    expect(screen.queryByTestId("quest-person-badge-a")).toBeNull();
  });

  it("shows no level and no badges of someone who hides them", async () => {
    server({ hidden: true, relationship: identity.Relationship.NONE });
    await show(<PersonScreen handle="hana" />);
    expect(await screen.findByText(/はな.*非公開/)).toBeTruthy();
    expect(screen.queryByTestId("quest-person-badge-b")).toBeNull();
  });
});
