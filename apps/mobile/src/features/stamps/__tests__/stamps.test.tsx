import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, identity, stamp } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { resetConfirms } from "#/components/confirm";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CreatorScreen } from "../creator-screen";
import { LibraryScreen } from "../library-screen";
import { PackScreen } from "../pack-screen";
import { StampPicker } from "../picker";
import sections from "../profile";
import { SentStamp } from "../sent-stamp";
import { StoreScreen } from "../store-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("react-native-vision-camera", () => ({}));
jest.mock("expo-router", () => ({
  useLocalSearchParams: () => ({}),
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  Stack: jest.requireActual("#/testing/header").Stack,
}));

const ref = (id: string, name: string) =>
  create(common.StampRefSchema, {
    id,
    packId: "p1",
    name,
    imageUrl: `/media/${id}.webp`,
    format: common.StampFormat.STATIC,
  });
const item = (id: string, name: string) =>
  create(stamp.StampSchema, { stampRef: ref(id, name), usable: true });

const freePack = (installed: boolean) =>
  create(stamp.PackSchema, {
    summary: {
      id: "p1",
      shortId: "neko",
      name: "ねこスタンプ",
      price: 0,
      stampCount: 1,
      status: stamp.PackStatus.PUBLISHED,
      creator: { id: "u2", handle: "hana", displayName: "はな" },
      viewer: { installed, usable: true },
    },
    stamps: [item("s1", "にゃー")],
  });

const paidPack = (owned: boolean, price = 100) =>
  create(stamp.PackSchema, {
    summary: {
      id: "p1",
      shortId: "neko",
      name: "ねこスタンプ",
      price,
      stampCount: 1,
      status: stamp.PackStatus.PUBLISHED,
      viewer: { installed: owned, owned, usable: owned },
    },
    stamps: [item("s1", "にゃー")],
  });

/**
 * The stamp services of one account; `switchOnInstall` lets the person switch before the answer,
 * `price` makes the pack a paid one and `coins` is the balance; `newPrice`, when given, is
 * what it costs by the time somebody buys it.
 */
