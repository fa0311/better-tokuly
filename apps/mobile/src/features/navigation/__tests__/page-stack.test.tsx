import { router, Stack } from "expo-router";
import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { useEffect } from "react";
import { Text } from "react-native";
import { coversTabBar, SCREENS } from "#/seams/screens";
import NotFound from "../../../../app/+not-found";
import PagesLayout, * as pages from "../../../../app/(app)/(pages)/_layout";
import TabsLayout, * as tabs from "../../../../app/(app)/(pages)/(tabs)/_layout";
import AuthLayout from "../../../../app/(auth)/_layout";
import Start from "../../../../app/index";
import { useSessionStore } from "../../session/store";
import { PageStack } from "../page-stack";
import { followLink, openTab, useTabsUnder } from "../tabs-under";

jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => undefined,
}));

// Node's modules, without Node's types in this project (as `registry.test.ts` reads the seams).
const fs = require("node:fs") as { existsSync(path: string): boolean };

function Outer() {
  useTabsUnder();
  return <PageStack first="(pages)" covering />;
}

const page = (name: string) => () => <Text>{name}</Text>;

/** How many sets of tabs the navigation holds. */
const setsOfTabs = (app: { getRouterState(): unknown }) =>
  JSON.stringify(app.getRouterState()).split('"name":"(tabs)"').length - 1;

/** The signed-in app's own layouts, over pages that only say their names. */
const APP = {
  "(app)/_layout": { default: Outer, unstable_settings: { anchor: "(pages)" } },
  "(app)/(pages)/_layout": { default: PagesLayout, unstable_settings: pages.unstable_settings },
  "(app)/(pages)/(tabs)/_layout": {
    default: TabsLayout,
    unstable_settings: tabs.unstable_settings,
  },
  "(app)/(pages)/(tabs)/map": page("the map"),
  "(app)/(pages)/(tabs)/chats": page("the chats"),
  "(app)/(pages)/(tabs)/notes": page("the notes"),
  "(app)/(pages)/(tabs)/shorts": page("the shorts"),
  "(app)/(pages)/(tabs)/me": page("me"),
  ...Object.fromEntries(
    SCREENS.map((entry) => [
      `(app)/${coversTabBar(entry) ? "" : "(pages)/"}${entry.name}`,
      page(entry.name),
    ]),
  ),
};

const go = (move: () => void) => act(async () => move());
/** The bar over the page in front: a bar under a covering screen is hidden from a reader. */
const barShown = () => screen.queryAllByTestId("tab-bar").length > 0;
const marked = () => screen.getByRole("tab", { selected: true }).props.testID;

describe("the pages of the signed-in app", () => {
  it("lie in the folder of their stack", () => {
    const misplaced = SCREENS.filter(
      (entry) =>
        !fs.existsSync(`app/(app)/${coversTabBar(entry) ? "" : "(pages)/"}${entry.name}.tsx`),
    );
    expect(misplaced.map((entry) => entry.name)).toEqual([]);
  });

  it("cover the tab bar only where the screen needs the bottom edge", () => {
    // The list of `docs/develop/ui.md`; every modal covers it too.
    expect(
      SCREENS.filter((entry) => entry.covers)
        .map((entry) => entry.name)
        .sort(),
    ).toEqual([
      "chat/[id]/index",
      "chat/[id]/safety",
      "debug-ring",
      "live/[id]",
      "miniapps/[id]",
      "moments/index",
      "party/[code]",
      "scan-friend",
      "shorts/shared/[id]",
      "shorts/watch",
      "spaces/[id]",
      "spaces/hangouts/[id]",
      "studio/live/[id]/index",
      "studio/live/new",
      "vlog/new",
    ]);
  });

  it("keep the one bar, on the tab they belong to, wherever they were opened", async () => {
    await renderRouter(APP, { initialUrl: "/chats" });
    expect(marked()).toBe("tab-chats");
    const bar = screen.getByTestId("tab-bar");
    await go(() => router.push("/settings"));
    expect(screen.getByText("settings/index")).toBeTruthy();
    expect(screen.getByTestId("tab-bar")).toBe(bar);
    expect(marked()).toBe("tab-me");
    await go(() => router.push("/stories/highlights"));
    expect(marked()).toBe("tab-notes");
    await go(() => router.back());
    await go(() => router.back());
    expect(marked()).toBe("tab-chats");
    expect(screen.getByText("the chats")).toBeTruthy();
  });

  it("name no route on the way back: iOS writes the name of the page before next to its arrow", async () => {
    await renderRouter(APP, { initialUrl: "/chats" });
    await go(() => router.push("/settings"));
    const drawn = JSON.stringify(screen.toJSON());
    // What "minimal" is called where the system has no version, as here.
    expect(drawn).toContain('"backTitleVisible":false');
    expect(drawn).not.toMatch(/"title":"\((tabs|pages)\)"/);
  });

  it("have the tabs under them when a link opened one", async () => {
    await renderRouter(APP, { initialUrl: "/settings" });
    expect(marked()).toBe("tab-me");
    await go(() => router.back());
    expect(marked()).toBe("tab-map");
    expect(screen.getByText("the map")).toBeTruthy();
  });

  it("come back to the conversation they were opened from", async () => {
    const app = await renderRouter(APP, { initialUrl: "/chats" });
    await go(() => router.push("/chat/c1"));
    expect(barShown()).toBe(false);
    await go(() => router.push("/chat/c1/info"));
    expect(app.getPathname()).toBe("/chat/c1/info");
    expect(marked()).toBe("tab-chats");
    await go(() => router.back());
    expect(app.getPathname()).toBe("/chat/c1");
  });
});

