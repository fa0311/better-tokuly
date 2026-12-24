import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { admin, Code, ConnectError, create } from "@tokuly/api";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { Room } from "#/lib/layout";
import { screenFor } from "#/seams/links";
import { testQueryClient } from "#/testing/query";
import { AnnouncementScreen } from "../announcement-screen";
import { AnnouncementsScreen } from "../announcements-screen";
import { ANNOUNCEMENT_CATEGORIES, parseCategory } from "../data";
import { safeHref, safeImageSrc } from "../markdown";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
    setParams: jest.fn(),
    canGoBack: jest.fn(() => true),
  },
  Stack: { Screen: () => null },
}));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => ({})) }));

const pinned = create(admin.AnnouncementSchema, {
  id: "a1",
  category: admin.AnnouncementCategory.IMPORTANT,
  title: "利用規約がかわります",
  summary: "4月1日から新しい規約になるよ！",
  pinned: true,
  body: [
    "# かわること",
    "",
    "一行目",
    "二行目",
    "",
    "- **太字**の項目",
    "- [アプリのページ](/news) と [外のページ](https://example.com/terms)",
    "",
    "[あやしいリンク](javascript:alert(1))",
    "",
    "<b>そのまま</b>",
    "",
    "| プラン | 料金 |",
    "| --- | --- |",
    "| むりょう | 0 |",
  ].join("\n"),
});
const update = create(admin.AnnouncementSchema, {
  id: "a2",
  category: admin.AnnouncementCategory.UPDATE,
  title: "ハイライトができた",
  summary: "記憶をまとめてプロフィールにのこせるよ！",
});

type Listed = { category?: admin.AnnouncementCategory; locale: string; page?: { cursor: string } };

/** The announcement service: what was asked, and what it answers (`fail` refuses until `heal()`). */
function serviceOf({
  announcements = [pinned, update],
  fail = false,
  more = false,
}: {
  announcements?: admin.Announcement[];
  fail?: boolean;
  more?: boolean;
} = {}) {
  const asked: Listed[] & { heal?(): void } = [];
  let failing = fail;
  asked.heal = () => {
    failing = false;
  };
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listAnnouncements: async (request: Listed) => {
        asked.push(request);
        if (failing) throw new ConnectError("down", Code.Unavailable);
        if (request.page?.cursor === "next")
          return create(admin.ListAnnouncementsResponseSchema, {
            announcements: [create(admin.AnnouncementSchema, { id: "a3", title: "三つめ" })],
          });
        return create(admin.ListAnnouncementsResponseSchema, {
          announcements,
          page: { nextCursor: more ? "next" : "" },
        });
      },
      getAnnouncement: async ({ id }: { id: string }) => {
        if (id !== pinned.id) throw new ConnectError("gone", Code.NotFound);
        return create(admin.GetAnnouncementResponseSchema, { announcement: pinned });
      },
    }),
  } as never);
  return asked;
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

beforeEach(() => jest.clearAllMocks());

