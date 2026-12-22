import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, identity, stamp } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { answerConfirm, pendingConfirms, resetConfirms } from "#/components/confirm";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CreatorScreen } from "../creator-screen";
import { LibraryScreen } from "../library-screen";
import { PackScreen } from "../pack-screen";
import { StampPicker } from "../picker";
import sections from "../profile";
import { StoreScreen } from "../store-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  Stack: { Screen: () => null },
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

const paidPack = (owned: boolean) =>
  create(stamp.PackSchema, {
    summary: {
      id: "p1",
      shortId: "neko",
      name: "ねこスタンプ",
      price: 100,
      stampCount: 1,
      status: stamp.PackStatus.PUBLISHED,
      viewer: { installed: owned, owned, usable: owned },
    },
    stamps: [item("s1", "にゃー")],
  });

/**
 * The stamp services of one account; `switchOnInstall` lets the person switch before the answer,
 * `price` makes the pack a paid one and `coins` is the balance.
 */
function server({ switchOnInstall = false, price = 0, coins = 0n } = {}) {
  let switched = false;
  let installed = false;
  let favorites = ["s1"];
  const calls: string[] = [];
  const client = {
    service: () => ({
      getPack: async () => ({ pack: price ? paidPack(installed) : freePack(installed) }),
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
          create(stamp.StampSchema, { stampRef: ref(id, "にゃー"), favorited: true }),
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
        installed = true;
        return { pack: paidPack(true).summary };
      },
      getLibrary: async () =>
        create(stamp.GetLibraryResponseSchema, {
          recents: [item("s1", "にゃー")],
          installed: [freePack(true).summary!],
        }),
      searchPacks: async (request: { query: string }) => {
        calls.push(`search ${request.query}`);
        return { packs: [freePack(false).summary!] };
      },
      listStorePacks: async (request: { tag: string }) => {
        calls.push(`tag ${request.tag}`);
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
    await show(<StoreScreen query="neko" />);
    expect(await screen.findByDisplayValue("neko")).toBeOnTheScreen();
    await waitFor(() => expect(calls).toContain("search neko"));
    await show(<StoreScreen tag="cat" />);
    await waitFor(() => expect(calls).toContain("tag cat"));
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

describe("favourites", () => {
  it("are listed in the library, and a tap takes one out after a question", async () => {
    const calls = server();
    await show(<LibraryScreen />);
    await fireEvent.press(screen.getByTestId("stamp-library-tab-favorites"));
    await fireEvent.press(await screen.findByTestId("stamp-s1"));
    expect(pendingConfirms()[0]?.confirmLabel).toBe("お気に入りからはずす");
    await act(async () => answerConfirm(true));
    await waitFor(() => expect(calls).toContain("unfavorite s1"));
    expect(await screen.findByText("お気に入りはまだないよ")).toBeOnTheScreen();
  });

  it("are added from a pack's stamps", async () => {
    const calls = server();
    await show(<PackScreen packId="neko" />);
    await fireEvent.press(await screen.findByTestId("stamp-s1"));
    expect(pendingConfirms()[0]?.confirmLabel).toBe("お気に入りに追加");
    await act(async () => answerConfirm(true));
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

describe("stamp links", () => {
  const web = (path: string) => `/web?path=${encodeURIComponent(path)}`;

  it("open the store, a pack and the library in the app", () => {
    expect(screenFor("/stamps")).toBe("/stamps");
    expect(screenFor("/stamps/browse?q=neko")).toBe("/stamps?q=neko");
    expect(screenFor("/stamps/library")).toBe("/stamps/library");
    expect(screenFor("/stamps/Ab12Cd34Ef0")).toBe("/stamps/Ab12Cd34Ef0");
    expect(screenFor("/stamps/creator/u1")).toBe("/stamps/creator/u1");
  });

  it("leave the studio on the web", () => {
    expect(screenFor("/stamps/studio")).toBe(web("/stamps/studio"));
    expect(screenFor("/stamps/studio/p1")).toBe(web("/stamps/studio/p1"));
  });
});
