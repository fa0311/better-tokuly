import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, emoji, engagement } from "@tokuly/api";
import { EMPTY_CATALOG } from "@tokuly/core/emoji";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { syncCatalog, useCatalogStore } from "#/features/emoji/catalog";
import { forgetEmojiUses } from "#/features/emoji/data";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ReactionChips, ReactionSheet } from "../reactions";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const SUBJECT = { type: common.SubjectType.NOTE, id: "n1" };
const EMOJI = engagement.ReactionKind.EMOJI;

const custom = (name: string, sensitive = false) =>
  create(emoji.CustomEmojiSchema, {
    id: `id-${name}`,
    name,
    sensitive,
    image: { url: `/media/${name}.webp` },
  });

interface Setup {
  deck?: string[];
  counts?: { emoji: string; count: bigint }[];
  mine?: string[];
  rules?: Partial<engagement.ReactionRules>;
  distinct?: number;
  reactorsRefused?: boolean;
  recent?: string[];
  /** The person switches accounts while the reaction is on its way, and the server refuses it. */
  switchOnReact?: boolean;
}

/** One server for engagement and emoji: what was sent is in `sent`. */
function server({
  deck = [],
  counts = [],
  mine = [],
  rules = {},
  distinct,
  reactorsRefused = false,
  recent = [],
  switchOnReact = false,
}: Setup = {}) {
  const sent: { method: string; request: unknown }[] = [];
  const summary = {
    likeCount: 0n,
    emojiCounts: counts,
    emojiTotal: counts.reduce((sum, entry) => sum + entry.count, 0n),
    distinctEmoji: distinct ?? counts.length,
    viewerReactions: mine.map((item) => ({ kind: EMOJI, emoji: item })),
    rules: {
      emoji: true,
      multiple: false,
      maxPerPerson: 1,
      maxDistinctEmoji: 50,
      customEmoji: true,
      sensitiveEmoji: false,
      ...rules,
    },
  };
  const service = {
    batchGetEngagement: async () => ({
      engagements: [
        {
          subject: { ...SUBJECT, id: "uuid-n1" },
          requestedId: SUBJECT.id,
          reactions: summary,
          commentCount: 0n,
          shareCount: 0n,
          bookmarkCount: 0n,
          bookmarked: false,
          interactionsEnabled: true,
        },
      ],
    }),
    setReaction: async (request: { reaction: { emoji: string } }) => {
      sent.push({ method: "setReaction", request });
      if (switchOnReact) {
        jest.mocked(isActive).mockReturnValue(false);
        throw new ConnectError("blocked", Code.PermissionDenied);
      }
      const given = request.reaction.emoji;
      const known = counts.some((entry) => entry.emoji === given);
      return {
        reactions: {
          ...summary,
          emojiCounts: known
            ? counts.map((entry) =>
                entry.emoji === given ? { ...entry, count: entry.count + 1n } : entry,
              )
            : [...counts, { emoji: given, count: 1n }],
          viewerReactions: [{ kind: EMOJI, emoji: given }],
        },
      };
    },
    removeReaction: async (request: { reaction: { emoji: string } }) => {
      sent.push({ method: "removeReaction", request });
      return {
        reactions: {
          ...summary,
          emojiCounts: counts.filter((entry) => entry.emoji !== request.reaction.emoji),
          distinctEmoji: counts.length - 1,
          viewerReactions: [],
        },
      };
    },
    listReactions: async () => {
      if (reactorsRefused)
        throw new ConnectError("owner only", Code.PermissionDenied, {
          "x-tokuly-error": "REACTION_LIST_PRIVATE",
        });
      return {
        reactors: [
          {
            user: { id: "u2", handle: "mika", displayName: "みか" },
            reaction: { kind: EMOJI, emoji: "🎉" },
          },
        ],
      };
    },
    getCatalog: async () => ({
      version: 1n,
      emojis: [custom("neko"), custom("ecchi", true)],
      categories: [],
    }),
    getDeck: async () => ({ items: deck.map((item) => ({ emoji: item })), isDefault: false }),
    listRecentEmoji: async () => ({ items: recent.map((item) => ({ emoji: item })) }),
    recordUse: async (request: unknown) => {
      sent.push({ method: "recordUse", request });
      return {};
    },
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client as never });
  jest.mocked(isActive).mockReturnValue(true);
  return { sent };
}

