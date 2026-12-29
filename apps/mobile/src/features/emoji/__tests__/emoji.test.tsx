import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, emoji, type MessageInitShape } from "@tokuly/api";
import { EMPTY_CATALOG } from "@tokuly/core/emoji";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { forgetEmojiUses } from "#/features/emoji/data";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { copyAndSay } from "#/lib/clipboard";
import { screenFor } from "#/seams/links";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { BrowseScreen } from "../browse-screen";
import { syncCatalog, useCatalogStore } from "../catalog";
import { DetailScreen } from "../detail-screen";
import { useEmojiText } from "../emoji-text";
import { EmojiPicker } from "../picker";

jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: () => ({
    getProfile: async () => ({
      profile: { user: { id: "u2", handle: "aoi", displayName: "あおい" } },
    }),
  }),
}));
jest.mock("#/lib/clipboard", () => ({ canCopy: () => true, copyAndSay: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), setParams: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: jest.fn(() => ({})),
}));

const custom = (
  name: string,
  fields: Omit<MessageInitShape<typeof emoji.CustomEmojiSchema>, "$typeName"> = {},
) =>
  create(emoji.CustomEmojiSchema, {
    id: `id-${name}`,
    name,
    image: { url: `/media/${name}.webp` },
    ...fields,
  });