const started = jest.fn();
function Notes() {
  useEffect(() => started(), []);
  return <Text>the notes</Text>;
}

describe("a link from outside", () => {
  it("opens over the conversation in front, which back returns to", async () => {
    const app = await renderRouter(APP, { initialUrl: "/chats" });
    await go(() => router.push("/chat/c1"));
    await go(() => {
      expect(followLink("tokuly://settings")).toBe(true);
    });
    expect(app.getPathname()).toBe("/settings");
    await go(() => router.back());
    expect(app.getPathname()).toBe("/chat/c1");
    // One to a tab goes back to it.
    await go(() => {
      followLink("/map?panel=ghost");
    });
    expect(app.getPathnameWithParams()).toBe("/map?panel=ghost");
    expect(router.canGoBack()).toBe(false);
  });

  it("is the router's while the app starts", () => {
    expect(followLink("tokuly://settings")).toBe(false);
  });
});

/** The routes beside the signed-in app, as the root has them. */
const WHOLE = {
  ...APP,
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  index: { default: Start },
  "+not-found": { default: NotFound },
  "(auth)/_layout": { default: AuthLayout },
  "(auth)/sign-in": page("the sign-in"),
  "(auth)/welcome": page("the welcome"),
};

describe("an address that is no route of the app, opened while it is up", () => {
  beforeEach(() => useSessionStore.setState({ state: { status: "signedIn" } } as never));

  it.each([
    ["/chat", "/chats"],
    ["/", "/map"],
    ["/sign-in", "/map"],
    ["/u/haru/followers", "/u/haru/follows"],
    ["/settings/no-such-setting", "/web"],
  ])("%s leads to %s, over the one app there is, and the tab bar answers", async (link, to) => {
    const app = await renderRouter(WHOLE, { initialUrl: "/me" });
    await go(() => {
      followLink(`tokuly:/${link}`);
    });
    expect(app.getPathname()).toBe(to);
    expect(setsOfTabs(app)).toBe(1);
    await fireEvent.press(screen.getByTestId("tab-notes"));
    expect(app.getPathname()).toBe("/notes");
    expect(screen.getByText("the notes")).toBeTruthy();
  });

  it("is told to be no page when it is none, and leads back or to the start", async () => {
    const app = await renderRouter(WHOLE, { initialUrl: "/me" });
    const open = () => go(() => void followLink("tokuly://no/such/page"));
    await open();
    expect(screen.getByTestId("no-such-page")).toBeTruthy();
    await go(() => router.back());
    expect(app.getPathname()).toBe("/me");
    await open();
    await fireEvent.press(screen.getByTestId("no-such-page-home"));
    expect(app.getPathname()).toBe("/map");
    expect(setsOfTabs(app)).toBe(1);
  });

  it("is opened the same way when it started the app", async () => {
    const app = await renderRouter(WHOLE, { initialUrl: "/chat" });
    expect(app.getPathname()).toBe("/chats");
    expect(setsOfTabs(app)).toBe(1);
  });
});

describe("openTab", () => {
  it("leaves the tabs as they were: none starts over", async () => {
    await renderRouter({ ...APP, "(app)/(pages)/(tabs)/notes": Notes }, { initialUrl: "/notes" });
    await go(() => router.push("/settings"));
    await go(() => openTab("chats"));
    await go(() => openTab("notes"));
    expect(screen.getByText("the notes")).toBeTruthy();
    expect(started).toHaveBeenCalledTimes(1);
  });

  it("goes back to the tabs from any depth, and leaves nothing over them", async () => {
    const app = await renderRouter(APP, { initialUrl: "/chats" });
    for (const path of ["/settings", "/chat/c1", "/chat/c1/info", "/notes/n1"])
      await go(() => router.push(path as never));
    await fireEvent.press(screen.getByTestId("tab-notes"));
    expect(app.getPathname()).toBe("/notes");
    expect(marked()).toBe("tab-notes");
    expect(setsOfTabs(app)).toBe(1);
    // The next step back is the map's, as from any tab.
    await go(() => router.back());
    expect(app.getPathname()).toBe("/map");
    expect(router.canGoBack()).toBe(false);
  });

  it("closes the pages over the tab that is marked", async () => {
    const app = await renderRouter(APP, { initialUrl: "/me" });
    await go(() => router.push("/settings"));
    await fireEvent.press(screen.getByTestId("tab-me"));
    expect(app.getPathname()).toBe("/me");
  });

  it("hands the tab its query, and a page can follow at once", async () => {
    const app = await renderRouter(APP, { initialUrl: "/me" });
    await go(() => router.push("/settings"));
    await go(() => openTab("/map?panel=ghost"));
    expect(app.getPathnameWithParams()).toBe("/map?panel=ghost");
    await go(() => router.push("/new-group"));
    await go(() => {
      openTab("chats");
      router.push("/chat/c1");
    });
    expect(app.getPathname()).toBe("/chat/c1");
    await go(() => router.back());
    expect(app.getPathname()).toBe("/chats");
  });
});