function server({ switchOnInstall = false, price = 0, newPrice = 0, coins = 0n } = {}) {
  let switched = false;
  let installed = false;
  let favorites = ["s1"];
  let recents = ["s1", "s2"];
  const calls: string[] = [];
  const client = {
    service: () => ({
      getPack: async () => ({ pack: price ? paidPack(installed, price) : freePack(installed) }),
      getBalance: async () => ({ balance: { coins } }),
      listCreatorPacks: async ({ userId }: { userId: string }) => {
        if (userId !== "u2") throw new ConnectError("", Code.NotFound);
        return {
          creator: { id: "u2", handle: "hana", displayName: "はな" },
          packs: [
            freePack(installed).summary!,
            create(stamp.PackSummarySchema, { id: "p2", name: "いぬスタンプ" }),
          ],
        };
      },
      listFavoriteStamps: async () => ({
        stamps: favorites.map((id) =>
          create(stamp.StampSchema, { stampRef: ref(id, "にゃー"), favorited: true, usable: true }),
        ),
      }),
      favoriteStamp: async (request: { stampId: string }) => {
        calls.push(`favorite ${request.stampId}`);
        favorites.push(request.stampId);
        return {};
      },
      unfavoriteStamp: async (request: { stampId: string }) => {
        calls.push(`unfavorite ${request.stampId}`);
        favorites = favorites.filter((id) => id !== request.stampId);
        return {};
      },
      purchasePack: async (request: { packId: string; expectedPrice: number }) => {
        calls.push(`buy ${request.packId} at ${request.expectedPrice}`);
        price = newPrice || price;
        if (request.expectedPrice !== price)
          throw new ConnectError("now another", Code.FailedPrecondition, {
            "x-tokuly-error": "PRICE_CHANGED",
          });
        installed = true;
        return { pack: paidPack(true).summary };
      },
      getStamp: async ({ stampId }: { stampId: string }) => ({
        stamp: item(stampId, "にゃー"),
        pack: freePack(installed).summary,
        canSave: !installed,
      }),
      saveStamp: async (request: { stampId: string }) => {
        calls.push(`save ${request.stampId}`);
        installed = true;
        return { outcome: stamp.SaveOutcome.PACK_INSTALLED, pack: freePack(true).summary };
      },
      searchLibraryStamps: async (request: { query: string }) => {
        calls.push(`search library ${request.query}`);
        return { stamps: request.query === "neko" ? [item("s7", "ねこ")] : [] };
      },
      listRecentStamps: async ({ order }: { order: stamp.RecentOrder }) => {
        const stamps = recents.map((id) => item(id, `used ${id}`));
        return { stamps: order === stamp.RecentOrder.MOST_USED ? stamps.reverse() : stamps };
      },
      clearRecentStamps: async ({ stampId = "" }: { stampId?: string }) => {
        calls.push(`forget ${stampId || "all"}`);
        recents = stampId ? recents.filter((id) => id !== stampId) : [];
        return {};
      },
      listPurchasedPacks: async () => ({ packs: [paidPack(installed).summary!] }),
      listUsageLog: async () => ({
        entries: [
          create(stamp.UsageEntrySchema, {
            id: "e1",
            stamp: item("s1", "にゃー"),
            context: stamp.UsageContext.CHAT,
            sentAt: { seconds: BigInt(Math.floor(Date.now() / 1000)), nanos: 0 },
          }),
        ],
      }),
      getLibrary: async () =>
        create(stamp.GetLibraryResponseSchema, {
          recents: [item("s1", "にゃー")],
          installed: [freePack(true).summary!],
        }),
      searchPacks: async (request: { query: string }) => {
        calls.push(`search ${request.query}`);
        return { packs: [freePack(false).summary!] };
      },
      getStoreHome: async () => ({
        featured: [],
        popular: [freePack(false).summary!],
        newest: [create(stamp.PackSummarySchema, { id: "p2", name: "いぬスタンプ" })],
        tags: [{ tag: "cat", packCount: 1 }],
      }),
      listPopularTags: async () => ({ tags: [{ tag: "cat", packCount: 1 }] }),
      listStorePacks: async (request: {
        tag: string;
        section: stamp.StoreSection;
        price: stamp.PriceFilter;
      }) => {
        calls.push(`tag ${request.tag}`);
        calls.push(`${stamp.StoreSection[request.section]} ${stamp.PriceFilter[request.price]}`);
        return { packs: [freePack(false).summary!] };
      },
      listInstalledPacks: async () => ({
        packs: [
          create(stamp.PackSummarySchema, { id: "p1", name: "ねこスタンプ" }),
          create(stamp.PackSummarySchema, { id: "p2", name: "いぬスタンプ" }),
        ],
      }),
      reorderInstalledPacks: async (request: { packIds: string[] }) => {
        calls.push(`order ${request.packIds.join(",")}`);
        return {};
      },
      installPack: async () => {
        calls.push("install");
        if (switchOnInstall) switched = true;
        else installed = true;
        return { pack: freePack(true).summary };
      },
    }),
  };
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
afterEach(() => {
  jest.restoreAllMocks();
  resetConfirms();
});

describe("PackScreen", () => {
  it("adds a free pack to the picker in a tap", async () => {
    const calls = server();
    await show(<PackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("pack-install"));
    await waitFor(() => expect(calls).toEqual(["install"]));
    expect(await screen.findByTestId("pack-uninstall")).toBeOnTheScreen();
    expect(said).toHaveBeenCalledWith("追加したよ！ピッカーから使えるよ");
  });

  it("shows nothing of an answer that came after the person switched accounts", async () => {
    const calls = server({ switchOnInstall: true });
    await show(<PackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("pack-install"));
    await waitFor(() => expect(calls).toEqual(["install"]));
    expect(screen.getByTestId("pack-install")).toBeOnTheScreen();
    expect(said).not.toHaveBeenCalled();
  });
});

describe("PackScreen, a paid pack", () => {
  it("is bought with coins after a confirmation showing the balance", async () => {
    const calls = server({ price: 100, coins: 250n });
    await show(<PackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("pack-buy"));
    expect(await screen.findByText("🪙 150")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("purchase-ok"));
    await waitFor(() => expect(calls).toEqual(["buy p1 at 100"]));
    expect(await screen.findByTestId("pack-uninstall")).toBeOnTheScreen();
    expect(said).toHaveBeenCalledWith("「ねこスタンプ」をゲット！🎉");
  });

  it("shows a price that changed in the open confirmation, and is bought once it is agreed to", async () => {
    const calls = server({ price: 100, newPrice: 120, coins: 250n });
    await show(<PackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("pack-buy"));
    expect(await screen.findByText("🪙 150")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("purchase-ok"));
    await waitFor(() =>
      expect(screen.getByTestId("purchase-wrong")).toHaveTextContent(/価格が変わったよ/),
    );
    expect(screen.getByTestId("purchase-price")).toHaveTextContent("🪙 120");
    expect(screen.getByTestId("purchase-after")).toHaveTextContent("🪙 130");
    expect(said).not.toHaveBeenCalled();
    expect(calls).toEqual(["buy p1 at 100"]);
    await fireEvent.press(screen.getByTestId("purchase-ok"));
    await waitFor(() => expect(calls).toEqual(["buy p1 at 100", "buy p1 at 120"]));
    expect(await screen.findByTestId("pack-uninstall")).toBeOnTheScreen();
  });

  it("sends someone short of coins to the coin shop", async () => {
    const calls = server({ price: 100, coins: 30n });
    await show(<PackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("pack-buy"));
    expect(await screen.findByText("コインが70枚たりないよ…")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("purchase-ok"));
    expect(router.push).toHaveBeenCalledWith("/wallet/buy");
    expect(calls).toEqual([]);
  });
});

describe("StoreScreen", () => {
  it("opens on the search or the tag a link carries", async () => {
    const calls = server();
    await show(<StoreScreen search={{ q: "neko" }} />);
    expect(await screen.findByDisplayValue("neko")).toBeOnTheScreen();
    await waitFor(() => expect(calls).toContain("search neko"));
    await show(<StoreScreen search={{ tag: "cat" }} />);
    await waitFor(() => expect(calls).toContain("tag cat"));
  });

  it("has the coins at hand in the head of its front page alone", async () => {
    server({ coins: 120n });
    await show(<StoreScreen />);
    expect(await screen.findByText("🪙 120")).toBeOnTheScreen();
    await screen.unmount();
    await show(<StoreScreen search={{ section: "new" }} />);
    expect(screen.queryByTestId("balance-pill")).toBeNull();
  });

  it("ranks what is popular and opens a shelf, a tag and the studio on pages of their own", async () => {
    server();
    await show(<StoreScreen />);
    expect(await screen.findByLabelText("1. ねこスタンプ")).toBeOnTheScreen();
    expect(screen.getByLabelText("いぬスタンプ")).toBeOnTheScreen();
    await fireEvent.press(screen.getAllByTestId("shelf-more")[1]!);
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/stamps",
      params: { section: "new" },
    });
    await fireEvent.press(screen.getByTestId("stamp-tag-cat"));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: "/stamps", params: { tag: "cat" } });
    await fireEvent.press(screen.getByTestId("stamp-studio"));
    expect(router.push).toHaveBeenLastCalledWith("/stamps/studio");
  });

  it("asks a shelf for the section and the price chosen", async () => {
    const calls = server();
    await show(<StoreScreen search={{ section: "official" }} />);
    await waitFor(() => expect(calls).toContain("OFFICIAL UNSPECIFIED"));
    await fireEvent.press(screen.getByTestId("stamps-price-free"));
    await waitFor(() => expect(calls).toContain("OFFICIAL FREE"));
    await fireEvent.press(screen.getByTestId("stamps-section-new"));
    await waitFor(() => expect(calls).toContain("NEW FREE"));
  });
});