async function show(children: ReactNode) {
  await render(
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
}

beforeEach(() => {
  jest.clearAllMocks();
  useCatalogStore.setState({ catalog: EMPTY_CATALOG });
});

// A pick is reported as used a moment later: not after the test.
afterEach(forgetEmojiUses);

describe("ReactionSheet", () => {
  it("offers the deck first, without sensitive emoji the subject does not take", async () => {
    const { sent } = server({ deck: ["👍", ":neko:", ":ecchi:"] });
    await syncCatalog();
    const onClose = jest.fn();
    await show(<ReactionSheet subject={SUBJECT} visible onClose={onClose} />);
    expect(await screen.findByTestId("react-👍")).toBeOnTheScreen();
    expect(screen.getByTestId("react-:neko:")).toBeOnTheScreen();
    expect(screen.queryByTestId("react-:ecchi:")).not.toBeOnTheScreen();
    await act(() => fireEvent.press(screen.getByTestId("react-:neko:")));
    expect(onClose).toHaveBeenCalled();
    expect(sent).toEqual([
      {
        method: "setReaction",
        request: { subject: SUBJECT, reaction: { kind: EMOJI, emoji: ":neko:" } },
      },
    ]);
  });

  it("takes back the one the viewer gave", async () => {
    const { sent } = server({ deck: ["👍"], counts: [{ emoji: "👍", count: 2n }], mine: ["👍"] });
    await show(<ReactionSheet subject={SUBJECT} visible onClose={() => {}} />);
    await waitFor(() =>
      expect(screen.getByTestId("react-👍").props.accessibilityState.selected).toBe(true),
    );
    await act(() => fireEvent.press(screen.getByTestId("react-👍")));
    expect(sent).toEqual([
      {
        method: "removeReaction",
        request: { subject: SUBJECT, reaction: { kind: EMOJI, emoji: "👍" } },
      },
    ]);
  });

  it("opens the whole picker for any other emoji, custom ones only where the subject takes them", async () => {
    const { sent } = server({ deck: ["👍"], rules: { customEmoji: false } });
    await syncCatalog();
    await show(<ReactionSheet subject={SUBJECT} visible onClose={() => {}} />);
    await act(() => fireEvent.press(screen.getByTestId("react-more")));
    expect(await screen.findByTestId("emoji-picker")).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId("emoji-search"), "neko");
    expect(screen.queryByTestId("emoji-neko")).not.toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId("emoji-search"), "すし");
    await act(async () => fireEvent.press(await screen.findByTestId("emoji-🍣")));
    expect(sent).toEqual([
      {
        method: "setReaction",
        request: { subject: SUBJECT, reaction: { kind: EMOJI, emoji: "🍣" } },
      },
    ]);
  });

  it("lights the ones the viewer gave in the whole picker too; a pick there takes it back", async () => {
    const { sent } = server({ deck: ["👍"], counts: [{ emoji: "🍣", count: 1n }], mine: ["🍣"] });
    await show(<ReactionSheet subject={SUBJECT} visible onClose={() => {}} />);
    // What the viewer gave leads the row, lit.
    await waitFor(() =>
      expect(screen.getByTestId("react-🍣").props.accessibilityState.selected).toBe(true),
    );
    await act(() => fireEvent.press(screen.getByTestId("react-more")));
    await fireEvent.changeText(await screen.findByTestId("emoji-search"), "すし");
    const sushi = await screen.findByTestId("emoji-🍣");
    expect(sushi.props.accessibilityState.selected).toBe(true);
    await act(async () => fireEvent.press(sushi));
    expect(sent[0]).toEqual({
      method: "removeReaction",
      request: { subject: SUBJECT, reaction: { kind: EMOJI, emoji: "🍣" } },
    });
    // The pick counts as used, told a moment later.
    await waitFor(
      () => expect(sent).toContainEqual({ method: "recordUse", request: { emojis: ["🍣"] } }),
      { timeout: 4000 },
    );
  });

  it("offers what the viewer used last while their deck is empty", async () => {
    server({ deck: [], recent: ["🍮"] });
    await show(<ReactionSheet subject={SUBJECT} visible onClose={() => {}} />);
    expect(await screen.findByTestId("react-🍮")).toBeOnTheScreen();
  });

  it("offers only the emoji already there once the subject carries as many as it may", async () => {
    server({
      deck: ["👍", "🎉"],
      counts: [{ emoji: "🎉", count: 1n }],
      rules: { maxDistinctEmoji: 1 },
    });
    await show(<ReactionSheet subject={SUBJECT} visible onClose={() => {}} />);
    expect(await screen.findByTestId("react-🎉")).toBeOnTheScreen();
    expect(screen.queryByTestId("react-👍")).not.toBeOnTheScreen();
  });

  it("drops the answer of an account that switched away: no refusal shown to the next one", async () => {
    const { sent } = server({ deck: ["👍"], switchOnReact: true });
    await show(<ReactionSheet subject={SUBJECT} visible onClose={() => {}} />);
    await act(async () => fireEvent.press(await screen.findByTestId("react-👍")));
    expect(sent.map((call) => call.method)).toEqual(["setReaction"]);
    expect(said).not.toHaveBeenCalled();
  });
});

