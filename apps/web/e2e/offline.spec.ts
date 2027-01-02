import type { APIRequestContext, BrowserContext, Page, Route } from "@playwright/test";
import { standIn } from "./server";
import {
  type Account,
  answerSignOut,
  expect as baseExpect,
  befriend,
  createAccount,
  createSharingAccount,
  needs,
  PASSWORD,
  rpc,
  signInOnce,
  test,
} from "./support";

/**
 * What a person who opened Tokuly before finds without a connection, how it
 * catches up, and that nothing of an account stays once it left. Against the
 * production build: the development server has no service worker.
 */
test.describe.configure({ timeout: 150_000 });
const expect = baseExpect.configure({ timeout: 25_000 });

const NOTES = "tokuly.notes.v1.NoteService";
const MESSAGES = "tokuly.chat.v1.MessageService";

async function say(request: APIRequestContext, as: Account, conversationId: string, text: string) {
  const { message } = await rpc<{ message: { id: string } }>(
    request,
    `${MESSAGES}/SendMessage`,
    { conversationId, clientId: crypto.randomUUID(), text },
    as,
  );
  return message.id;
}

async function post(request: APIRequestContext, as: Account, text: string) {
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, as);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, as);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text },
    as,
  );
  return note.id;
}

/** A friend who talked, posted, and was in Shibuya a while ago. */
async function friendWithNews(request: APIRequestContext, me: Account, name: string) {
  const friend = await createSharingAccount(request, name);
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );
  const first = await say(request, friend, conversation.id, "駅ついた！");
  await say(request, friend, conversation.id, "ハチ公のとこにいるね");
  const note = await post(request, friend, "きょうの夕焼けやばい");
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    {
      samples: [
        {
          position: { lat: 35.66, lng: 139.7015 },
          accuracyMeters: 10,
          recordedAt: new Date(Date.now() - 45 * 60_000).toISOString(),
        },
      ],
    },
    friend,
  );
  return { friend, conversationId: conversation.id, first, note };
}

const row = (page: Page, conversationId: string) =>
  page.locator(`a[href^="/chat/${conversationId}"]`).first();
const pinOf = (page: Page, account: Account) =>
  page.locator(`[data-testid="friend-pin"][data-user-id="${account.userId}"]`);

/** Everything this browser holds of an account: the kept records as text. */
const kept = (page: Page): Promise<string> =>
  page.evaluate(
    () =>
      new Promise<string>((resolve, reject) => {
        const opening = indexedDB.open("tokuly-kept");
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const db = opening.result;
          if (!db.objectStoreNames.contains("kept")) {
            db.close();
            resolve("");
            return;
          }
          const all = db.transaction("kept").objectStore("kept").getAll();
          all.onsuccess = () => {
            db.close();
            resolve(all.result.length ? JSON.stringify(all.result) : "");
          };
        };
      }),
  );

/** Waits until `text` is in what is kept of the account: a change is written a few seconds later. */
const isKept = (page: Page, text: string) =>
  expect
    .poll(async () => (await kept(page)).includes(text), { message: `${text} is kept` })
    .toBe(true);

/** Waits until the app itself is stored: its document, and then the files the page has loaded. */
const appIsKept = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(async () => {
        const named = async (start: string) => {
          const name = (await caches.keys()).find((name) => name.startsWith(start));
          return name ? (await (await caches.open(name)).keys()).map(({ url }) => url) : [];
        };
        const files = new Set(await named("tokuly-assets-"));
        return (
          (await named("tokuly-app-")).length === 1 &&
          performance
            .getEntriesByType("resource")
            .filter(({ name }) => /\/assets\/.+-[\w-]{8,}\.[a-z0-9]+$/i.test(name))
            .every(({ name }) => files.has(name))
        );
      }),
    )
    .toBe(true);

/** Leaves the browser nothing but what the app keeps itself: its own cache of files may be emptied at any time. */
async function onlyWhatIsKept(page: Page) {
  const devtools = await page.context().newCDPSession(page);
  await devtools.send("Network.clearBrowserCache");
  // While it is open, the pages that come think that they are online.
  await devtools.detach();
}