describe("LibraryScreen", () => {
  it("puts the picker's packs in a new order", async () => {
    const calls = server();
    await show(<LibraryScreen />);
    await screen.findByText("いぬスタンプ");
    fireEvent(screen.getByTestId("stamp-library-packs-p1"), "accessibilityAction", {
      nativeEvent: { actionName: "later" },
    });
    await waitFor(() => expect(calls).toContain("order p2,p1"));
    // The new order is drawn once the cache's change reaches the screen.
    await waitFor(() =>
      expect(
        screen.getAllByText(/^(いぬ|ねこ)スタンプ$/).map((node) => node.props.children),
      ).toEqual(["いぬスタンプ", "ねこスタンプ"]),
    );
  });
});

describe("the library's other views", () => {
  const open = async (tab: string) => {
    await show(<LibraryScreen />);
    await fireEvent.press(screen.getByTestId(`stamp-library-tab-${tab}`));
  };

  it("finds a stamp by a word, and opens it", async () => {
    const calls = server();
    await show(<LibraryScreen />);
    await fireEvent.changeText(screen.getByTestId("stamp-library-search"), " neko ");
    await fireEvent.press(await screen.findByTestId("stamp-s7"));
    expect(calls).toContain("search library neko");
    expect(screen.queryByTestId("stamp-library-tab-packs")).toBeNull();
    await fireEvent.press(await screen.findByTestId("stamp-save"));
    await waitFor(() => expect(calls).toContain("save s7"));
    expect(said).toHaveBeenCalledWith("「ねこスタンプ」を追加したよ！");
    await fireEvent.press(screen.getByTestId("stamp-library-search-clear"));
    expect(screen.getByTestId("stamp-library-tab-packs")).toBeOnTheScreen();
  });

  it("takes one out of the stamps used last, and all after a question", async () => {
    const calls = server();
    await open("recents");
    await screen.findByTestId("stamp-s1");
    await fireEvent.press(screen.getByTestId("stamp-recents-tidy"));
    await fireEvent.press(screen.getByLabelText("used s1 を履歴から消す"));
    await waitFor(() => expect(screen.queryByTestId("stamp-s1")).toBeNull());
    await waitFor(() => expect(calls).toEqual(["forget s1"]));
    await fireEvent.press(screen.getByTestId("stamp-recents-clear"));
    expect(calls).toEqual(["forget s1"]);
    await answerNextConfirm(true);
    expect(await screen.findByText("まだスタンプを使ってないよ")).toBeOnTheScreen();
    expect(calls).toEqual(["forget s1", "forget all"]);
  });

  it("puts a bought pack back into the picker", async () => {
    const calls = server({ price: 100 });
    await open("purchased");
    await fireEvent.press(await screen.findByTestId("pack-add-back-p1"));
    await waitFor(() => expect(calls).toEqual(["install"]));
    await waitFor(() => expect(screen.queryByTestId("pack-add-back-p1")).toBeNull());
  });

  it("says where and on which day a stamp was sent", async () => {
    server();
    await open("log");
    expect(await screen.findByText("今日")).toBeOnTheScreen();
    expect(screen.getByText("チャットで送信")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("stamp-sent-e1"));
    await fireEvent.press(await screen.findByTestId("stamp-pack-open"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/stamps/[packId]",
      params: { packId: "neko" },
    });
  });
});

