import type { APIRequestContext, BrowserContext, Page } from "@playwright/test";
import {
  type Account,
  expect as baseExpect,
  befriend,
  createAccount,
  PASSWORD,
  rpc,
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
  const friend = await createAccount(request, name);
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

/** Waits until the app itself is stored. */
const appIsKept = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(async () => (await (await caches.open("tokuly-app-v1")).keys()).length),
    )
    .toBe(1);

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
  const { friend, conversationId, first, note } = await friendWithNews(request, me, "Aoi");
  await lookAround(page, conversationId, friend);

  await context.setOffline(true);
  // The map: where the friend was, marked with how long ago.
  await page.goto("/map");
  await expect(pinOf(page, friend)).toBeVisible();
  await expect(pinOf(page, friend)).toContainText(/分/);
  await expect(page.getByRole("status").filter({ hasText: "オフラインだよ" })).toBeVisible();
  // The chats and a conversation, by a tap and by its address.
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

test("what was last seen stays when the server answers with errors", async ({
  page,
  context,
  request,
  me,
}) => {
  const { friend, conversationId } = await friendWithNews(request, me, "Mio");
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

/** Signs the browser in once: a later page load finds what the app itself left. */
async function signInOnce(page: Page, account: Account) {
  const response = await page.request.post("/api/tokuly.identity.v1.AuthService/SignIn", {
    data: { identifier: account.handle, password: PASSWORD },
    headers: { "content-type": "application/json", "x-tokuly-client": "web" },
  });
  expect(response.ok()).toBeTruthy();
  await page.goto("/login");
  await page.evaluate(() => window.localStorage.setItem("tokuly.signedIn", "1"));
}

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
  const me = await createAccount(request, "leaver");
  await signInOnce(page, me);
  const { friend, conversationId } = await friendWithNews(request, me, "Sora");
  await lookAround(page, conversationId, friend);

  await page.goto("/settings");
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await page.waitForURL(/\/(login)?(\?.*)?$/);
  expect(await kept(page)).toBe("");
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
