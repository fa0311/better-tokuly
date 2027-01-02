import type { Locator, Page } from "@playwright/test";
import type { AnyRouter } from "@tanstack/react-router";
import { type SectionParent, SUB_PAGES, subPagesOf } from "@tokuly/core/navigation";
import {
  atRest,
  befriend,
  copiesOf,
  createAccount,
  createButton,
  expect,
  failToLoadPage,
  keepTheMouse,
  PASSWORD,
  rpc,
  test,
} from "./support";

/**
 * The frame every feature lives in: the tab bar and the rail, the section
 * switchers, the hub, the settings groups, the quick search as a launcher,
 * and the way back to a public page after signing up.
 */

const mainNav = (page: Page) => page.getByRole("navigation", { name: "main" });
/** The item of the tab bar or the rail that is lit. */
const current = (page: Page) => mainNav(page).locator('[aria-current="page"]:visible');
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1280) < 768;

test("the hub groups every area into named sections, with search on top", async ({
  page,
  me: _me,
}) => {
  await page.goto("/me");
  const main = page.getByRole("main");
  for (const section of ["つながる", "たのしむ", "クリエイト", "アカウント"])
    await expect(main.getByRole("heading", { level: 2, name: section, exact: true })).toBeVisible();

  // An entry sits in its section, and leads to its area; at most twelve of them.
  const connect = main.getByRole("region", { name: "つながる", exact: true });
  await expect(connect.getByRole("link", { name: "ともだち" })).toHaveAttribute("href", "/friends");
  await expect(connect.getByRole("link", { name: "あそぶ" })).toHaveAttribute("href", "/plans");
  const fun = main.getByRole("region", { name: "たのしむ", exact: true });
  await expect(fun.getByRole("link", { name: /スクール/ })).toHaveAttribute("href", "/school");
  const account = main.getByRole("region", { name: "アカウント", exact: true });
  await expect(account.getByRole("link", { name: "ウォレット" })).toHaveAttribute(
    "href",
    "/wallet",
  );
  await expect(account.getByRole("link", { name: "管理" })).toHaveCount(0);

  // The search field of the hub opens the quick search: this is the way in on phones.
  await main.getByRole("button", { name: "ひとやタグをさがす" }).click();
  const palette = page.getByRole("dialog", { name: "クイック検索" });
  await expect(palette.getByRole("combobox")).toBeFocused();

  // The quick search knows the app's own places by name and by keyword, and goes there.
  await palette.getByRole("combobox").fill("ウォレ");
  await palette.getByRole("option", { name: "ウォレット" }).click();
  await expect(page).toHaveURL(/\/wallet$/);
});

test("the primary item a page belongs to stays lit on nested pages", async ({ page, me: _me }) => {
  test.slow(); // twenty page loads
  const cases: [path: string, item: string][] = [
    ["/map", "マップ"],
    ["/places", "マップ"],
    ["/chat", "チャット"],
    ["/notes", "ノート"],
    ["/tag/e2e", "ノート"],
    ["/bookmarks", "ノート"],
    ["/collections?user=e2e", "ノート"],
    ["/activity?tab=friends", "ノート"],
    ["/watch", "みる"],
    ["/watch/playlists", "みる"],
    ["/news", "みる"],
    ["/footprints", "マップ"],
    ["/notes/lists", "ノート"],
  ];
  for (const [path, item] of cases) {
    await page.goto(path);
    await expect(current(page), path).toHaveCount(1);
    await expect(current(page), path).toHaveAccessibleName(item);
  }

  // Everything that is opened from the hub lights the hub's own slot.
  for (const path of [
    "/me",
    "/lookback",
    "/recap",
    "/wallet",
    "/settings/appearance",
    "/friends",
    "/studio",
  ]) {
    await page.goto(path);
    await expect(current(page), path).toHaveAccessibleName("じぶん");
  }
});