describe("favourites", () => {
  it("are listed in the library, and one opened can be taken out", async () => {
    const calls = server();
    await show(<LibraryScreen />);
    await fireEvent.press(screen.getByTestId("stamp-library-tab-favorites"));
    await fireEvent.press(await screen.findByTestId("stamp-s1"));
    await fireEvent.press(await screen.findByText("お気に入りからはずす"));
    await waitFor(() => expect(calls).toContain("unfavorite s1"));
    expect(await screen.findByText("お気に入りはまだないよ")).toBeOnTheScreen();
  });

  it("are added from a pack's stamps", async () => {
    const calls = server();
    await show(<PackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("stamp-s1"));
    await fireEvent.press(await screen.findByText("お気に入りに追加"));
    await waitFor(() => expect(calls).toContain("favorite s1"));
  });
});

describe("StampPicker", () => {
  it("hands over the stamp tapped and closes", async () => {
    server();
    const onPick = jest.fn();
    const onClose = jest.fn();
    await show(<StampPicker visible onPick={onPick} onClose={onClose} />);
    await fireEvent.press(await screen.findByTestId("stamp-s1"));
    expect(onClose).toHaveBeenCalled();
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ id: "s1", name: "にゃー" }));
  });

  it("picks once per opening, however fast the second tap comes", async () => {
    server();
    const onPick = jest.fn();
    await show(<StampPicker visible onPick={onPick} onClose={() => {}} />);
    const cell = await screen.findByTestId("stamp-s1");
    await fireEvent.press(cell);
    await fireEvent.press(cell);
    expect(onPick).toHaveBeenCalledTimes(1);
  });
});