/** Looks at the chats, a conversation, the timeline and the map with a connection, as on any day. */
async function lookAround(page: Page, conversationId: string, friend: Account) {
  await page.goto("/chat");
  await row(page, conversationId).click();
  await expect(page.getByTestId("message-list")).toContainText("ハチ公のとこにいるね");
  await isKept(page, "駅ついた！");
  await page.goto("/notes");
  await expect(page.getByText("きょうの夕焼けやばい")).toBeVisible();
  await isKept(page, "きょうの夕焼けやばい");
  await page.goto("/map");
  await expect(pinOf(page, friend)).toBeVisible();
  await isKept(page, "lastPins");
  await appIsKept(page);
}

test("without a connection the app opens with what was last seen, and catches up", async ({
  page,
  context,
  request,
  me,
}) => {
  needs(page, "emptyBrowserCache");
  const { friend, conversationId, first, note } = await friendWithNews(request, me, "Aoi");
  await lookAround(page, conversationId, friend);
  await context.setOffline(true);
  // The map: where the friend was, marked with how long ago.
  await page.goto("/map");
  await expect(pinOf(page, friend)).toBeVisible();
  await expect(pinOf(page, friend)).toContainText(/分/);
  await expect(page.getByRole("status").filter({ hasText: "オフラインだよ" })).toBeVisible();
  // The chats and a conversation, by a tap and by its address, out of what the app keeps alone.
  await onlyWhatIsKept(page);
  await page.goto("/chat");
  await expect(row(page, conversationId)).toContainText("ハチ公のとこにいるね");
  await row(page, conversationId).click();
  await expect(page.getByTestId("message-list")).toContainText("駅ついた！");
  await page.reload();
  await expect(page.getByTestId("message-list")).toContainText("駅ついた！");
  await expect(page.getByTestId("message-list")).toContainText("ハチ公のとこにいるね");
  // The composer is there with them, not after every try to ask the server has failed.
  await expect(page.getByTestId("composer")).toBeVisible({ timeout: 2_500 });
  // The timeline.
  await page.goto("/notes");
  await expect(page.getByText("きょうの夕焼けやばい")).toBeVisible();
  // The notices, which nobody opened before: the page is there with its words.
  await page.goto("/notifications");
  await expect(page.getByRole("heading", { name: "お知らせ", level: 1 })).toBeVisible();
  await page.goto("/notes");

  // Meanwhile a message was unsent, another came, a note went and another was posted.
  await rpc(request, `${MESSAGES}/DeleteMessage`, { messageId: first }, friend);
  await say(request, friend, conversationId, "先にカフェ入ってる");
  await rpc(request, `${NOTES}/DeleteNote`, { noteId: note }, friend);
  await post(request, friend, "カフェのプリン最高");

  await context.setOffline(false);
  await expect(page.getByText("カフェのプリン最高")).toBeVisible();
  await expect(page.getByText("きょうの夕焼けやばい")).toHaveCount(0);
  await page.goto(`/chat/${conversationId}`);
  await expect(page.getByTestId("message-list")).toContainText("先にカフェ入ってる");
  await expect(page.getByTestId("message-list")).not.toContainText("駅ついた！");
});

/**
 * What can be read or pressed on the page and where it is (the map's own pins, the picture of a short and what
 * floats up and down for show left out, and what a count says), and which of it the offline line lies over.
 */