test("みる's sub-pages switch in one switcher, and its library is one labelled menu", async ({
  page,
  me: _me,
}) => {
  await page.goto("/watch?feed=trending");
  const watch = page.getByRole("main").getByRole("navigation", { name: "みるのメニュー" });
  for (const [name, path] of [
    ["ショート", "/shorts"],
    ["ライブ", "/live"],
    ["ニュース", "/news"],
    ["動画", "/watch"],
  ]) {
    const left = await watch.elementHandle();
    await watch.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    // The page that is left stands for a moment after the address has changed, and takes a press on it with it.
    await expect.poll(() => left?.evaluate((menu) => menu.isConnected)).toBe(false);
    await expect(watch.getByRole("link", { name, exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    // One frame for each: the same title, no way back.
    if (path !== "/shorts") {
      await expect(page.getByRole("heading", { level: 1, name: "みる" })).toBeVisible();
      await expect(page.locator('main [aria-label="もどる"]')).toHaveCount(0);
    }
  }

  await page.getByRole("button", { name: "ライブラリ" }).click();
  await page.getByRole("menuitem", { name: "再生履歴" }).click();
  await expect(page).toHaveURL(/\/watch\/history$/);
});

test("ノート's tools are sub-pages, reachable on every screen", async ({ page, me: _me }) => {
  await page.goto("/notes");
  const notes = page.getByRole("main").getByRole("navigation", { name: "ノートのメニュー" });
  for (const [name, path] of [
    ["リスト", "/notes/lists"],
    ["アンテナ", "/notes/antennas"],
    ["下書き", "/notes/drafts"],
    ["保存したもの", "/bookmarks"],
    ["タイムライン", "/notes"],
  ]) {
    await notes.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(notes.getByRole("link", { name, exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }
  // One's own log is a kind of ふりかえり, and the way there from ノート stays.
  await notes.getByRole("link", { name: "ログ", exact: true }).click();
  await expect(page).toHaveURL(/\/lookback\?kind=log$/);
  await expect(page.getByRole("radio", { name: "ログ" })).toBeChecked();
  await page.goto("/notes");
  // The timeline's own views are tabs under it, メンション among them.
  await expect(page.getByRole("tab", { name: "メンション" })).toBeAttached();
});

test("the map leads to its sub-pages from its own chrome, and the bell to the notifications", async ({
  page,
  me: _me,
}) => {
  await page.goto("/map");
  const map = page.getByRole("navigation", { name: "マップのメニュー" });
  await map.getByRole("link", { name: "あしあと" }).click();
  await expect(page).toHaveURL(/\/map\?footprints=me$/);
  await expect(current(page)).toHaveAccessibleName("マップ");
  await page
    .getByRole("navigation", { name: "マップのメニュー" })
    .getByRole("link", { name: "マップ" })
    .click();
  await expect(page).toHaveURL(/\/map$/);
  if (isPhone(page)) {
    await page.getByRole("link", { name: "お知らせ", exact: true }).first().click();
    await expect(page).toHaveURL(/\/notifications$/);
  }
});

test("every page below a top-level one leads back; the top-level ones do not", async ({
  page,
  me,
}) => {
  // A link where the page names its parent, a button where it returns to the page before.
  const back = page.locator('main [aria-label="もどる"]');
  for (const path of ["/me", "/notes", "/chat"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(back).toHaveCount(0);
  }

  // A page opened directly, with no history to return to, goes to the page above it.
  const direct = await page.context().newPage();
  await direct.goto("/stamps");
  await direct.locator('main [aria-label="もどる"]').click();
  await expect(direct).toHaveURL(/\/me$/);

  // A page with no header of its own, a profile, has the way back over its banner.
  await page.goto(`/u/${me.handle}`);
  // The placeholder of a profile has one too, in the same place, until the profile shows.
  await expect(page.getByTestId("profile-page").getByLabel("もどる")).toBeVisible();
  await expect(back).toHaveCount(1);
});

test("the bar, the title and the way back are in the same place on every kind of page", async ({
  page,
  me,
  request,
}) => {
  test.slow(); // nine page loads
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );
  // Measured whenever it is there: while the page loads and after, it stands in the same place.
  const box = async (selector: string) => {
    let rect: number[] = [];
    await expect(async () => {
      const found = await page.locator(selector).locator("visible=true").first().boundingBox();
      expect(found, `${selector} on ${page.url()}`).not.toBeNull();
      if (found) rect = [found.x, found.y, found.width, found.height].map(Math.round);
    }).toPass();
    return rect;
  };

  // The bar: a page of the settings, the notes' frame, a sub-page of a hub entry, the chat list,
  // the call history and a conversation (screens with a layout of their own).
  await page.goto("/settings");
  const bar = (await box("main [data-page-header] > div"))[3];
  // Where the title stands and how tall it is; its width is what the page's controls leave it.
  const placed = ([, y, , height]: number[]) => [y, height];
  const title = placed(await box("main h1"));
  const back = await box('main [aria-label="もどる"]');
  // A finger's width in both directions.
  expect(back[2]).toBeGreaterThanOrEqual(44);
  expect(back[3]).toBeGreaterThanOrEqual(44);
  for (const path of ["/notes/drafts", "/friends", "/chat", "/chat/calls", "/wallet/history"]) {
    await page.goto(path);
    expect((await box("main [data-page-header] > div"))[3], `bar of ${path}`).toBe(bar);
    expect(placed(await box("main h1")), `title of ${path}`).toEqual(title);
  }

  // The way back: under a bar, over a profile's banner, and in a conversation.
  const phone = isPhone(page);
  for (const path of [
    "/chat/calls",
    "/wallet/history",
    `/u/${friend.handle}`,
    `/chat/${conversation.id}`,
  ]) {
    // Beside its list on a wide screen, a chat page has no way back.
    if (!phone && path.startsWith("/chat/")) continue;
    await page.goto(path);
    const here = await box('main [aria-label="もどる"]');
    // Where the page's column starts differs on a wide screen; the size and the height never do.
    expect(here.slice(phone ? 0 : 1), `the way back of ${path}`).toEqual(back.slice(phone ? 0 : 1));
  }

  // A list is a list: the call history keeps the tab bar, as every page but a conversation does.
  await page.goto("/chat/calls");
  await expect(mainNav(page).locator("visible=true")).toHaveCount(1);
});

test("beside a page's new button its title is whole: the button gives its words first", async ({
  page,
  me,
  request,
}) => {
  test.skip(!isPhone(page), "a wide bar has room for both");
  await rpc(
    request,
    "tokuly.video.v1.ChannelService/CreateChannel",
    { handle: `ch_${me.handle}`.slice(0, 24), name: "放課後チャンネル" },
    me,
  );
  const bar = page.locator("main [data-page-header]");
  const lines = () =>
    bar
      .getByRole("heading", { level: 1 })
      .evaluate((h1) =>
        Math.round(
          h1.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(h1).lineHeight),
        ),
      );
  // Its words are its name in both.
  const button = bar.getByRole("link", { name: "動画をアップロード" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/studio/videos");
  await expect(button).toHaveCSS("width", "36px");
  expect(await lines()).toBe(1);
  await page.setViewportSize({ width: 412, height: 640 });
  await expect(button).not.toHaveCSS("width", "36px");
  expect(await lines()).toBe(1);
});

test("a page cannot be pushed sideways", async ({ page, me: _me }) => {
  test.skip(!isPhone(page), "a phone's rails are the ones that scroll");
  // みる's rail of sub-pages is wider than a small phone and brings its open pill into view.
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/news", "/live", "/notes/drafts"]) {
    await page.goto(path);
    const header = page.locator("main [data-page-header]");
    await expect(header).toBeVisible();
    expect((await header.boundingBox())?.x, `the bar of ${path}`).toBe(0);
    const scrolled = await page
      .locator("[data-scroll-restoration-id]")
      .first()
      .evaluate((scroller) => {
        scroller.scrollLeft = 80;
        return scroller.scrollLeft;
      });
    expect(scrolled, `the page of ${path}`).toBe(0);
  }
});

test("a section's row marks the open page alone, and shows it", async ({ page, me: _me }) => {
  test.setTimeout(150_000);
  if (isPhone(page)) await page.setViewportSize({ width: 320, height: 640 });
  for (const [parent, pages = []] of Object.entries(SUB_PAGES)) {
    // One's own log (`/activity`) is a kind of ふりかえり and opens there, under that section's row.
    const shown = subPagesOf(parent as SectionParent, {}).filter(({ id }) => id !== "activity");
    // The last of a section stands farthest along its row; the first one's address begins the others'.
    const last = shown.at(-1);
    if (pages.length < 2 || !last) continue;
    await page.goto(last.path);
    const marked = page.getByTestId(`section-switcher-${parent}`).locator('[aria-current="page"]');
    await expect(marked, last.path).toHaveCount(1);
    await expect(marked, last.path).toHaveAttribute("href", last.path);
    await expect(marked, last.path).toBeInViewport({ ratio: 1 });
  }
});

test("on a phone a conversation takes the tab bar's place, and gives it back", async ({
  page,
  me,
  request,
}) => {
  test.skip(!isPhone(page), "the rail of wide screens never leaves");
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );

  await page.goto("/chat");
  await expect(mainNav(page)).toBeVisible();
  await page.goto(`/chat/${conversation.id}`);
  await expect(page.getByRole("textbox", { name: "メッセージを入力" })).toBeVisible();
  await expect(mainNav(page)).toBeHidden();

  // The composer reaches the bottom edge: nothing is left where the bar was.
  const composer = await page.getByTestId("composer").boundingBox();
  expect(composer && composer.y + composer.height).toBeGreaterThan(
    (page.viewportSize()?.height ?? 0) - 8,
  );

  await page.goBack();
  await expect(mainNav(page)).toBeVisible();
});

/** The scripts `page` fetches from now on, by path. */
function scriptsOf(page: Page): string[] {
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(new URL(request.url()).pathname);
  });
  return scripts;
}
/** What the map draws with, about 1 MB: `map-<hash>.js` is also the name of the map's words. */
const MAP = "map-view";
/** The chunk of that name among `scripts` (`chat.index-<hash>.js`). */
const pageCode = (scripts: string[], name: string) =>
  scripts.filter((path) => new RegExp(`/assets/${name}-[A-Za-z0-9_-]{8}\\.js$`).test(path));

test("the tab bar's pages load their code while the phone is idle, before the first tap", async ({
  page,
  me: _me,
}) => {
  test.skip(!isPhone(page), "the tab bar is the phone's");
  const scripts = scriptsOf(page);

  await page.goto("/me");
  await expect(mainNav(page)).toBeVisible();
  // Nothing pointed at the tabs: their code comes once the page is idle.
  await expect.poll(() => pageCode(scripts, "chat\\.index").length, { timeout: 15_000 }).toBe(1);
  await expect.poll(() => pageCode(scripts, "notes\\.index").length).toBe(1);
  // Not the map's: a phone may be on mobile data and never open it.
  await page.waitForTimeout(2_000);
  expect(pageCode(scripts, MAP)).toEqual([]);

  // The first tap finds the page's code there: it does not fetch it again.
  const before = scripts.length;
  await mainNav(page).getByRole("link", { name: "チャット" }).click();
  await expect(page).toHaveURL(/\/chat$/);
  expect(pageCode(scripts.slice(before), "chat\\.index")).toEqual([]);
});

test("on a computer the map's code is fetched ahead too", async ({ page, me: _me }) => {
  test.skip(isPhone(page), "a phone fetches it ahead only on Wi-Fi, which a test cannot tell it");
  const scripts = scriptsOf(page);
  await page.goto("/me");
  await expect.poll(() => pageCode(scripts, MAP).length, { timeout: 20_000 }).toBe(1);
});

test("on a wide screen the rail holds the primary items, search and the bell, and search finds every place", async ({
  page,
  me: _me,
}) => {
  test.skip(isPhone(page), "phones use the hub page");
  await page.goto("/notes");
  const rail = mainNav(page);
  for (const name of ["マップ", "チャット", "ノート", "みる", "じぶん", "さがす", "お知らせ"])
    await expect(rail).toContainText(name);
  await expect(rail.getByRole("button", { name: "アプリ" })).toHaveCount(0);

  await rail.getByRole("button", { name: "さがす" }).click();
  const palette = page.getByRole("dialog", { name: "クイック検索" });
  await palette.getByRole("combobox").fill("あしあと");
  await palette.getByRole("option", { name: "あしあと マップ" }).click();
  await expect(page).toHaveURL(/\/map\?footprints=me$/);
  await expect(palette).toBeHidden();
  await expect(current(page)).toHaveAccessibleName("マップ");
});

test("a page that is left has no other way back while the next one loads", async ({
  page,
  me: _me,
  server,
}) => {
  test.skip(isPhone(page), "there this page leads back");
  await page.goto("/search");
  const head = page.locator("[data-page-header]");
  await expect(head).toBeVisible();
  const back = head.getByLabel("もどる");
  await expect(back).toBeHidden();
  await mainNav(page).getByRole("button", { name: "さがす" }).click();
  const palette = page.getByRole("dialog", { name: "クイック検索" });
  await palette.getByRole("combobox").fill("下書き");
  const next = palette.getByRole("option", { name: /^下書き/ }).first();
  await expect(next).toBeVisible();
  // The next page's code is on its way for as long as it takes to look.
  let asked = 0;
  let letGo = () => {};
  const held = new Promise<void>((resolve) => {
    letGo = resolve;
  });
  await server.route("**/*.js", async (route) => {
    asked++;
    await held;
    await route.fallback();
  });
  await next.click();
  await expect.poll(() => asked).toBeGreaterThan(0);
  await expect(page).not.toHaveURL(/\/search/);
  await expect(head.getByRole("heading", { level: 1 })).toHaveText("さがす");
  await expect(back).toBeHidden();
  letGo();
});

test("a toast on a phone leaves the page header and its controls free", async ({
  page,
  me: _me,
}) => {
  test.skip(!isPhone(page), "wide screens have room beside the header");
  await copiesOf(page);
  await page.goto("/friends");
  await page.getByRole("tab", { name: "招待" }).click();
  await page.getByRole("button", { name: "リンクをコピー" }).click();
  const shown = page.locator("[data-sonner-toast]", { hasText: "コピーしたよ！" });
  await expect(shown).toBeVisible();

  // Once it has slid in, it lies below the header (back, title, menu) and above the tab bar.
  const header = await page.locator("header").first().boundingBox();
  const bar = await mainNav(page).locator(":scope > div").boundingBox();
  await expect(async () => {
    const box = await shown.boundingBox();
    expect(box?.y).toBeGreaterThan((header?.y ?? 0) + (header?.height ?? 0));
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(bar?.y ?? 0);
  }).toPass({ timeout: 5_000 });
});

for (const where of ["its words", "its edge"])
  test(`a mouse that takes a toast by ${where} swipes it away, and marks no text`, async ({
    page,
    request,
    me,
  }) => {
    // What is earned meanwhile is a toast too, and the stack makes room for it.
    await rpc(
      request,
      "tokuly.identity.v1.AccountService/UpdateSettings",
      { appearanceChange: { dopamineLevel: 1 } },
      me,
    );
    await copiesOf(page);
    await page.goto("/friends");
    await page.getByRole("tab", { name: "招待" }).click();
    await keepTheMouse(page);
    await page.getByRole("button", { name: "リンクをコピー" }).click();
    const toast = page.locator("[data-sonner-toast]", { hasText: "コピーしたよ！" });
    await atRest(toast);
    const from = (await toast.boundingBox())!;
    const words = (await toast.getByText("コピーしたよ！").boundingBox())!;
    const out = (await toast.getAttribute("data-y-position")) === "bottom" ? 1 : -1;
    const x = words.x + words.width / 2;
    // At the edge it goes out by, a hand is ahead of the toast, and over words of the page.
    const edge = out > 0 ? from.y + from.height - 4 : from.y + 4;
    const y = where === "its edge" ? edge : words.y + words.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + out * 60, { steps: 20 });
    await expect
      .poll(async () => Math.round((await toast.boundingBox())!.y - from.y))
      .toBe(out * 60);
    expect(await page.evaluate(() => getSelection()?.toString())).toBe("");
    // How it goes is there to see for a moment only: the page tells.
    await toast.evaluate((element) => {
      const gone = new Promise<string | undefined>((tell) =>
        new MutationObserver(() => {
          if (element.dataset.removed === "true") tell(element.dataset.swipeOut);
        }).observe(element, { attributeFilter: ["data-removed"] }),
      );
      Object.assign(window, { gone });
    });
    await page.mouse.up();
    expect(await page.evaluate(() => (window as unknown as { gone: Promise<string> }).gone)).toBe(
      "true",
    );
    await expect(toast).toHaveCount(0);
  });

test("a tap on a toast is for what lies under it", async ({ page, me: _me }) => {
  test.skip(!isPhone(page), "wide screens have their toasts beside the header");
  const copies = await copiesOf(page);
  // So short that the page scrolls.
  await page.setViewportSize({ width: 390, height: 540 });
  await page.goto("/friends");
  await page.getByRole("tab", { name: "招待" }).click();
  const copy = page.getByRole("button", { name: "リンクをコピー" });
  const toasts = page.locator("[data-sonner-toast]:not([data-removed=true])");
  const middle = async (part: Locator) => {
    const { x, y, width, height } = (await part.boundingBox())!;
    return { x: x + width / 2, y: y + height / 2 };
  };
  /** Copies, waits for the toast to stand still, and brings `under` below it. */
  const toastOver = async (under: Locator) => {
    await copy.click();
    await atRest(toasts.first());
    const [{ y: from }, { y }] = [await middle(under), await middle(toasts.first())];
    await under.evaluate((element, by) => {
      let scrolls = element.parentElement;
      while (scrolls && scrolls.scrollTop === 0) scrolls = scrolls.parentElement;
      scrolls?.scrollBy({ top: by, behavior: "instant" });
    }, from - y);
    expect(Math.abs((await middle(under)).y - y)).toBeLessThan(4);
    return { x: (await middle(under)).x, y };
  };

  // The button under it is pressed: it copies again.
  const at = await toastOver(copy);
  expect(copies).toHaveLength(1);
  await page.touchscreen.tap(at.x, at.y);
  await expect.poll(() => copies).toEqual(Array(2).fill(expect.stringContaining("http")));
  await expect(toasts).toHaveCount(0, { timeout: 15_000 });

  // A field under it is written in.
  await copy.click();
  await atRest(toasts.first());
  const box = (await toasts.first().boundingBox())!;
  await page.evaluate(({ x, y, width, height }) => {
    const field = document.createElement("input");
    field.dataset.testid = "under";
    field.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
    document.body.append(field);
  }, box);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByTestId("under")).toBeFocused();
  await page.getByTestId("under").evaluate((field) => field.remove());

  // Behind a sheet is only what closes it: a tap on a toast there leaves the sheet open.
  await copy.click();
  await createButton(page).click();
  const sheet = page.getByRole("dialog").or(page.getByRole("menu")).first();
  await atRest(sheet);
  await atRest(toasts.first());
  const over = await middle(toasts.first());
  await page.touchscreen.tap(over.x, over.y);
  await page.waitForTimeout(400);
  await expect(sheet).toBeVisible();
});

test("the settings are eight groups, and a group leads to its pages", async ({ page, me: _me }) => {
  await page.goto("/settings");
  const nav = page.getByRole("navigation", { name: "設定" });
  await expect(nav.locator(":scope > ul > li")).toHaveCount(8);
  await nav.getByRole("link", { name: /^プライバシーと安全/ }).click();
  await page
    .getByRole("navigation", { name: "設定" })
    .or(page.getByRole("main"))
    .getByRole("link", { name: /^コメントの管理/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/settings\/comments/);
  await expect(page.getByRole("heading", { level: 1, name: "コメントの管理" })).toBeVisible();
});

test("the recap a notification points at opens that month", async ({ page, me: _me }) => {
  await page.goto("/recap/2026-10");
  await expect(page).toHaveURL(/\/recap\?p=2026-10$/);
  // Something that is no month or year opens the recap of this month.
  await page.goto("/recap/soon");
  await expect(page).toHaveURL(/\/recap$/);
});

test("someone who signs up from a public page comes back to it", async ({ page, request }) => {
  const owner = await createAccount(request, "boxowner");
  const handle = `back_${Date.now().toString(36).slice(-6)}${Math.random().toString(36).slice(2, 5)}`;

  // A visitor of a question box goes to sign in, has no account, and makes one.
  await page.goto(`/q/${owner.handle}`);
  await page.getByRole("link", { name: "ログイン" }).first().click();
  await expect(page).toHaveURL(/\/login\?redirect=/);
  await page.getByRole("link", { name: "新しくはじめる" }).click();
  await expect(page).toHaveURL(/\/signup\?redirect=/);

  await page.getByLabel("なまえ").fill("もどる人");
  await page.getByLabel("ハンドル").fill(handle);
  await page.getByLabel("メールアドレス").fill(`${handle}@e2e.tokuly.test`);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByLabel("誕生日").fill("2000-04-02");
  await page.getByRole("checkbox").check();
  await page.locator('form button[type="submit"]').click();
  // The first run comes first (first-run.spec.ts); put off, the page they were headed for is there.
  await page.getByTestId("first-run-skip-all").click();

  // Back at the box they came from, inside the app now.
  await expect(page).toHaveURL(new RegExp(`/ask/u/${owner.handle}$`));
  await expect(mainNav(page)).toBeVisible();
});

test("what is typed while the sign-up page is still the server's HTML stays once its code arrives", async ({
  page,
  server,
}) => {
  const handle = `early_${Date.now().toString(36).slice(-6)}${Math.random().toString(36).slice(2, 5)}`;
  // The page's code is held back: the form on screen is what the server sent.
  let arrive = () => {};
  const held = new Promise<void>((resolve) => {
    arrive = resolve;
  });
  await server.route("**/assets/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/signup", { waitUntil: "commit" });
  await page.getByLabel("なまえ").fill("せっかちな人");
  await page.getByLabel("ハンドル").fill(handle.toUpperCase());
  await page.getByLabel("メールアドレス").fill(`${handle}@e2e.tokuly.test`);
  await page.getByRole("checkbox").check();

  arrive();
  // The form is alive (it asked whether the handle is free) and holds what was typed, the
  // handle lower-cased as when typed into the running page.
  await expect(page.getByText("このハンドルは使えるよ！")).toBeVisible();
  await expect(page.getByLabel("なまえ")).toHaveValue("せっかちな人");
  await expect(page.getByLabel("ハンドル")).toHaveValue(handle);
  await expect(page.getByLabel("メールアドレス")).toHaveValue(`${handle}@e2e.tokuly.test`);
  await expect(page.getByRole("checkbox")).toBeChecked();
  // And the form knows it: only what was never typed is called missing.
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByText("パスワードは8文字以上にしてね")).toBeVisible();
  await expect(page.getByText("なまえは1〜40文字で入力してね")).toHaveCount(0);
  await expect(page.getByText("利用規約への同意が必要だよ")).toHaveCount(0);
});

test("a page scrolled before its code arrives stays there, and a press held meanwhile counts", async ({
  page,
  server,
}) => {
  let arrive = () => {};
  const held = new Promise<void>((resolve) => {
    arrive = resolve;
  });
  await server.route("**/assets/*.js", async (route) => {
    await held;
    await route.continue();
  });
  // The router says when it has drawn the page for the first time.
  await page.addInitScript(() => {
    Object.defineProperty(window, "__TSR_ROUTER__", {
      configurable: true,
      set(router: AnyRouter) {
        Object.defineProperty(window, "__TSR_ROUTER__", { value: router, writable: true });
        queueMicrotask(() =>
          router.subscribe("onRendered", () =>
            document.documentElement.setAttribute("data-drawn", ""),
          ),
        );
      },
    });
  });
  // Low enough that the button is below the screen's foot at both widths.
  await page.setViewportSize({ width: page.viewportSize()?.width ?? 390, height: 500 });
  await page.goto("/signup", { waitUntil: "commit" });
  const submit = page.locator('form button[type="submit"]');
  await submit.hover();
  const place = () => page.evaluate(() => Math.round(window.scrollY));
  const at = await place();
  expect(at).toBeGreaterThan(0);

  await page.mouse.down();
  arrive();
  await expect(page.locator("html[data-drawn]")).toBeAttached();
  expect(await place()).toBe(at);
  await page.mouse.up();
  await expect(page.getByText("パスワードは8文字以上にしてね")).toBeVisible();

  // Loaded again, the page is where it was left.
  await submit.hover();
  const left = await place();
  expect(left).toBeGreaterThan(0);
  await page.reload();
  await expect(page.locator("html[data-drawn]")).toBeAttached();
  await expect.poll(place).toBe(left);
});

test("sign-up says what is wrong under each field, and puts the server's refusal under its field", async ({
  page,
  request,
}) => {
  const other = await createAccount(request, "mailtaken");
  const handle = `form_${Date.now().toString(36).slice(-6)}${Math.random().toString(36).slice(2, 5)}`;
  await page.goto("/signup");
  const submit = page.locator('form button[type="submit"]');

  // Nothing typed: every rule speaks at once, before anything is sent.
  await submit.click();
  for (const text of [
    "なまえは1〜40文字で入力してね",
    "ハンドルは3〜24文字の a-z、0-9、_、- で、最初は英数字にしてね",
    "メールアドレスの形式が正しくないよ",
    "パスワードは8文字以上にしてね",
    "誕生日を正しく入力してね",
    "利用規約への同意が必要だよ",
  ])
    await expect(page.getByText(text)).toBeVisible();
  await expect(page).toHaveURL(/\/signup$/);

  // Everything right by the rules, but the address belongs to someone already.
  await page.getByLabel("なまえ").fill("フォームの人");
  await page.getByLabel("ハンドル").fill(handle);
  await expect(page.getByText("このハンドルは使えるよ！")).toBeVisible();
  await page.getByLabel("メールアドレス").fill(other.email);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByLabel("誕生日").fill("2000-04-02");
  await page.getByRole("checkbox").check();
  await submit.click();
  const taken = page.getByText("このメールアドレスはすでに登録されているよ");
  await expect(taken).toBeVisible();
  // Only changing the address takes it away: leaving the field as it is keeps it.
  await page.getByLabel("メールアドレス").focus();
  await page.getByLabel("メールアドレス").blur();
  await expect(taken).toBeVisible();

  // Changing the address takes the refusal away; a free one signs up.
  await page.getByLabel("メールアドレス").fill(`${handle}@e2e.tokuly.test`);
  await expect(taken).toBeHidden();
  await submit.click();
  await expect(page.getByTestId("first-run")).toBeVisible();
  await expect(page).toHaveURL(/\/map$/);
});

test("signing in with a field left empty says which, before asking the server", async ({
  page,
}) => {
  await page.goto("/login");
  await page.locator('form button[type="submit"]').click();
  await expect(page.getByText("メールアドレスかハンドルを入れてね")).toBeVisible();
  await expect(page.getByText("パスワードを入れてね")).toBeVisible();
  // A wrong pair is the server's answer, under the form (it does not say which field).
  await page.getByLabel("メールアドレス または ハンドル").fill("nobody_here");
  await page.getByLabel("パスワード").fill("not a password");
  await page.locator('form button[type="submit"]').click();
  await expect(
    page.getByText("メールアドレス、ハンドル、またはパスワードがちがうよ"),
  ).toBeVisible();
});

test("signing in before the page's code arrives waits for it: checked, and nothing in the address", async ({
  page,
  server,
}) => {
  // The page's code is held back: the form on screen is what the server sent.
  let arrive = () => {};
  const held = new Promise<void>((resolve) => {
    arrive = resolve;
  });
  await server.route("**/assets/*.js", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/login", { waitUntil: "commit" });
  // The browser sending the form itself would load the page again, the password in its address.
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame())
      sent.push(request.url());
  });
  await page.getByLabel("パスワード").fill("not a password");
  await page.locator('form button[type="submit"]').click();

  arrive();
  // Once the code runs, the press is the form's: checked, and the missing field named.
  await expect(page.getByText("メールアドレスかハンドルを入れてね")).toBeVisible();
  await expect(page.getByText("パスワードを入れてね")).toHaveCount(0);
  await expect(page.getByLabel("パスワード")).toHaveValue("not a password");
  expect(sent).toEqual([]);
});