describe("StampPicker's shelves", () => {
  it("search everything the person has", async () => {
    const calls = server();
    const onPick = jest.fn();
    await show(<StampPicker visible onPick={onPick} onClose={() => {}} />);
    await fireEvent.changeText(await screen.findByTestId("stamp-picker-search"), "neko");
    await fireEvent.press(await screen.findByTestId("stamp-s7"));
    expect(calls).toContain("search library neko");
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ id: "s7" }));
  });

  it("open a held stamp instead of sending it", async () => {
    server();
    const onPick = jest.fn();
    await show(<StampPicker visible onPick={onPick} onClose={() => {}} />);
    await fireEvent(await screen.findByTestId("stamp-s1"), "longPress");
    expect(await screen.findByTestId("stamp-sheet")).toBeOnTheScreen();
    expect(onPick).not.toHaveBeenCalled();
  });

  it("offer to make the first stamp of one's own", async () => {
    server();
    await show(<StampPicker visible onPick={() => {}} onClose={() => {}} />);
    await fireEvent.press(await screen.findByTestId("stamp-shelf-personal"));
    await fireEvent.press(screen.getByTestId("stamp-picker-make"));
    expect(await screen.findByText("ライブラリから選ぶ")).toBeOnTheScreen();
  });
});

describe("a creator's packs", () => {
  it("are led to from a pack, which shows a few of the others", async () => {
    server();
    await show(<PackScreen packId="p1" />);
    expect(await screen.findByText("いぬスタンプ")).toBeOnTheScreen();
    expect(screen.queryByTestId("pack-p1")).toBeNull();
    await fireEvent.press(screen.getByTestId("pack-creator"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/stamps/creator/[id]",
      params: { id: "u2" },
    });
  });

  it("are all on the creator's page, under who they are", async () => {
    server();
    await show(<CreatorScreen userId="u2" />);
    expect(await screen.findByText("ねこスタンプ")).toBeOnTheScreen();
    expect(screen.getByText("いぬスタンプ")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("stamp-creator-profile"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "hana" },
    });
  });
});

describe("the profile's link to a creator's packs", () => {
  const user = create(common.UserSummarySchema, { id: "u2", handle: "hana" });
  const [link] = sections;
  const Link = link!.Component;

  it("is there once a pack is in the store", async () => {
    server();
    const profile = create(identity.ProfileSchema, { stats: { stampPackCount: 1 } });
    await show(<Link profile={profile} user={user} isSelf={false} isFriend={false} />);
    await fireEvent.press(screen.getByTestId("profile-link-stamps"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/stamps/creator/[id]",
      params: { id: "u2" },
    });
  });

  it("is not there for someone who sells nothing", async () => {
    server();
    const profile = create(identity.ProfileSchema, { stats: {} });
    await show(<Link profile={profile} user={user} isSelf={false} isFriend={false} />);
    expect(screen.queryByTestId("profile-link-stamps")).toBeNull();
  });
});

describe("a stamp somebody sent", () => {
  it("opens large where it was sent, and can be saved there", async () => {
    const calls = server();
    await show(<SentStamp stamp={ref("s1", "にゃー")} size={96} />);
    expect(screen.queryByTestId("stamp-sheet")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "スタンプ「にゃー」をひらく" }));
    expect(screen.getByTestId("stamp-sheet")).toBeOnTheScreen();
    expect(await screen.findByTestId("stamp-pack-open")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("stamp-save"));
    await waitFor(() => expect(calls).toEqual(["save s1"]));
    await waitFor(() => expect(screen.queryByTestId("stamp-sheet")).toBeNull());
  });

  it("is an empty frame once it was deleted, with nothing to open", async () => {
    server();
    await show(<SentStamp stamp={create(common.StampRefSchema, { id: "s1" })} size={96} />);
    expect(screen.queryByTestId("sent-stamp")).toBeNull();
  });
});

describe("stamp links", () => {
  it("open the store, a pack and the library in the app", () => {
    expect(screenFor("/stamps")).toBe("/stamps");
    expect(screenFor("/stamps/browse?q=neko")).toBe("/stamps?q=neko");
    expect(screenFor("/stamps/library")).toBe("/stamps/library");
    expect(screenFor("/stamps/Ab12Cd34Ef0")).toBe("/stamps/Ab12Cd34Ef0");
    expect(screenFor("/stamps/creator/u1")).toBe("/stamps/creator/u1");
  });

  it("open the studio and a pack in it", () => {
    expect(screenFor("/stamps/studio")).toBe("/stamps/studio");
    expect(screenFor("/stamps/studio/p1")).toBe("/stamps/studio/p1");
  });
});