/** The emoji service of one account; `switchOnSave` lets the person switch before the deck is saved. */
function server({
  switchOnSave = false,
  deck = [] as string[],
  recent = [] as string[],
  deckRead = Promise.resolve(),
} = {}) {
  let switched = false;
  const calls: string[] = [];
  const service = {
    getCatalog: async () => {
      calls.push("catalog");
      return {
        version: 2n,
        emojis: [
          custom("neko", {
            aliases: ["ねこ"],
            category: "どうぶつ",
            image: {
              url: "/media/neko.webp",
              variants: [
                { size: 32, url: "/media/neko-32.webp" },
                { size: 128, url: "/media/neko-128.webp" },
              ],
            },
          }),
          custom("inu"),
          custom("ecchi", { sensitive: true }),
        ],
        categories: [{ name: "どうぶつ", emojiCount: 1 }],
      };
    },
    getCatalogChanges: async ({ sinceVersion }: { sinceVersion: bigint }) => {
      calls.push(`changes:${sinceVersion}`);
      return {
        version: 3n,
        full: false,
        upserted: [custom("tori")],
        removedIds: ["id-inu"],
        categories: [],
      };
    },
    getDeck: async () => {
      await deckRead;
      return { items: deck.map((item) => ({ emoji: item })), isDefault: !deck.length };
    },
    listRecentEmoji: async () => ({ items: recent.map((item) => ({ emoji: item })) }),
    recordUse: async () => ({}),
    searchEmoji: async (request: { query: string; category?: string }) => {
      calls.push(`search:${request.query}:${request.category ?? "every"}`);
      return { emojis: request.query === "ne" ? [custom("neko", { category: "どうぶつ" })] : [] };
    },
    listPopularEmoji: async () => ({ emojis: [custom("inu")] }),
    listNewestEmoji: async () => ({ emojis: [custom("neko", { category: "どうぶつ" })] }),
    resetDeck: async () => {
      calls.push("reset");
      return {};
    },
    clearRecentEmoji: async () => {
      calls.push("clear recent");
      return {};
    },
    getEmoji: async () => ({
      emoji: {
        emoji: custom("neko", { aliases: ["ねこ"] }),
        license: "CC0",
        state: emoji.EmojiState.APPROVED,
      },
    }),
    setDeck: async ({ emojis }: { emojis: string[] }) => {
      calls.push(`deck:${emojis.join(",")}`);
      if (switchOnSave) switched = true;
      return { items: emojis.map((item) => ({ emoji: item })) };
    },
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return calls;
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

beforeEach(() => {
  useCatalogStore.setState({ catalog: EMPTY_CATALOG });
});
afterEach(() => jest.restoreAllMocks());

// A pick is reported as used a moment later: not after the test.
afterEach(forgetEmojiUses);

describe("the catalogue copy", () => {
  it("is read whole once, then only its changes", async () => {
    const calls = server();
    await syncCatalog();
    expect(useCatalogStore.getState().catalog.emojis.map((entry) => entry.name)).toEqual([
      "ecchi",
      "inu",
      "neko",
    ]);
    await syncCatalog(3n);
    expect(calls).toEqual(["catalog", "changes:2"]);
    expect(useCatalogStore.getState().catalog.emojis.map((entry) => entry.name)).toEqual([
      "ecchi",
      "neko",
      "tori",
    ]);
    // An announcement of a version the copy has asks nothing.
    await syncCatalog(3n);
    expect(calls).toHaveLength(2);
  });
});

function Line({ text, size }: { text: string; size: number }) {
  const withEmoji = useEmojiText();
  return <Text testID="line">{withEmoji(text, size)}</Text>;
}

describe("text with custom emoji", () => {
  it("draws catalogue emoji sharp for their size, and leaves the rest as typed", async () => {
    server();
    await syncCatalog();
    await show(<Line text=":neko: :nope: https://x.test/a.png" size={44} />);
    const drawn = screen.getByLabelText(":neko:");
    // 44 points want the 128 px rendition on a 2× screen, not the smallest.
    expect(drawn.props.source).toEqual({ uri: expect.stringMatching(/neko-128\.webp$/) });
    expect(drawn.props.style).toMatchObject({ width: 44, height: 44 });
    expect(screen.getByTestId("line")).toHaveTextContent(":nope: https://x.test/a.png", {
      exact: false,
    });
    expect(screen.queryByLabelText(":nope:")).toBeNull();
  });

  it("keeps a sensitive emoji as its code: the phone has no way to blur it inline", async () => {
    server();
    await syncCatalog();
    await show(<Line text="これ :ecchi:" size={20} />);
    expect(screen.queryByLabelText(":ecchi:")).toBeNull();
    expect(screen.getByTestId("line")).toHaveTextContent("これ :ecchi:");
  });
});

describe("the emoji one person made", () => {
  it("shows theirs alone under who they are, and leads back to every emoji", async () => {
    server();
    const asked: string[] = [];
    const service = {
      listAuthorEmoji: async ({ userId }: { userId: string }) => {
        asked.push(userId);
        return { emojis: [custom("tori")] };
      },
    };
    jest.mocked(api).mockReturnValue({ service: () => service } as never);
    // Where the card of a profile leads, as the app opens it.
    expect(screenFor("/emoji?author=u2")).toBe("/emoji?author=u2");
    jest.mocked(useLocalSearchParams).mockReturnValue({ author: "u2" });
    await show(<BrowseScreen />);
    expect(await screen.findByText("あおい さんがつくった絵文字")).toBeOnTheScreen();
    await fireEvent.press(await screen.findByTestId("emoji-tori"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/emoji/[name]",
      params: { name: "tori" },
    });
    expect(asked).toEqual(["u2"]);
    expect(screen.queryByTestId("emoji-tab")).toBeNull();
    await fireEvent.press(screen.getByTestId("person-filter-clear"));
    expect(router.setParams).toHaveBeenCalledWith({ author: undefined });
    jest.mocked(useLocalSearchParams).mockReturnValue({});
  });
});

describe("EmojiPicker", () => {
  it("finds an emoji by its Japanese alias and hands over its code", async () => {
    server();
    await syncCatalog();
    const onPick = jest.fn();
    await show(<EmojiPicker visible onPick={onPick} onClose={() => {}} />);
    // Without a deck the rail opens on the first category; the others are a tap away.
    expect(await screen.findByTestId("emoji-neko")).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText("そのほか"));
    expect(await screen.findByTestId("emoji-inu")).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId("emoji-search"), "ネコ");
    await waitFor(() => expect(screen.queryByTestId("emoji-inu")).not.toBeOnTheScreen());
    await fireEvent.press(screen.getByTestId("emoji-neko"));
    expect(onPick).toHaveBeenCalledWith(":neko:");
  });

  it("offers Unicode emoji by their CLDR words and hands over the character", async () => {
    server();
    await syncCatalog();
    const onPick = jest.fn();
    await show(<EmojiPicker visible onPick={onPick} onClose={() => {}} />);
    // CLDR's groups follow the custom categories on the rail, in the shown language.
    await fireEvent.press(await screen.findByLabelText("スマイリーと感情"));
    expect(await screen.findByText("スマイリーと感情")).toBeOnTheScreen();
    expect(screen.queryByTestId("emoji-inu")).not.toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId("emoji-search"), "すし");
    await fireEvent.press(await screen.findByTestId("emoji-🍣"));
    expect(onPick).toHaveBeenCalledWith("🍣");
  });
});