test("a redirect that would leave the app is ignored", async ({ page }) => {
  await page.goto("/signup?redirect=//example.com/");
  await expect(page).toHaveURL(/\/signup$/);
  await page.goto("/login?redirect=https://example.com/");
  await expect(page).toHaveURL(/\/login$/);
});

test("a page whose code cannot load says so inside the app, with the navigation, and loads when tried again", async ({
  page,
  me: _me,
  server,
}) => {
  await page.goto("/notifications");
  await expect(page.getByRole("heading", { level: 1, name: "お知らせ" })).toBeVisible();
  // The page's code fails to arrive, as when the connection drops right as it is opened.
  const letThrough = await failToLoadPage(server, "announcements.index.tsx");
  // The app also tries again by itself once the server answers its question for the build (`whenServed`). Here
  // that gets no answer: what loads the page is the press.
  await server.route("**/*", (route) =>
    route.request().method() === "HEAD" ? route.abort("internetdisconnected") : route.fallback(),
  );
  let navigations = 0;
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) navigations += 1;
  });

  await page
    .getByRole("navigation", { name: "お知らせのメニュー" })
    .getByRole("link", { name: "アップデート情報" })
    .click();
  await expect(page.getByRole("heading", { name: "うまくいかなかったよ" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "main" })).toBeVisible();
  expect(navigations).toBe(0);

  await letThrough();
  await page.getByRole("button", { name: "もう一度ためす" }).click();
  await expect(page).toHaveURL(/\/announcements$/);
  await expect(page.getByRole("heading", { level: 1, name: "お知らせ" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "うまくいかなかったよ" })).toHaveCount(0);
});

test("a page the server rendered is taken over as it is, its words loaded first", async ({
  page,
}) => {
  // React throws the server's page away (and says so) when the first render in the browser
  // differs from it: a screen that showed nothing while its strings were still loading did.
  const thrownAway: string[] = [];
  page.on("pageerror", (error) => thrownAway.push(`${page.url()}: ${error.message}`));
  for (const path of ["/login", "/signup"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // The browser has taken the page over once its code and strings have arrived.
    await page.waitForLoadState("networkidle");
  }
  expect(thrownAway).toEqual([]);
});