describe("ReactionChips", () => {
  it("shows what people reacted with; a tap joins in", async () => {
    const { sent } = server({ counts: [{ emoji: "🎉", count: 3n }] });
    await show(<ReactionChips subject={SUBJECT} />);
    const chip = await screen.findByTestId("reaction-chip-🎉");
    expect(chip).toHaveTextContent("🎉3");
    await act(() => fireEvent.press(chip));
    expect(sent).toEqual([
      {
        method: "setReaction",
        request: { subject: SUBJECT, reaction: { kind: EMOJI, emoji: "🎉" } },
      },
    ]);
    await waitFor(() => expect(screen.getByTestId("reaction-chip-🎉")).toHaveTextContent("🎉4"));
  });

  it("keeps one that was taken back in its place with nothing counted, to be given again", async () => {
    const { sent } = server({
      counts: [
        { emoji: "🎉", count: 1n },
        { emoji: "👍", count: 1n },
      ],
      mine: ["🎉"],
    });
    await show(<ReactionChips subject={SUBJECT} />);
    const chips = () => screen.getAllByTestId(/^reaction-chip-/).map((chip) => chip.props.testID);
    await act(async () => fireEvent.press(await screen.findByTestId("reaction-chip-🎉")));
    await waitFor(() => expect(screen.getByTestId("reaction-chip-🎉")).toHaveTextContent("🎉0"));
    expect(chips()).toEqual(["reaction-chip-🎉", "reaction-chip-👍"]);
    await act(() => fireEvent.press(screen.getByTestId("reaction-chip-🎉")));
    expect(sent.map((call) => call.method)).toEqual(["removeReaction", "setReaction"]);
    expect(chips()).toEqual(["reaction-chip-🎉", "reaction-chip-👍"]);
  });

  it("is not there while nobody reacted", async () => {
    server();
    await show(<ReactionChips subject={SUBJECT} />);
    await waitFor(() => expect(screen.queryByTestId("reaction-chips")).not.toBeOnTheScreen());
  });

  it("lists who reacted", async () => {
    server({ counts: [{ emoji: "🎉", count: 1n }] });
    await show(<ReactionChips subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("reactions-who")));
    expect(await screen.findByText("みか")).toBeOnTheScreen();
  });

  it("says the list is the owner's when the server keeps it", async () => {
    server({ counts: [{ emoji: "🎉", count: 1n }], reactorsRefused: true });
    await show(<ReactionChips subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("reactions-who")));
    expect(await screen.findByText("いいねした人は投稿した人だけが見られるよ")).toBeOnTheScreen();
  });
});