describe("the update log", () => {
  it("lists the announcements with their labels and opens one", async () => {
    const asked = serviceOf();
    await show(<AnnouncementsScreen />);
    expect(await screen.findByText("利用規約がかわります")).toBeOnTheScreen();
    expect(screen.getByText("ピン留め")).toBeOnTheScreen();
    expect(screen.getAllByText("重要").length).toBeGreaterThan(0);
    expect(screen.getByText("記憶をまとめてプロフィールにのこせるよ！")).toBeOnTheScreen();
    expect(asked[0]).toMatchObject({ locale: "ja", category: undefined });

    await fireEvent.press(screen.getByTestId("announcement-a2"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/announcements/[announcementId]",
      params: { announcementId: "a2" },
    });
  });

  it("puts two beside each other where there is room, the last one alone over both", async () => {
    const third = create(admin.AnnouncementSchema, { id: "a3", title: "三つめ" });
    const fourth = create(admin.AnnouncementSchema, { id: "a4", title: "四つめ" });
    // The gap a card leaves to the one beside it says on which side it stands.
    const side = (id: string) => {
      const cell = StyleSheet.flatten(screen.getByTestId(`announcement-${id}`).parent?.props.style);
      return cell?.paddingRight ? "left" : cell?.paddingLeft ? "right" : "whole";
    };
    const sides = async (width: number) => {
      serviceOf({ announcements: [pinned, update, third, fourth] });
      await show(
        <Room width={width}>
          <AnnouncementsScreen />
        </Room>,
      );
      await screen.findByText("四つめ");
      const seen = ["a1", "a2", "a3", "a4"].map(side);
      await screen.unmount();
      return seen;
    };
    expect(await sides(639)).toEqual(["whole", "whole", "whole", "whole"]);
    expect(await sides(673)).toEqual(["whole", "left", "right", "whole"]);
  });

  it("asks for the category of the route, and says when it has nothing", async () => {
    const asked = serviceOf({ announcements: [] });
    await show(<AnnouncementsScreen category={admin.AnnouncementCategory.EVENT} />);
    expect(await screen.findByText("このカテゴリのお知らせはまだないよ")).toBeOnTheScreen();
    expect(asked[0]?.category).toBe(admin.AnnouncementCategory.EVENT);
  });

  it("says when there is no announcement at all", async () => {
    serviceOf({ announcements: [] });
    await show(<AnnouncementsScreen />);
    expect(await screen.findByText("お知らせはまだないよ")).toBeOnTheScreen();
    expect(
      screen.getByText("新しいアップデートが出たら、ここでお知らせするね！"),
    ).toBeOnTheScreen();
  });

  it("offers to read again when the list cannot be read", async () => {
    const asked = serviceOf({ fail: true });
    await show(<AnnouncementsScreen />);
    const retry = await screen.findByTestId("announcements-failed-retry");
    asked.heal?.();
    await fireEvent.press(retry);
    expect(await screen.findByText("利用規約がかわります")).toBeOnTheScreen();
  });

  it("reads the next page at the end of the list", async () => {
    const asked = serviceOf({ more: true });
    await show(<AnnouncementsScreen />);
    await screen.findByText("利用規約がかわります");
    await fireEvent(screen.getByTestId("announcements"), "endReached");
    expect(await screen.findByText("三つめ")).toBeOnTheScreen();
    expect(asked.at(-1)?.page?.cursor).toBe("next");
  });

  it("knows the categories of a link and ignores the rest", () => {
    expect(parseCategory("3")).toBe(admin.AnnouncementCategory.EVENT);
    expect(parseCategory("9")).toBeUndefined();
    expect(parseCategory(undefined)).toBeUndefined();
    // Every category of the API but "unspecified" is offered.
    const named = Object.values(admin.AnnouncementCategory).filter(
      (value): value is admin.AnnouncementCategory => typeof value === "number" && value !== 0,
    );
    expect([...ANNOUNCEMENT_CATEGORIES].sort()).toEqual(named.sort());
  });
});

describe("one announcement", () => {
  it("shows the body as Markdown; links open in the app or outside, never a script", async () => {
    serviceOf();
    await show(<AnnouncementScreen announcementId="a1" />);
    expect(await screen.findByText("利用規約がかわります")).toBeOnTheScreen();
    expect(screen.getByText("かわること")).toBeOnTheScreen();
    expect(screen.getByText("太字")).toBeOnTheScreen();
    // Raw HTML stays the text it is.
    expect(screen.getByText(/<b>そのまま<\/b>/)).toBeOnTheScreen();
    // A narrow table shares the width of the text: its cells are a row, not a sideways scroll.
    expect(screen.getByText("料金")).toBeOnTheScreen();
    expect(screen.getByText("むりょう")).toBeOnTheScreen();

    await fireEvent.press(screen.getByText("アプリのページ"));
    expect(router.push).toHaveBeenCalledWith("/news");
    await fireEvent.press(screen.getByText("外のページ"));
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith("https://example.com/terms");
    // A link the app will not follow is only its label.
    await fireEvent.press(screen.getByText("あやしいリンク"));
    expect(router.push).toHaveBeenCalledTimes(1);
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByTestId("announcement-to-list"));
    expect(router.back).toHaveBeenCalled();
  });

  it("says when the announcement is gone and leads back to the list", async () => {
    serviceOf();
    await show(<AnnouncementScreen announcementId="nope" />);
    await fireEvent.press(await screen.findByTestId("announcement-back"));
    expect(router.replace).toHaveBeenCalledWith("/announcements");
  });

  it("follows only web, mail and in-app addresses", () => {
    expect(safeHref("https://example.com/a")).toBe("https://example.com/a");
    expect(safeHref("mailto:hi@example.com")).toBe("mailto:hi@example.com");
    expect(safeHref("/notes/1")).toBe("/notes/1");
    expect(safeHref("//evil.example")).toBeUndefined();
    expect(safeHref("javascript:alert(1)")).toBeUndefined();
    expect(safeHref("tokuly://x")).toBeUndefined();
    expect(safeImageSrc("data:image/png;base64,AAAA")).toBeUndefined();
    expect(safeImageSrc("https://example.com/a.png")).toBe("https://example.com/a.png");
  });
});

describe("links", () => {
  it("opens the update log and an announcement in the app", () => {
    expect(screenFor("/announcements")).toBe("/announcements");
    expect(screenFor("/announcements?category=3")).toBe("/announcements?category=3");
    expect(screenFor("/announcements/a1")).toBe("/announcements/a1");
  });
});