const placed = (page: Page) =>
  page.evaluate(async () => {
    // What is on its way in (a place's name on the map) is where it goes.
    // The typeface too: words are a pixel wider or narrower in the one that stands in for it.
    await document.fonts.ready;
    const ending = document
      .getAnimations()
      .filter((each) => each.effect?.getComputedTiming().endTime !== Number.POSITIVE_INFINITY);
    await Promise.allSettled(ending.map((each) => each.finished));
    const line = [...document.querySelectorAll('[data-testid="offline-line"]')].find((each) =>
      each.checkVisibility(),
    );
    const at = line?.getBoundingClientRect();
    const places: string[] = [];
    const covered: string[] = [];
    const add = (name: string, box: DOMRect, drawn: { top: number; bottom: number } = box) => {
      places.push(`${name} @ ${[box.x, box.y, box.width, box.height].map(Math.round).join(" ")}`);
      const across = at && box.x < at.right && box.right > at.x;
      if (across && Math.ceil(drawn.top) < at.bottom && Math.floor(drawn.bottom) > at.y)
        covered.push(name);
    };
    const shown = (element: Element) =>
      !line?.contains(element) &&
      !element.closest(".maplibregl-canvas-container, [data-surface], .sr-only, .animate-float") &&
      element.checkVisibility();
    // A count is news (somebody wrote, somebody liked it): it may change at any time, in its place.
    const isCount = (text: Node) => /^\d[\d,.]*[万億+]?$/.test(text.textContent?.trim() ?? "");
    const wordsOf = (control: Element) => {
      const texts = document.createTreeWalker(control, NodeFilter.SHOW_TEXT);
      let words = "";
      while (texts.nextNode())
        if (!isCount(texts.currentNode)) words += texts.currentNode.textContent;
      return words;
    };
    for (const control of document.querySelectorAll("button, a, [role=tab]"))
      if (shown(control))
        add(
          `<${control.getAttribute("aria-label") ?? wordsOf(control)}>`,
          control.getBoundingClientRect(),
          // The line may be part of it: a conversation's name and state open its details.
          line && control.contains(line) ? { top: 0, bottom: 0 } : undefined,
        );
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const text = texts.currentNode;
      const parent = text.parentElement;
      if (!parent || !text.textContent?.trim() || !shown(parent)) continue;
      if (isCount(text)) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      // A font's box is taller than what it draws, which is about its size.
      const box = range.getBoundingClientRect();
      const rows = range.getClientRects().length || 1;
      const spare = Math.max(
        0,
        (box.height / rows - Number.parseFloat(getComputedStyle(parent).fontSize)) / 2,
      );
      // What the line takes the place of is hidden, and keeps its room.
      const hidden = getComputedStyle(parent).visibility === "hidden";
      add(
        text.textContent,
        box,
        hidden ? { top: 0, bottom: 0 } : { top: box.top + spare, bottom: box.bottom - spare },
      );
    }
    return { places, covered };
  });

test("the offline line covers nothing, and nothing moves when the connection goes and comes back", async ({
  page,
  context,
  request,
  me,
}) => {
  const { friend, conversationId } = await friendWithNews(request, me, "Aoi");
  // The first friend earns a badge a moment later, which is told on whatever page is open.
  await expect
    .poll(async () =>
      JSON.stringify(
        await rpc(
          request,
          "tokuly.quest.v1.BadgeService/ListUserBadges",
          { userId: me.userId },
          me,
        ),
      ),
    )
    .toContain('"first_friend"');
  for (const path of [
    "/chat",
    `/chat/${conversationId}`,
    "/notes",
    "/settings",
    "/me",
    `/u/${friend.handle}`,
    "/shorts",
    "/map",
  ]) {
    await test.step(path, async () => {
      await page.goto(path);
      const line = page.getByTestId("offline-line").filter({ visible: true });
      await expect(
        page.locator("main button, main a").filter({ visible: true }).first(),
      ).toBeVisible();
      await expect(
        page.locator("[aria-busy=true], main .animate-pulse").filter({ visible: true }),
      ).toHaveCount(0);
      // A talk is hidden until its newest message is in its place, however long that takes.
      if (path === `/chat/${conversationId}`)
        await expect(page.locator('[data-testid="message-list"][data-ready]')).toBeVisible();
      // Still: read twice the same.
      let before = await placed(page);
      await expect
        .poll(
          async () => {
            const last = before.places.join("\n");
            before = await placed(page);
            return before.places.join("\n") === last;
          },
          { intervals: [700] },
        )
        .toBe(true);

      await context.setOffline(true);
      await expect(line.first()).toBeVisible();
      const without = await placed(page);
      expect(without.covered, "under the line").toEqual([]);
      const moved = (now: { places: string[] }) =>
        before.places.filter((place) => !now.places.includes(place));
      expect(moved(without), "moved without a connection").toEqual([]);
      await context.setOffline(false);
      await expect(line).toHaveCount(0);
      expect(moved(await placed(page)), "moved when it came back").toEqual([]);
    });
  }
  // A screen reader hears it.
  const said = page.getByRole("status").filter({ hasText: "オフラインだよ" });
  await expect(said).toHaveCount(0);
  await context.setOffline(true);
  await expect(said).toHaveCount(1);
});