describe("DetailScreen", () => {
  it("pins the emoji to the deck", async () => {
    const calls = server();
    await show(<DetailScreen name="neko" />);
    await waitFor(() => expect(screen.getByTestId("emoji-pin")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("emoji-pin"));
    await waitFor(() => expect(calls).toContain("deck::neko:"));
    expect(await screen.findByTestId("emoji-unpin")).toBeOnTheScreen();
    expect(said).toHaveBeenCalledWith("デッキにピンどめしたよ！");
  });

  it("keeps the pin button's room while the deck is read", async () => {
    let answer = () => {};
    server({ deck: [":neko:"], deckRead: new Promise<void>((done) => (answer = done)) });
    await show(<DetailScreen name="neko" />);
    expect(await screen.findByTestId("emoji-pin")).toBeDisabled();
    await act(async () => answer());
    await waitFor(() => expect(screen.getByTestId("emoji-unpin")).toBeEnabled());
  });

  it("copies what is typed for it", async () => {
    server();
    await show(<DetailScreen name="neko" />);
    await fireEvent.press(await screen.findByTestId("emoji-copy"));
    expect(copyAndSay).toHaveBeenCalledWith(":neko:", "emoji:detail.copied", {
      values: { code: ":neko:" },
    });
  });

  it("shows nothing of a save answered after the person switched accounts", async () => {
    const calls = server({ switchOnSave: true });
    await show(<DetailScreen name="neko" />);
    await waitFor(() => expect(screen.getByTestId("emoji-pin")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("emoji-pin"));
    await waitFor(() => expect(calls).toContain("deck::neko:"));
    expect(screen.getByTestId("emoji-pin")).toBeOnTheScreen();
    expect(said).not.toHaveBeenCalled();
  });
});

describe("the catalogue page", () => {
  it("lists by category, popularity and age, and asks the server for a search", async () => {
    const calls = server();
    await syncCatalog();
    await show(<BrowseScreen />);
    expect(await screen.findByTestId("emoji-neko")).toBeOnTheScreen();
    expect(screen.getByTestId("emoji-inu")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("emoji-category-c-どうぶつ"));
    expect(screen.queryByTestId("emoji-inu")).toBeNull();
    await fireEvent.press(screen.getByTestId("emoji-category-c-"));
    expect(screen.getByTestId("emoji-inu")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("emoji-category-every"));
    await fireEvent.press(screen.getByTestId("emoji-sort-popular"));
    await waitFor(() => expect(screen.queryByTestId("emoji-neko")).toBeNull());
    expect(await screen.findByTestId("emoji-inu")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("emoji-sort-new"));
    expect(await screen.findByTestId("emoji-neko")).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId("emoji-search"), "zz");
    expect(await screen.findByText("「zz」は見つからなかった…")).toBeOnTheScreen();
    expect(calls).toContain("search:zz:every");
  });
});

describe("the deck", () => {
  it("pins what was used last, and forgets the pins and the history when told to", async () => {
    const calls = server({ deck: ["😀"], recent: ["🍙", "😀"] });
    await show(<BrowseScreen />);
    await fireEvent.press(screen.getByTestId("emoji-tab-deck"));
    await fireEvent.press(await screen.findByTestId("recent-🍙"));
    await waitFor(() => expect(calls).toContain("deck:😀,🍙"));
    await fireEvent.press(await screen.findByTestId("deck-reset"));
    await answerNextConfirm(true);
    await waitFor(() => expect(calls).toContain("reset"));
    await fireEvent.press(screen.getByTestId("recent-clear"));
    await answerNextConfirm(true);
    await waitFor(() => expect(calls).toContain("clear recent"));
    await waitFor(() => expect(screen.queryByTestId("recent-🍙")).toBeNull());
  });

  it("saves the order the person gave it", async () => {
    const calls = server({ deck: ["😀", "🎉", "🍙"] });
    await show(<BrowseScreen />);
    await fireEvent.press(screen.getByText("マイデッキ"));
    fireEvent(await screen.findByTestId("emoji-deck-😀"), "accessibilityAction", {
      nativeEvent: { actionName: "later" },
    });
    await waitFor(() => expect(calls).toContain("deck:🎉,😀,🍙"));
  });
});

describe("emoji links", () => {
  it("open the catalogue, the deck and an emoji in the app; and submissions", () => {
    expect(screenFor("/emoji")).toBe("/emoji");
    expect(screenFor("/emoji/my-deck")).toBe("/emoji?tab=deck");
    expect(screenFor("/emoji/neko")).toBe("/emoji/neko");
    expect(screenFor("/emoji/new-emoji")).toBe("/emoji/new-emoji");
    expect(screenFor("/emoji/submissions")).toBe("/emoji/submissions");
    expect(screenFor("/emoji/submissions/e1")).toBe("/emoji/submissions/e1");
  });
});