test("what was never read says offline, not that something went wrong, and comes by itself", async ({
  page,
  context,
  request,
  me,
}) => {
  needs(page, "emptyBrowserCache");
  const { friend, conversationId } = await friendWithNews(request, me, "Mio");
  const other = await createSharingAccount(request, "Rin");
  await befriend(request, me, other);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: other.userId },
    me,
  );
  await say(request, other, conversation.id, "はじめまして");
  await lookAround(page, conversationId, friend);
  await onlyWhatIsKept(page);
  await context.setOffline(true);

  const main = page.getByRole("main").last();
  const wrong = page.getByText(/通信できなかった|うまくいかなかった|読み込めなかった/);
  const saysOffline = async () => {
    await expect(main.getByText("電波が戻ったら、ひとりでに出てくるよ").first()).toBeVisible();
    await expect(wrong).toHaveCount(0);
  };
  // A page whose code never arrived.
  await page.goto("/map");
  await page
    .getByRole("navigation", { name: "main" })
    .getByRole("link", { name: "じぶん", exact: true })
    .click();
  await saysOffline();
  // The notices, and a talk that was never opened.
  await page.goto("/notifications");
  await saysOffline();
  await page.goto(`/chat/${conversation.id}`);
  await saysOffline();

  await context.setOffline(false);
  await expect(page.getByTestId("message-list")).toContainText("はじめまして");
});

test("a page that was open when the connection went says the same as one opened without it", async ({
  page,
  context,
  request,
  me,
}) => {
  // The test holds what the page asks for, which it cannot once a worker has the page.
  await standIn(page);
  await friendWithNews(request, me, "Nao");
  const main = page.getByRole("main").last();
  const comesByItself = main.getByText("電波が戻ったら、ひとりでに出てくるよ").first();
  const waits = main.locator("[aria-busy=true], .animate-pulse").filter({ visible: true });
  // The code of the pages that are gone to below is here: only what they read is missing.
  for (const path of ["/notes/lists", "/notes"]) {
    await page.goto(path);
    await expect(waits).toHaveCount(0);
  }
  // The timeline is on its way when the connection goes, and is lost with it.
  const underWay: Route[] = [];
  await context.route("**/tokuly.notes.v1.*/**", (route) => void underWay.push(route));
  await page.goto("/notes");
  await expect(waits.first()).toBeVisible();
  await context.setOffline(true);
  for (const read of underWay) await read.abort("internetdisconnected");
  await context.unroute("**/tokuly.notes.v1.*/**");
  await expect(comesByItself).toBeVisible();
  await expect(waits).toHaveCount(0);
  // A page gone to from there.
  await main.getByRole("link", { name: "リスト", exact: true }).click();
  await expect(page).toHaveURL(/\/notes\/lists/);
  await expect(comesByItself).toBeVisible();
  await expect(waits).toHaveCount(0);

  await context.setOffline(false);
  await expect(comesByItself).toHaveCount(0);
  await page.goBack();
  await expect(page.getByText("きょうの夕焼けやばい")).toBeVisible();
});

test("a conversation read offline takes the changes in place once the connection is back", async ({
  page,
  context,
  request,
  me,
}) => {
  const { friend, conversationId, first } = await friendWithNews(request, me, "Ren");
  await lookAround(page, conversationId, friend);
  await context.setOffline(true);
  await page.goto(`/chat/${conversationId}`);
  const list = page.getByTestId("message-list");
  await expect(list).toContainText("駅ついた！");
  await rpc(request, `${MESSAGES}/DeleteMessage`, { messageId: first }, friend);
  await say(request, friend, conversationId, "先にカフェ入ってる");
  await context.setOffline(false);
  await expect(list).toContainText("先にカフェ入ってる");
  await expect(list).not.toContainText("駅ついた！");
  await expect(list).toContainText("ハチ公のとこにいるね");
});

for (const unread of [false, true])
  test(`what was last seen stays when the server answers with errors${unread ? ", also of a conversation known only from the list" : ""}`, async ({
    page,
    context,
    request,
    me,
  }) => {
    needs(page, "askedByWorker");
    const { friend, conversationId } = await friendWithNews(request, me, "Mio");
    // Left before its own read was answered: its messages are kept, and its row in the list.
    if (unread)
      await context.route("**/tokuly.chat.v1.ConversationService/GetConversation", () => {});
    await lookAround(page, conversationId, friend);
    let refused = 0;
    await context.route("**/api/**", (route) => {
      refused += 1;
      return route.fulfill({ status: 503, body: "" });
    });
    await page.goto(`/chat/${conversationId}`);
    const list = page.getByTestId("message-list");
    await expect(list).toContainText("ハチ公のとこにいるね");
    // Long enough for the reads and their retries to have failed.
    await page.waitForTimeout(10_000);
    expect(refused).toBeGreaterThan(3);
    await expect(list).toContainText("ハチ公のとこにいるね");
    await context.unroute("**/api/**");
    await say(request, friend, conversationId, "先にカフェ入ってる");
    await page.reload();
    await expect(list).toContainText("先にカフェ入ってる");
  });

/** What a page load shows while nothing answers. */
async function offlineAt(page: Page, context: BrowserContext, path: string) {
  await context.setOffline(true);
  await page.goto(path);
}

test("after a sign-out nothing of the account is left on the device", async ({
  page,
  context,
  request,
}) => {
  needs(page, "offlineWorker");
  const me = await createAccount(request, "leaver");
  await signInOnce(page, me);
  const { friend, conversationId } = await friendWithNews(request, me, "Sora");
  await lookAround(page, conversationId, friend);

  await page.goto("/settings");
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  await page.waitForURL(/\/(login)?(\?.*)?$/);
  // The next screen waits two seconds for it, then it goes on (`forgetKept`).
  await expect.poll(() => kept(page)).toBe("");
  await offlineAt(page, context, `/chat/${conversationId}`);
  await expect(page.getByRole("heading", { name: "オフラインみたい…" })).toBeVisible();
  await expect(page.getByText("ハチ公のとこにいるね")).toHaveCount(0);
});

test("a session ended from another device leaves nothing either", async ({ page, request }) => {
  const me = await createAccount(request, "ended");
  await signInOnce(page, me);
  const { friend, conversationId } = await friendWithNews(request, me, "Hina");
  await lookAround(page, conversationId, friend);
  await page.goto("about:blank");
  await rpc(request, "tokuly.identity.v1.AuthService/SignOut", { allSessions: true }, me);
  await page.goto("/map");
  await page.waitForURL(/\/login/);
  await expect.poll(() => kept(page)).toBe("");
});

test("another account of the browser sees nothing of the one before, not for a frame", async ({
  page,
  context,
  request,
  me,
}) => {
  const { friend, conversationId } = await friendWithNews(request, me, "Yuzu");
  await lookAround(page, conversationId, friend);
  const second = await createAccount(request, "ura");

  // Every text any page draws from here on.
  const drawn: string[] = [];
  await page.exposeFunction("drew", (text: string) => void drawn.push(text));
  await page.addInitScript(() => {
    const tell = () =>
      (window as unknown as { drew(text: string): void }).drew(
        document.body?.textContent.replace(/\s+/g, " ") ?? "",
      );
    new MutationObserver(tell).observe(document, { childList: true, subtree: true });
  });
  await page.goto("/login?add=true", { waitUntil: "networkidle" });
  await page.getByLabel("メールアドレス または ハンドル").fill(second.handle);
  await page.getByLabel("パスワード").fill(PASSWORD);
  await page.getByRole("button", { name: "ログイン", exact: true }).click();
  await page.waitForURL("**/map");
  await page.goto("/chat");
  await expect(page.getByRole("navigation", { name: "main" })).toBeVisible();
  await isKept(page, second.handle);
  expect((await kept(page)).includes(friend.handle)).toBe(false);

  await appIsKept(page);
  await offlineAt(page, context, "/chat");
  await expect(page.getByRole("navigation", { name: "main" })).toBeVisible();
  await offlineAt(page, context, "/map");
  await expect(page.getByRole("navigation", { name: "main" })).toBeVisible();
  expect(drawn.length).toBeGreaterThan(5);
  for (const text of drawn)
    for (const theirs of ["ハチ公のとこにいるね", "Yuzu", friend.handle])
      expect(text).not.toContain(theirs);
});

test("a browser that threw its storage away starts as if it had none", async ({
  page,
  context,
  request,
  me,
}) => {
  const { friend, conversationId } = await friendWithNews(request, me, "Kai");
  await lookAround(page, conversationId, friend);
  await page.goto("/offline.html");
  await page.evaluate(async () => {
    indexedDB.deleteDatabase("tokuly-kept");
    for (const name of await caches.keys()) await caches.delete(name);
  });
  await page.goto("/chat");
  await expect(row(page, conversationId)).toContainText("ハチ公のとこにいるね");
  await isKept(page, "ハチ公のとこにいるね");
  await appIsKept(page);
  await offlineAt(page, context, "/chat");
  await expect(row(page, conversationId)).toContainText("ハチ公のとこにいるね");
});
