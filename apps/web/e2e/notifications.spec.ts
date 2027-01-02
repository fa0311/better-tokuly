import { createECDH, randomBytes } from "node:crypto";
import { fromBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Locator, Page, Worker } from "@playwright/test";
import { notify } from "@tokuly/api";
import { tabTo } from "./keyboard";
import { promptReached } from "./moment-prompt";
import { postMoment } from "./moments";
import { noteOf } from "./notes";
import { discPicture, uploadPicture } from "./pictures";
import { live, watchRealtime } from "./races";
import {
  type Account,
  atRest,
  expect as baseExpect,
  befriend,
  copiesOf,
  createAccount,
  failToLoadPart,
  howToAllow,
  keepTheMouse,
  needs,
  pressInToast,
  rpc,
  signInAs,
  swipeAcross,
  test,
} from "./support";

// These tests share a machine with many other builds and browsers: a cold page
// or a busy API can take a while to answer. Waiting longer costs nothing when
// things are quick.
const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 90_000 });
test.beforeEach(({ page }) => watchRealtime(page));

const INBOX = "tokuly.notify.v1.InboxService";
const PREFERENCES = "tokuly.notify.v1.PreferencesService";
const PUSH = "tokuly.notify.v1.PushService";

// ── Arranging and checking through the API ──────────────────────────

/** An inbox entry as the JSON API returns it (unset fields are left out). */
interface Entry {
  id: string;
  kind: string;
  title: string;
  body: string;
  path: string;
  read?: boolean;
  groupCount: number;
  actor?: { handle: string };
}

async function inboxOf(request: APIRequestContext, as: Account): Promise<Entry[]> {
  return (
    (await rpc<{ notifications?: Entry[] }>(request, `${INBOX}/ListNotifications`, {}, as))
      .notifications ?? []
  );
}

async function unreadOf(request: APIRequestContext, as: Account): Promise<number> {
  return (
    (await rpc<{ unread?: { total?: number } }>(request, `${INBOX}/GetUnreadCount`, {}, as)).unread
      ?.total ?? 0
  );
}

/** Notifications are produced from events, a moment after the action that caused them. */
async function expectUnread(request: APIRequestContext, as: Account, count: number): Promise<void> {
  await expect.poll(() => unreadOf(request, as), { timeout: 20_000 }).toBe(count);
}

/** A new account called `name` sends `to` a friend request: one "ともだちリクエスト" entry in `to`'s inbox. */
async function friendRequestFrom(
  request: APIRequestContext,
  name: string,
  to: Account,
): Promise<Account> {
  const sender = await createAccount(request, name);
  await rpc(
    request,
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: to.userId },
    sender,
  );
  return sender;
}

/**
 * Today's first visit earns XP, and a toast says so seconds later: among the toasts a test counts and places it would
 * be one more, in front of the one the finger is meant for. At a low ドパガキ度 only the quest pages say it.
 */
async function withoutXpToasts(request: APIRequestContext, me: Account): Promise<void> {
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { appearanceChange: { dopamineLevel: 1 } },
    me,
  );
}

/** Two friend requests for `me`, from "haru" (older) and "sora" (newer), both arrived. */
async function twoRequests(
  request: APIRequestContext,
  me: Account,
): Promise<{ haru: Account; sora: Account }> {
  const haru = await friendRequestFrom(request, "haru", me);
  await expectUnread(request, me, 1);
  const sora = await friendRequestFrom(request, "sora", me);
  await expectUnread(request, me, 2);
  return { haru, sora };
}

async function markReadThroughApi(
  request: APIRequestContext,
  me: Account,
  from: Account,
): Promise<void> {
  const entry = (await inboxOf(request, me)).find(
    (candidate) => candidate.actor?.handle === from.handle,
  );
  await rpc(request, `${INBOX}/MarkRead`, { ids: { ids: [entry?.id] } }, me);
}

interface Preferences {
  categories: { category: string; inbox?: boolean; push?: boolean }[];
  quietHours?: { enabled?: boolean; startMinute?: number; endMinute?: number };
  pushPause?: { paused?: boolean; until?: string };
  timeZone: string;
  pushPreview?: string;
}

async function preferencesOf(request: APIRequestContext, as: Account): Promise<Preferences> {
  return (await rpc<{ preferences: Preferences }>(request, `${PREFERENCES}/GetPreferences`, {}, as))
    .preferences;
}

async function devicesOf(
  request: APIRequestContext,
  as: Account,
): Promise<{ deviceName: string; locale: string }[]> {
  return (
    (
      await rpc<{ devices?: { deviceName: string; locale: string }[] }>(
        request,
        `${PUSH}/ListDevices`,
        {},
        as,
      )
    ).devices ?? []
  );
}

// ── Finding things on the page ──────────────────────────────────────

/** The inbox entry (or any list row) containing `text`. */
const row = (page: Page, text: string | RegExp): Locator =>
  page.getByRole("listitem").filter({ hasText: text });

/** The unread counter on the navigation: on the bell (rail) or on "じぶん" (phone tab bar). */
const navBadge = (page: Page): Locator =>
  page.getByRole("navigation", { name: "main" }).getByText(/^\d+\+?$/);

const toasts = (page: Page): Locator => page.locator("[data-sonner-toast]");

/**
 * Headless Chrome has no push service: subscribing fails. The browser's half
 * is played by a stand-in subscription with well-formed keys, whose endpoint
 * is on a push host the server accepts but that does not exist, so the
 * registration is real and nothing is ever delivered anywhere.
 */
async function fakePushService(page: Page): Promise<void> {
  const ecdh = createECDH("prime256v1");
  ecdh.generateKeys();
  const fake = {
    endpoint: `https://e2e-${randomBytes(6).toString("hex")}.invalid.notify.windows.com/w/?token=${randomBytes(12).toString("hex")}`,
    keys: {
      p256dh: ecdh.getPublicKey().toString("base64url"),
      auth: randomBytes(16).toString("base64url"),
    },
  };
  await page.addInitScript((subscription) => {
    const STORE = "e2e.push.serverKey";
    const bytes = (base64url: string) =>
      Uint8Array.from(atob(base64url.replace(/-/g, "+").replace(/_/g, "/")), (char) =>
        char.charCodeAt(0),
      ).buffer;
    const make = (serverKey: number[]) =>
      ({
        endpoint: subscription.endpoint,
        expirationTime: null,
        options: { userVisibleOnly: true, applicationServerKey: new Uint8Array(serverKey).buffer },
        getKey: (name: "p256dh" | "auth") => bytes(subscription.keys[name]),
        toJSON: () => ({
          endpoint: subscription.endpoint,
          expirationTime: null,
          keys: subscription.keys,
        }),
        unsubscribe: async () => {
          window.localStorage.removeItem(STORE);
          return true;
        },
      }) as unknown as PushSubscription;
    PushManager.prototype.subscribe = async (options) => {
      const serverKey = Array.from(new Uint8Array(options?.applicationServerKey as ArrayBuffer));
      window.localStorage.setItem(STORE, JSON.stringify(serverKey));
      return make(serverKey);
    };
    PushManager.prototype.getSubscription = async () => {
      const stored = window.localStorage.getItem(STORE);
      return stored ? make(JSON.parse(stored) as number[]) : null;
    };
  }, fake);
}

// ── Inbox ───────────────────────────────────────────────────────────

test("the inbox shows who did what, newest first, and the navigation counts what is unread", async ({
  page,
  request,
  me,
}) => {
  await twoRequests(request, me);

  await page.goto("/notifications");
  await expect(page.getByRole("heading", { name: "お知らせ", exact: true })).toBeVisible();
  const rows = row(page, "ともだちリクエストが届いたよ");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText("soraさんからともだちリクエストが届いたよ");
  await expect(rows.nth(1)).toContainText("haruさんからともだちリクエストが届いたよ");
  await expect(rows.nth(0).getByText("未読", { exact: true })).toBeAttached();
  await expect(page.getByRole("heading", { name: "今日" })).toBeVisible();

  await expect(navBadge(page)).toHaveText("2");
  await expect(page.getByRole("tab", { name: /未読/ })).toContainText("2");
  await expect(page.getByRole("tab", { name: /ともだち/ })).toContainText("2");
});

test("what is unread is marked beside the first line, however long the name is", async ({
  page,
  request,
  me,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const friend = await createAccount(request, "Wolfeschlegelsteinhausenbergerdorff");
  await befriend(request, me, friend);
  const noteId = await noteOf(request, me, "きょうの夕焼けすごい");
  await rpc(request, "tokuly.notes.v1.NoteService/LikeNote", { noteId }, friend);
  const title = "Wolfeschlegelsteinhausenbergerdorffさんがいいねしたよ！";
  await expect
    .poll(async () => (await inboxOf(request, me)).map((entry) => entry.title))
    .toContain(title);

  await page.goto("/notifications");
  const entry = row(page, title);
  const unread = entry.getByText("未読", { exact: true });
  await expect(unread).toBeAttached();
  const beside = await unread.evaluate((words) => {
    const dot = words.parentElement as Element;
    const line = document.createRange();
    line.setStartAfter(dot);
    line.setEndAfter(dot.parentElement?.lastChild as ChildNode);
    const [name] = line.getClientRects();
    const mark = dot.getBoundingClientRect();
    if (!name) return false;
    return mark.top >= name.top && mark.bottom <= name.bottom && mark.right <= name.left;
  });
  expect(beside).toBe(true);
});

for (const locale of ["ja-JP", "en-US"])
  test.describe(`on a narrow phone, ${locale}`, () => {
    test.use({ locale, viewport: { width: 360, height: 740 } });

    test("a long name in a notification breaks, and nothing is cut beside it", async ({
      page,
      request,
      me,
    }) => {
      // One notification has the name in its title, the other in what it says.
      const friend = await createAccount(request, "Wolfeschlegelsteinhausenbergerdorff");
      await befriend(request, me, friend);
      const noteId = await noteOf(request, me, "きょうの夕焼けすごい");
      await rpc(request, "tokuly.notes.v1.NoteService/LikeNote", { noteId }, friend);
      await expect.poll(async () => (await inboxOf(request, me)).length).toBeGreaterThan(1);

      await page.goto("/notifications");
      const named = row(page, "Wolfeschlegelsteinhausenbergerdorff");
      await expect(named).toHaveCount(2);
      for (const entry of await named.all())
        expect(
          await entry.evaluate((element) => {
            const words = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
            const cut: string[] = [];
            while (words.nextNode()) {
              const text = words.currentNode;
              let box = text.parentElement;
              while (box !== element && box && getComputedStyle(box).overflow === "visible")
                box = box.parentElement;
              const edge = (box ?? element).getBoundingClientRect();
              // Words for a screen reader alone are in a box of one pixel, which cuts nothing anybody sees.
              if (edge.width <= 1) continue;
              const line = document.createRange();
              line.selectNodeContents(text);
              // The lines that are seen, each as far as it is drawn: what a clamp leaves out is under the edge.
              for (const { top, right } of line.getClientRects())
                if (top < edge.bottom - 1 && right > edge.right + 0.5)
                  cut.push(text.textContent ?? "");
            }
            return cut;
          }),
        ).toEqual([]);
    });
  });

test("an empty inbox says so and points to finding friends", async ({ page, me: _me }) => {
  await page.goto("/notifications");
  await expect(page.getByText("お知らせはまだないよ")).toBeVisible();
  await expect(page.getByRole("link", { name: "ともだちをさがす" })).toHaveAttribute(
    "href",
    "/friends?tab=find",
  );
  await expect(navBadge(page)).toHaveCount(0);
});

test("opening an entry marks it read and goes where it points", async ({ page, request, me }) => {
  const haru = await friendRequestFrom(request, "haru", me);
  await expectUnread(request, me, 1);

  await page.goto("/notifications");
  await row(page, "haruさんから").getByRole("link").click();
  await expect(page).toHaveURL(new RegExp(`/u/${haru.handle}$`));
  await expectUnread(request, me, 0);
  await expect(navBadge(page)).toHaveCount(0);

  await page.goBack();
  await expect(row(page, "haruさんから")).toBeVisible();
  await expect(row(page, "haruさんから").getByText("未読", { exact: true })).toHaveCount(0);
});

test("a selfie reaction on my moment arrives in the inbox and opens the moment", async ({
  page,
  request,
  me,
}) => {
  const aoi = await createAccount(request, "aoi");
  await befriend(request, me, aoi);
  promptReached([me, aoi]);
  const moment = await postMoment(request, me);
  await postMoment(request, aoi, { color: [40, 160, 220] });
  const selfie = await uploadPicture(
    request,
    aoi,
    discPicture("selfie.png", [250, 200, 60]),
    "ASSET_PURPOSE_REALMOJI",
  );
  const REACTIONS = "tokuly.moments.v1.MomentReactionService";
  await rpc(
    request,
    `${REACTIONS}/SetRealmoji`,
    { emoji: "REALMOJI_EMOJI_SMILE", assetId: selfie },
    aoi,
  );
  await rpc(
    request,
    `${REACTIONS}/React`,
    { momentId: moment, realmoji: "REALMOJI_EMOJI_SMILE" },
    aoi,
  );
  await expect
    .poll(async () => (await inboxOf(request, me)).map((entry) => entry.title))
    .toContain("aoiさんがリアクションしたよ！");

  await page.goto("/notifications");
  await row(page, "aoiさんがリアクションしたよ！").getByRole("link").click();
  await expect(page).toHaveURL(new RegExp(`/moments/${moment}$`));
  await expect(page.getByTestId("moment-reaction-list").getByText("aoi")).toBeVisible();
});

test("a new notification pops up as a toast wherever you are, and the toast opens it", async ({
  page,
  request,
  me,
}) => {
  await page.goto("/me");
  await live(page);
  const haru = await friendRequestFrom(request, "haru", me);

  const toast = toasts(page).filter({ hasText: "haruさんからともだちリクエストが届いたよ" });
  await expect(toast).toBeVisible();
  await expect(navBadge(page)).toHaveText("1");

  await pressInToast(toast.getByRole("button", { name: /ともだちリクエスト/ }));
  await expect(page).toHaveURL(new RegExp(`/u/${haru.handle}$`));
  await expectUnread(request, me, 0);
  await expect(navBadge(page)).toHaveCount(0);
});

test("over a phone's keyboard a toast keeps off the field typed in, and stays when the form scrolls", async ({
  page,
  request,
  me,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "wide screens have room beside a dialog");
  await withoutXpToasts(request, me);
  // What Chrome leaves of the page over Gboard with letters.
  await page.setViewportSize({ width: 412, height: 474 });
  await page.goto("/school/timetable");
  await live(page);
  await page.getByRole("button", { name: "時間割をつくる" }).click();
  const sheet = page.getByRole("dialog");
  await atRest(sheet);
  const name = sheet.getByLabel("学期のなまえ");
  await name.click();
  // The form scrolled a little: the field is where a toast at the top would be.
  await name.evaluate((element) => {
    let scrolls = element.parentElement;
    while (scrolls && !/auto|scroll/.test(getComputedStyle(scrolls).overflowY))
      scrolls = scrolls.parentElement;
    scrolls?.scrollBy({ top: element.getBoundingClientRect().top - 70, behavior: "instant" });
  });
  const toast = toasts(page).filter({ hasText: "からともだちリクエストが届いたよ" });
  // One that comes while others show stands with them.
  await expect(toasts(page)).toHaveCount(0);

  await friendRequestFrom(request, "haru", me);
  await expect(toast).toBeVisible();
  await atRest(toast);
  const field = (await name.boundingBox())!;
  const said = (await toast.boundingBox())!;
  expect(field.y).toBeLessThan(80);
  expect(said.y).toBeGreaterThanOrEqual(field.y + field.height);
  expect(said.y + said.height).toBeLessThanOrEqual(474);

  // It was placed once: neither the form that scrolls nor the keyboard that goes moves it.
  await sheet.getByRole("switch").last().scrollIntoViewIfNeeded();
  expect((await name.boundingBox())!.y).toBeLessThan(field.y);
  expect((await toast.boundingBox())!.y).toBe(said.y);
  await name.evaluate((element: HTMLElement) => element.blur());
  await page.setViewportSize({ width: 412, height: 780 });
  expect((await toast.boundingBox())!.y).toBe(said.y);
});

test("what an area says itself is said once: an invitation to a study room", async ({
  page,
  request,
  me,
}) => {
  const haru = await createAccount(request, "haru");
  await befriend(request, haru, me);
  const { room } = await rpc<{ room: { id: string } }>(
    request,
    "tokuly.school.v1.StudyRoomService/CreateStudyRoom",
    { title: "テスト前", audience: "ROOM_AUDIENCE_INVITED" },
    haru,
  );
  await page.goto("/me");
  await live(page);
  // Every toast that is ever put up, those that went again too.
  await page.evaluate(() => {
    const said = new Map<Element, string>();
    Object.assign(window, { said });
    new MutationObserver(() => {
      for (const toast of document.querySelectorAll("[data-sonner-toast]"))
        said.set(toast, toast.textContent);
    }).observe(document.body, { childList: true, subtree: true });
  });
  await rpc(
    request,
    "tokuly.school.v1.StudyRoomService/InviteToStudyRoom",
    { roomId: room.id, userIds: [me.userId] },
    haru,
  );
  await expect(toasts(page).filter({ hasText: "haruさんが「テスト前」に招待" })).toBeVisible();
  // One that comes after it: by then the inbox entry of the invitation has long arrived.
  await expect
    .poll(async () => (await inboxOf(request, me)).map(({ kind }) => kind))
    .toContain("school.room_invite");
  await friendRequestFrom(request, "sora", me);
  await expect(toasts(page).filter({ hasText: "soraさんからともだちリクエスト" })).toBeVisible();
  const said = await page.evaluate(() => [
    ...(window as unknown as { said: Map<Element, string> }).said.values(),
  ]);
  expect(said.filter((words) => words.includes("招待"))).toHaveLength(1);
});

test("a toast whose opening code cannot load says so, stays, and opens when tapped again", async ({
  page,
  request,
  me,
  server,
}) => {
  // What opens a notification fails to arrive, neither ahead nor when it is tapped.
  const letThrough = await failToLoadPart(server, "notifications", "inbox-actions.ts");
  await page.goto("/me");
  await live(page);
  const haru = await friendRequestFrom(request, "haru", me);

  const toast = toasts(page).filter({ hasText: "haruさんからともだちリクエストが届いたよ" });
  await pressInToast(toast.getByRole("button", { name: /ともだちリクエスト/ }));
  await expect(
    toasts(page).filter({ hasText: "通信できなかったよ。接続を確認してね！" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/me$/);

  await letThrough();
  await pressInToast(toast.getByRole("button", { name: /ともだちリクエスト/ }));
  await expect(page).toHaveURL(new RegExp(`/u/${haru.handle}$`));
});

test("the open inbox updates by itself instead of showing a toast", async ({
  page,
  request,
  me,
}) => {
  await page.goto("/notifications");
  await expect(page.getByText("お知らせはまだないよ")).toBeVisible();
  await live(page);

  await friendRequestFrom(request, "haru", me);
  await expect(row(page, "haruさんからともだちリクエストが届いたよ")).toBeVisible();
  await expect(navBadge(page)).toHaveText("1");
  await expect(toasts(page)).toHaveCount(0);
});

test("a notice that arrives over others waits behind a word and moves none of them", async ({
  page,
  request,
  me,
}) => {
  await twoRequests(request, me);
  await page.goto("/notifications");
  const sora = row(page, "soraさんからともだちリクエストが届いたよ");
  const haru = row(page, "haruさんからともだちリクエストが届いたよ");
  await expect(haru).toBeVisible();
  await live(page);
  const places = async () => [await sora.boundingBox(), await haru.boundingBox()];
  const before = await places();
  await friendRequestFrom(request, "yui", me);
  // It is counted as it arrives.
  await expect(navBadge(page)).toHaveText("3");
  const arrived = page.getByTestId("inbox-arrived");
  await expect(arrived).toHaveText("新しいお知らせ 1件");
  const yui = row(page, "yuiさんからともだちリクエストが届いたよ");
  await expect(yui).toHaveCount(0);
  expect(await places()).toEqual(before);
  // It lies over no notice: each is pressed anywhere on it.
  const [pill, first] = [await arrived.boundingBox(), await sora.boundingBox()];
  expect((pill?.y ?? 0) + (pill?.height ?? 0)).toBeLessThanOrEqual(first?.y ?? 0);
  await arrived.click();
  await expect(yui).toBeInViewport();
  await expect(arrived).toHaveCount(0);
  expect((await yui.boundingBox())?.y).toBeLessThan((await sora.boundingBox())?.y ?? 0);
});

test("a page of the inbox read before a notification does not take the count back", async ({
  page,
  server,
  request,
  me,
}) => {
  // Every page of the inbox reaches the server at once; its answer, with the unread count it
  // carries, is kept from the page until the test lets it through, the newest first.
  let holding = true;
  const held: { unread: number; letThrough(): Promise<void> }[] = [];
  await server.route(`**/api/${INBOX}/ListNotifications`, async (route) => {
    const response = await route.fetch();
    // An answer the page no longer waits for cannot be given to it.
    const letThrough = () => route.fulfill({ response }).catch(() => {});
    if (!holding) return letThrough();
    const answer = fromBinary(notify.ListNotificationsResponseSchema, await response.body());
    held.push({ unread: answer.unread?.total ?? 0, letThrough });
  });
  await page.goto("/notifications");
  await expect.poll(() => held.length).toBeGreaterThan(0);
  await live(page);

  // The notification arrives: the count pushed with it shows, and the page asks for the inbox
  // again. That answer has it too; the ones before it are older than the notification.
  await friendRequestFrom(request, "haru", me);
  await expect(navBadge(page)).toHaveText("1");
  await expect.poll(() => held.at(-1)?.unread).toBe(1);
  expect(held[0]?.unread).toBe(0);

  holding = false;
  for (const { letThrough } of held.splice(0).reverse()) await letThrough();
  await expect(row(page, "haruさんからともだちリクエストが届いたよ")).toBeVisible();
  await page.waitForTimeout(1000);
  await expect(navBadge(page)).toHaveText("1");
});

test("everything can be marked read at once", async ({ page, request, me }) => {
  await twoRequests(request, me);

  await page.goto("/notifications");
  await expect(row(page, "ともだちリクエストが届いたよ")).toHaveCount(2);
  await page.getByRole("button", { name: "ぜんぶ既読にする" }).click();
  await expect(page.getByText("2件を既読にしたよ")).toBeVisible();
  await expect(page.getByRole("listitem").getByText("未読", { exact: true })).toHaveCount(0);
  await expect(navBadge(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "ぜんぶ既読にする" })).toBeDisabled();
  await expectUnread(request, me, 0);
});

test("by the keyboard alone: once everything is read the focus is on what comes after the button", async ({
  page,
  request,
  me,
}) => {
  await twoRequests(request, me);
  await page.goto("/notifications");
  const all = page.getByRole("button", { name: "ぜんぶ既読にする" });
  await expect(all).toBeEnabled();
  await tabTo(page, all);
  await page.keyboard.press("Enter");
  await expect(all).toBeDisabled();
  await expect(page.getByRole("link", { name: "通知設定" })).toBeFocused();
});

test("an entry's menu marks it read or deletes it", async ({ page, request, me }) => {
  const { sora } = await twoRequests(request, me);

  await page.goto("/notifications");
  await row(page, "soraさんから").getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "既読にする" }).click();
  await expect(row(page, "soraさんから").getByText("未読", { exact: true })).toHaveCount(0);
  await expect(navBadge(page)).toHaveText("1");
  await expectUnread(request, me, 1);
  // The first menu fades out: until it is gone there are two of every entry.
  await expect(page.getByRole("menuitem")).toHaveCount(0);

  await row(page, "haruさんから").getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "削除" }).click();
  await expect(row(page, "haruさんから")).toHaveCount(0);
  await expect(row(page, "soraさんから")).toBeVisible();
  await expect(navBadge(page)).toHaveCount(0);
  await expect
    .poll(async () => (await inboxOf(request, me)).map((entry) => entry.actor?.handle))
    .toEqual([sora.handle]);
});

test("swiping an entry away deletes it with a finger; a mouse drag leaves it", async ({
  page,
  request,
  me,
}, testInfo) => {
  if (testInfo.project.name === "phone") needs(page, "finger");
  const { sora } = await twoRequests(request, me);

  await page.goto("/notifications");
  await expect(row(page, "haruさんから")).toBeVisible();
  // A short swipe is not enough: the row comes back.
  await swipeAcross(page, row(page, "haruさんから"), -40);
  await expect(row(page, "haruさんから")).toBeVisible();
  await swipeAcross(page, row(page, "haruさんから"), -220);
  if (testInfo.project.name === "desktop") {
    // A mouse selects text by dragging: the row stays, and its menu deletes.
    await expect(row(page, "haruさんから")).toBeVisible();
    await expect.poll(async () => (await inboxOf(request, me)).length).toBe(2);
    return;
  }
  await expect(row(page, "haruさんから")).toHaveCount(0);
  // The swipe did not also open the entry.
  await expect(page).toHaveURL(/\/notifications$/);
  await expect
    .poll(async () => (await inboxOf(request, me)).map((entry) => entry.actor?.handle))
    .toEqual([sora.handle]);
});

test("read entries, or all of them, are cleared after a confirmation", async ({
  page,
  request,
  me,
}) => {
  const { haru, sora } = await twoRequests(request, me);
  await markReadThroughApi(request, me, haru);

  await page.goto("/notifications");
  await expect(row(page, "ともだちリクエストが届いたよ")).toHaveCount(2);

  await page.getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "既読のお知らせを削除" }).click();
  await expect(page.getByRole("dialog")).toContainText("既読のお知らせを削除する？");
  await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await expect(page.getByText("1件のお知らせを削除したよ")).toBeVisible();
  await expect(row(page, "haruさんから")).toHaveCount(0);
  await expect(row(page, "soraさんから")).toBeVisible();
  await expect
    .poll(async () => (await inboxOf(request, me)).map((entry) => entry.actor?.handle))
    .toEqual([sora.handle]);

  // Changing your mind keeps everything.
  await page.getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "すべて削除" }).click();
  await expect(page.getByRole("dialog")).toContainText("お知らせをぜんぶ削除する？");
  await page.getByRole("dialog").getByRole("button", { name: "キャンセル" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(row(page, "soraさんから")).toBeVisible();

  await page.getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "すべて削除" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await expect(page.getByText("お知らせはまだないよ")).toBeVisible();
  await expect(navBadge(page)).toHaveCount(0);
  await expect.poll(() => inboxOf(request, me)).toEqual([]);
});

test("the tabs filter by unread and by category", async ({ page, request, me }) => {
  const { haru } = await twoRequests(request, me);
  await markReadThroughApi(request, me, haru);

  await page.goto("/notifications");
  await expect(row(page, "ともだちリクエストが届いたよ")).toHaveCount(2);

  await page.getByRole("tab", { name: /未読/ }).click();
  await expect(page).toHaveURL(/tab=unread/);
  await expect(row(page, "soraさんから")).toBeVisible();
  await expect(row(page, "haruさんから")).toHaveCount(0);

  await page.getByRole("tab", { name: /チャット/ }).click();
  await expect(page.getByText("「チャット・通話」のお知らせはないよ")).toBeVisible();

  await page.getByRole("tab", { name: /ともだち/ }).click();
  await expect(row(page, "ともだちリクエストが届いたよ")).toHaveCount(2);

  // The chosen tab is part of the address, so it survives a reload (and going back).
  await page.getByRole("tab", { name: /未読/ }).click();
  await expect(row(page, "haruさんから")).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("tab", { name: /未読/ })).toHaveAttribute("aria-selected", "true");
  await expect(row(page, "soraさんから")).toBeVisible();
  await expect(row(page, "haruさんから")).toHaveCount(0);
});

test("events the server folded into one entry show how many there were", async ({
  page,
  request,
  me,
}) => {
  const yuto = await createAccount(request, "yuto");
  await befriend(request, me, yuto);
  for (let knock = 0; knock < 3; knock++) {
    await rpc(
      request,
      "tokuly.social.v1.InteractionService/Knock",
      { userId: me.userId, count: 1 },
      yuto,
    );
  }
  await expect
    .poll(
      async () =>
        (await inboxOf(request, me)).find((entry) => entry.kind === "social.knock")?.groupCount,
      { timeout: 20_000 },
    )
    .toBe(3);

  await page.goto("/notifications");
  await expect(row(page, "yutoさんがノックしてるよ")).toHaveCount(1);
  await expect(row(page, "yutoさんがノックしてるよ").getByText("ほか2件")).toBeVisible();
});

test("older entries load as you scroll", async ({ page, request, me }) => {
  test.setTimeout(120_000);
  const total = 23; // one page is 20
  for (let first = 0; first < total; first += 6) {
    await Promise.all(
      Array.from({ length: Math.min(6, total - first) }, (_, offset) =>
        friendRequestFrom(request, `p${first + offset}`, me),
      ),
    );
  }
  await expectUnread(request, me, total);

  await page.goto("/notifications");
  const rows = row(page, "ともだちリクエストが届いたよ");
  await expect(rows).toHaveCount(20);
  await rows.last().scrollIntoViewIfNeeded();
  await expect(rows).toHaveCount(total);
});

// ── Preferences ─────────────────────────────────────────────────────

test("the inbox leads to the settings and back", async ({ page, me: _me }) => {
  await page.goto("/notifications");
  await page.getByRole("link", { name: "通知設定" }).click();
  await expect(page).toHaveURL(/\/notifications\/settings$/);
  await expect(page.getByRole("heading", { name: "通知設定" })).toBeVisible();
  await page.getByRole("link", { name: "もどる" }).click();
  await expect(page).toHaveURL(/\/notifications$/);
});

test("category switches are saved", async ({ page, request, me }) => {
  await page.goto("/notifications/settings");
  const chatPush = page.getByRole("switch", { name: "チャット・通話をプッシュ通知する" });
  const socialInbox = page.getByRole("switch", { name: "ともだちをお知らせに残す" });
  await expect(chatPush).toBeChecked();
  await expect(socialInbox).toBeChecked();
  // Account and security notices always stay in the inbox.
  await expect(
    page.getByRole("switch", { name: "アカウント・セキュリティをお知らせに残す" }),
  ).toBeDisabled();

  await chatPush.click();
  await socialInbox.click();
  await expect(chatPush).not.toBeChecked();
  await expect(socialInbox).not.toBeChecked();
  const saved = async () => {
    const categories = (await preferencesOf(request, me)).categories;
    const of = (id: string) => categories.find((category) => category.category === id);
    return {
      chatInbox: Boolean(of("chat")?.inbox),
      chatPush: Boolean(of("chat")?.push),
      socialInbox: Boolean(of("social")?.inbox),
      socialPush: Boolean(of("social")?.push),
    };
  };
  await expect
    .poll(saved)
    .toEqual({ chatInbox: true, chatPush: false, socialInbox: false, socialPush: true });

  await page.reload();
  await expect(chatPush).not.toBeChecked();
  await expect(socialInbox).not.toBeChecked();
  await expect(page.getByRole("switch", { name: "チャット・通話をお知らせに残す" })).toBeChecked();

  await chatPush.click();
  await expect(chatPush).toBeChecked();
  await expect
    .poll(saved)
    .toEqual({ chatInbox: true, chatPush: true, socialInbox: false, socialPush: true });
});

test("what pushes show on the lock screen is chosen and saved", async ({ page, request, me }) => {
  await page.goto("/notifications/settings");
  const choices = page.getByRole("group", { name: "通知に内容を表示" });
  const full = choices.getByRole("radio", { name: /^すべて表示/ });
  const senderOnly = choices.getByRole("radio", { name: /^送り主だけ/ });
  const hidden = choices.getByRole("radio", { name: /^表示しない/ });
  await expect(full).toBeChecked();
  await expect(choices).toContainText("あおいさんからメッセージが届いたよ");

  await senderOnly.click();
  await expect(senderOnly).toBeChecked();
  await expect(full).not.toBeChecked();
  const saved = async () => (await preferencesOf(request, me)).pushPreview;
  await expect.poll(saved).toBe("PUSH_PREVIEW_SENDER_ONLY");

  await hidden.click();
  await expect(hidden).toBeChecked();
  await expect.poll(saved).toBe("PUSH_PREVIEW_HIDDEN");
  await page.reload();
  await expect(hidden).toBeChecked();
});

test("an account under 18 starts with everything shown, like every other", async ({
  page,
  request,
}) => {
  const teen = await createAccount(request, "teen", {
    birthdate: `${new Date().getFullYear() - 15}-04-02`,
  });
  await signInAs(page, teen);
  await page.goto("/notifications/settings");
  await expect(page.getByRole("radio", { name: /^すべて表示/ })).toBeChecked();
});

test("quiet hours are saved with their times", async ({ page, request, me }) => {
  await page.goto("/notifications/settings");
  const quiet = page.getByRole("switch", { name: "おやすみ時間" });
  await expect(quiet).not.toBeChecked();
  await expect(page.getByText("タイムゾーン: Asia/Tokyo")).toBeVisible();

  await quiet.click();
  await page.getByLabel("はじまり").fill("23:30");
  await page.getByLabel("おわり").fill("06:15");
  await expect
    .poll(async () => (await preferencesOf(request, me)).quietHours)
    .toEqual({ enabled: true, startMinute: 1410, endMinute: 375 });

  await page.reload();
  await expect(quiet).toBeChecked();
  await expect(page.getByLabel("はじまり")).toHaveValue("23:30");
  await expect(page.getByLabel("おわり")).toHaveValue("06:15");

  // A window that starts and ends at the same time is caught before it is sent.
  await page.getByLabel("おわり").fill("23:30");
  await expect(page.getByText("はじまりとおわりは別の時間にしてね")).toBeVisible();
  await page.getByLabel("おわり").fill("07:00");
  await expect(page.getByText("はじまりとおわりは別の時間にしてね")).toHaveCount(0);
  await expect
    .poll(async () => (await preferencesOf(request, me)).quietHours)
    .toEqual({ enabled: true, startMinute: 1410, endMinute: 420 });
});

test("an account in another time zone can adopt this device's", async ({ page, request, me }) => {
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateProfile",
    { timeZone: "America/New_York" },
    me,
  );

  await page.goto("/notifications/settings");
  await expect(page.getByText("タイムゾーン: America/New_York")).toBeVisible();
  await expect(page.getByText("このデバイスは Asia/Tokyo にいるみたい")).toBeVisible();
  await page.getByRole("button", { name: "合わせる" }).click();
  await expect(page.getByText("タイムゾーン: Asia/Tokyo")).toBeVisible();
  await expect(page.getByRole("button", { name: "合わせる" })).toHaveCount(0);
  await expect.poll(async () => (await preferencesOf(request, me)).timeZone).toBe("Asia/Tokyo");
});

test("push can be paused for a while, or until resumed", async ({ page, request, me }) => {
  await page.goto("/notifications/settings");
  await page.getByRole("button", { name: "1時間", exact: true }).click();
  await expect(page.getByText("停止中", { exact: true })).toBeVisible();
  await expect(page.getByText(/までプッシュ通知をお休み中だよ/)).toBeVisible();
  const pause = async () => (await preferencesOf(request, me)).pushPause ?? {};
  await expect.poll(async () => Boolean((await pause()).paused)).toBe(true);
  const until = Date.parse((await pause()).until ?? "");
  expect(Math.abs(until - (Date.now() + 3_600_000))).toBeLessThan(120_000);

  await page.reload();
  await expect(page.getByText("停止中", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "いますぐ再開する" }).click();
  await expect(page.getByRole("button", { name: "1時間", exact: true })).toBeVisible();
  await expect(page.getByText("停止中", { exact: true })).toHaveCount(0);
  await expect.poll(async () => Boolean((await pause()).paused)).toBe(false);

  await page.getByRole("button", { name: "再開するまで" }).click();
  await expect(page.getByText("再開するまでプッシュ通知をお休み中だよ")).toBeVisible();
  await expect.poll(pause).toEqual({ paused: true });
});

test("someone found by search can be muted, stays silent, and can be unmuted", async ({
  page,
  request,
  me,
}) => {
  const haru = await createAccount(request, "haru");

  await page.goto("/notifications/settings");
  await expect(page.getByText("ミュートしている人はいないよ")).toBeVisible();
  await page.getByRole("button", { name: "追加" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("なまえ または @ハンドル").fill(haru.handle);
  // The search is fuzzy and the database is shared: pick the row by its handle.
  const found = dialog.getByRole("listitem").filter({ hasText: `@${haru.handle}` });
  await found.getByTestId("pick-person").click();
  await dialog.getByRole("button", { name: /^ミュート/ }).click();
  await expect(page.getByText("1人をミュートしたよ")).toBeVisible();
  await expect(dialog).toHaveCount(0);

  const muted = row(page, `@${haru.handle}`);
  await expect(muted).toBeVisible();
  const mutedHandles = async () =>
    (
      (
        await rpc<{ users?: { user: { handle: string } }[] }>(
          request,
          `${PREFERENCES}/ListMutedUsers`,
          {},
          me,
        )
      ).users ?? []
    ).map((entry) => entry.user.handle);
  expect(await mutedHandles()).toEqual([haru.handle]);

  // Nothing a muted person does arrives; someone else's request still does.
  await rpc(
    request,
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: me.userId },
    haru,
  );
  const sora = await friendRequestFrom(request, "sora", me);
  await expectUnread(request, me, 1);
  expect((await inboxOf(request, me)).map((entry) => entry.actor?.handle)).toEqual([sora.handle]);

  await muted.getByRole("button", { name: "haruのミュートを解除" }).click();
  await expect(page.getByText("haruさんのミュートを解除したよ")).toBeVisible();
  await expect(page.getByText("ミュートしている人はいないよ")).toBeVisible();
  await expect.poll(mutedHandles).toEqual([]);
});

// ── Web Push ────────────────────────────────────────────────────────

test("push is turned on for this browser, tested, and turned off again", async ({
  page,
  request,
  me,
  browserName,
}) => {
  needs(page, "push");
  await fakePushService(page);
  await page.goto("/notifications/settings");
  const card = page
    .locator("div")
    .filter({ has: page.getByRole("heading", { name: "このブラウザのプッシュ通知" }) })
    .last();
  await expect(card.getByText("オフ", { exact: true })).toBeVisible();
  await expect(page.getByText("プッシュ通知をオンにしたデバイスはまだないよ")).toBeVisible();
  await expect(page.getByRole("button", { name: "テスト通知を送る" })).toBeDisabled();

  await page.getByRole("button", { name: "プッシュ通知をオンにする" }).click();
  await expect(page.getByText("プッシュ通知をオンにしたよ！")).toBeVisible();
  await expect(card.getByText("オン", { exact: true })).toBeVisible();
  const device = row(page, "このブラウザ");
  const name = browserName === "firefox" ? "Firefox" : "Chrome";
  await expect(device).toContainText(new RegExp(`${name} \\(.+\\)`));
  await expect(device).toContainText("Web Push");
  expect((await devicesOf(request, me)).map((entry) => entry.deviceName)).toEqual([
    expect.stringMatching(new RegExp(`^${name} \\(`)),
  ]);

  // Still on after a reload: the registration belongs to this browser and session.
  await page.reload();
  await expect(card.getByText("オン", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "テスト通知を送る" }).click();
  await expect(page.getByText("テスト通知を1台に送ったよ！")).toBeVisible();

  await page.getByRole("button", { name: "このブラウザでオフにする" }).click();
  await expect(page.getByText("プッシュ通知をオフにしたよ")).toBeVisible();
  await expect(card.getByText("オフ", { exact: true })).toBeVisible();
  await expect(page.getByText("プッシュ通知をオンにしたデバイスはまだないよ")).toBeVisible();
  await expect.poll(() => devicesOf(request, me)).toEqual([]);
});

test("a browser whose push service refuses is told so and stays off", async ({ page, me: _me }) => {
  needs(page, "push");
  // Headless Chrome as it is: permission granted, but no push service to subscribe with.
  await page.goto("/notifications/settings");
  await page.getByRole("button", { name: "プッシュ通知をオンにする" }).click();
  await expect(page.getByText("このブラウザでプッシュ通知を登録できなかったよ")).toBeVisible();
  await expect(page.getByRole("button", { name: "プッシュ通知をオンにする" })).toBeVisible();
});

test("a browser without Web Push is told so, and is never asked", async ({ page, request, me }) => {
  await page.addInitScript(() => {
    delete (window as { PushManager?: unknown }).PushManager;
  });
  await friendRequestFrom(request, "haru", me);
  await expectUnread(request, me, 1);

  await page.goto("/notifications/settings");
  await expect(page.getByText("非対応", { exact: true })).toBeVisible();
  await expect(page.getByText("このブラウザはプッシュ通知に対応していないよ")).toBeVisible();
  await expect(page.getByRole("button", { name: "プッシュ通知をオンにする" })).toHaveCount(0);

  await page.goto("/notifications");
  await expect(row(page, "haruさんから")).toBeVisible();
  await expect(page.getByText("プッシュ通知をオンにしよう！")).toHaveCount(0);
});

test("blocked notifications are explained instead of asked for again", async ({
  page,
  browserName,
  me: _me,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(Notification, "permission", { configurable: true, get: () => "denied" }),
  );
  await page.goto("/notifications/settings");
  await expect(page.getByText("ブロック中", { exact: true })).toBeVisible();
  // The steps of this browser to allow it again.
  await expect(page.getByText(howToAllow(browserName, "通知"))).toBeVisible();
  await expect(page.getByRole("button", { name: "プッシュ通知をオンにする" })).toHaveCount(0);
});

test("push that could not be read is said once on its card, and read again from there", async ({
  page,
  server,
  me: _me,
}, testInfo) => {
  let failing = true;
  await server.route(/PushService\/(GetPushConfig|ListDevices)/, (route) =>
    failing ? route.abort() : route.continue(),
  );
  await page.goto("/notifications/settings");
  const retry = page.getByRole("button", { name: "もう一度" });
  await expect(retry).toBeVisible({ timeout: 30_000 });
  await expect(retry).toHaveCount(1);
  await page.screenshot({ path: testInfo.outputPath("unread.png"), fullPage: true });
  failing = false;
  await retry.click();
  await expect(retry).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "通知が届くデバイス" })).toBeVisible();
});

test("a server without Web Push is shown as unavailable", async ({ page, server, me: _me }) => {
  // An empty GetPushConfig response: no VAPID key, no channels.
  await server.route("**/api/tokuly.notify.v1.PushService/GetPushConfig", (route) =>
    route.fulfill({ status: 200, contentType: "application/proto", body: Buffer.alloc(0) }),
  );
  await page.goto("/notifications/settings");
  await expect(page.getByText("利用不可", { exact: true })).toBeVisible();
  await expect(page.getByText("このサーバーではプッシュ通知がまだ使えないよ")).toBeVisible();
  await expect(page.getByRole("button", { name: "プッシュ通知をオンにする" })).toHaveCount(0);
});

test("the inbox suggests push once there is something in it, and can be told 'later'", async ({
  page,
  request,
  me,
}) => {
  await page.goto("/notifications");
  await expect(page.getByText("お知らせはまだないよ")).toBeVisible();
  // Never on an empty first visit.
  await expect(page.getByText("プッシュ通知をオンにしよう！")).toHaveCount(0);

  await friendRequestFrom(request, "haru", me);
  await expectUnread(request, me, 1);
  await page.reload();
  await expect(page.getByText("プッシュ通知をオンにしよう！")).toBeVisible();
  await page.getByRole("button", { name: "あとで" }).click();
  await expect(page.getByText("プッシュ通知をオンにしよう！")).toHaveCount(0);

  await page.reload();
  await expect(row(page, "haruさんから")).toBeVisible();
  await expect(page.getByText("プッシュ通知をオンにしよう！")).toHaveCount(0);
});

test("push can be turned on straight from the inbox", async ({ page, request, me }) => {
  needs(page, "push");
  await fakePushService(page);
  await friendRequestFrom(request, "haru", me);
  await expectUnread(request, me, 1);

  await page.goto("/notifications");
  const prompt = page.getByRole("region", { name: "プッシュ通知をオンにしよう！" });
  await prompt.getByRole("button", { name: "オンにする" }).click();
  await expect(page.getByText("プッシュ通知をオンにしたよ！")).toBeVisible();
  await expect(prompt).toHaveCount(0);
  await expect.poll(async () => (await devicesOf(request, me)).length).toBe(1);
});

test("pushes come in a language from the moment it is chosen", async ({ page, request, me }) => {
  needs(page, "push");
  await fakePushService(page);
  await page.goto("/notifications/settings");
  await page.getByRole("button", { name: "プッシュ通知をオンにする" }).click();
  await expect(page.getByText("プッシュ通知をオンにしたよ！")).toBeVisible();
  const languages = async () => (await devicesOf(request, me)).map((device) => device.locale);
  expect(await languages()).toEqual(["ja"]);

  await page.goto("/settings/account");
  await page.getByRole("combobox", { name: "ことば" }).click();
  await page.getByRole("option", { name: "English" }).click();
  await expect.poll(languages).toEqual(["en"]);
});

// ── Service worker ──────────────────────────────────────────────────

/**
 * Hands the service worker a push as the browser would, and waits for it: the handler's work
 * (showing the notification) is what the event's `waitUntil` receives, so a failure there fails
 * here, with its reason.
 */
async function deliverPush(worker: Worker, payload: object): Promise<void> {
  await worker.evaluate(`new Promise((resolve, reject) => {
    const event = new PushEvent("push", { data: ${JSON.stringify(JSON.stringify(payload))} });
    const waitUntil = event.waitUntil.bind(event);
    event.waitUntil = (work) => {
      Promise.resolve(work).then(resolve, (error) => reject(String(error)));
      try { waitUntil(work); } catch {}
    };
    self.dispatchEvent(event);
  })`);
}

test("the service worker shows a pushed notification, and a tap on it opens the entry in the app", async ({
  page,
  request,
  me,
  context,
}) => {
  needs(page, "worker");
  const haru = await friendRequestFrom(request, "haru", me);
  await expectUnread(request, me, 1);
  const [entry] = await inboxOf(request, me);
  if (!entry) throw new Error("no inbox entry");

  await page.goto("/me");
  await expect(page.getByRole("navigation", { name: "main" })).toBeVisible();
  // The app registers the worker by itself. A push only ever reaches an activated worker.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
  await expect
    .poll(() => worker.evaluate(`self.registration.active?.state ?? "none"`), { timeout: 20_000 })
    .toBe("activated");

  // The payload the server sends for this entry (docs/domains/notify.md), delivered as a push event.
  const payload = {
    web_push: 8030,
    notification: {
      title: entry.title,
      body: entry.body,
      lang: "ja",
      navigate: `http://tokuly.example${entry.path}`,
      tag: `e2e:${entry.id}`,
      timestamp: Date.now(),
      data: { id: entry.id, kind: entry.kind, category: "social", path: entry.path },
    },
    app_badge: 1,
  };
  await deliverPush(worker, payload);
  const shown = () =>
    page.evaluate(async () =>
      (await (await navigator.serviceWorker.ready).getNotifications()).map((notification) => ({
        title: notification.title,
        body: notification.body,
        tag: notification.tag,
      })),
    );
  await expect
    .poll(shown)
    .toEqual([{ title: entry.title, body: entry.body, tag: `e2e:${entry.id}` }]);

  // The tap: the worker hands it to the open app, which goes there without reloading and marks the entry read.
  await worker.evaluate(
    `self.registration.getNotifications().then(([notification]) => { self.dispatchEvent(new NotificationEvent("notificationclick", { notification })); })`,
  );
  await expect(page).toHaveURL(new RegExp(`/u/${haru.handle}$`));
  await expectUnread(request, me, 0);
  await expect.poll(shown).toEqual([]);
});

test("what a page in front says in a toast is not shown by the system as well", async ({
  page,
  request,
  me,
  context,
}) => {
  needs(page, "worker");
  await page.goto("/me");
  await expect(page.getByRole("navigation", { name: "main" })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
  await expect
    .poll(() => worker.evaluate(`self.registration.active?.state ?? "none"`), { timeout: 20_000 })
    .toBe("activated");
  const push = (tag: string, data: object) =>
    deliverPush(worker, { web_push: 8030, notification: { title: tag, tag, data } });
  const shown = () =>
    page.evaluate(async () =>
      (await (await navigator.serviceWorker.ready).getNotifications()).map(({ tag }) => tag),
    );

  const haru = await friendRequestFrom(request, "haru", me);
  await expect(page.getByRole("button", { name: new RegExp(haru.displayName) })).toBeVisible();
  const [entry] = await inboxOf(request, me);
  if (!entry) throw new Error("no inbox entry");
  await push("said", { id: entry.id, kind: entry.kind, path: entry.path });
  expect(await shown()).toEqual([]);

  // A page makes no sound, so an SOS is shown; and so is what the page has not heard of.
  await push("sos", { id: entry.id, kind: "geo.sos", path: entry.path });
  await push("other", {
    id: "00000000-0000-7000-8000-000000000000",
    kind: "note.reply",
    path: "/",
  });
  expect((await shown()).sort()).toEqual(["other", "sos"]);
});

test("a notification of a message that is gone is taken down by the next push, and as the app is opened", async ({
  page,
  me: _me,
  context,
}) => {
  needs(page, "worker");
  await page.goto("/me");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent("serviceworker"));
  await expect
    .poll(() => worker.evaluate(`self.registration.active?.state ?? "none"`), { timeout: 20_000 })
    .toBe("activated");
  const push = (tag: string, until?: number) =>
    deliverPush(worker, {
      web_push: 8030,
      notification: {
        title: tag,
        tag,
        data: { kind: "chat.message", path: "/chat/1", ...(until && { shown_until: until }) },
      },
    });
  const shown = () =>
    page.evaluate(async () =>
      (await (await navigator.serviceWorker.ready).getNotifications())
        .map((notification) => notification.tag)
        .sort(),
    );
  const seconds = Math.floor(Date.now() / 1000);

  await push("stays");
  await push("later", seconds + 3600);
  await push("over", seconds - 1);
  await push("next");
  expect(await shown()).toEqual(["later", "next", "stays"]);

  await push("over", seconds - 1);
  await page.reload();
  await expect.poll(shown).toEqual(["later", "next", "stays"]);
});

test("a tap on a system notification while the app was closed lands on its target", async ({
  page,
  request,
  me,
}) => {
  const haru = await friendRequestFrom(request, "haru", me);
  await expectUnread(request, me, 1);
  const [entry] = await inboxOf(request, me);
  if (!entry) throw new Error("no inbox entry");

  // Where the service worker opens a window when no page of the app exists.
  await page.goto(`/notifications/open?path=${encodeURIComponent(entry.path)}&id=${entry.id}`);
  await expect(page).toHaveURL(new RegExp(`/u/${haru.handle}$`));
  await expectUnread(request, me, 0);

  // The test push points at the settings under the path the server knows them by.
  await page.goto(`/notifications/open?path=${encodeURIComponent("/settings/notifications")}`);
  await expect(page).toHaveURL(/\/notifications\/settings$/);
  await expect(page.getByRole("heading", { name: "通知設定" })).toBeVisible();
});

/** The button that copies the invitation stands where a phone's toasts do, with none over it: its middle. */
async function buttonWhereToastsStand(page: Page): Promise<{ x: number; y: number }> {
  await copiesOf(page);
  // Waved away: the offer of notices stands there too where the browser has no yes or no yet, in front of the button.
  await page.addInitScript(() =>
    window.localStorage.setItem(
      "tokuly.nudge.push",
      JSON.stringify({ at: Date.now(), count: 1, moments: [] }),
    ),
  );
  await page.goto("/friends");
  await page.getByRole("tab", { name: "招待" }).click();
  await live(page);

  // As high as it takes for the button to stand just above the tab bar.
  const button = page.getByRole("button", { name: "リンクをコピー" });
  const at = await button.boundingBox();
  if (!at) throw new Error("no button");
  await page.setViewportSize({ width: 390, height: Math.round(at.y + at.height / 2) + 84 + 28 });
  const now = await button.boundingBox();
  await keepTheMouse(page);
  await expect(toasts(page)).toHaveCount(0);
  return { x: at.x + at.width / 2, y: (now?.y ?? 0) + (now?.height ?? 0) / 2 };
}

test("a toast that rises over a button while it is pressed does not take the press", async ({
  page,
  request,
  me,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 768, "on wide screens toasts are at the top");
  const middle = await buttonWhereToastsStand(page);

  // The press begins on the button, with no toast over it.
  await page.mouse.move(middle.x, middle.y);
  await page.mouse.down();
  const ren = await createAccount(request, "Ren");
  await rpc(
    request,
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: me.userId },
    ren,
  );
  // Theirs, or the one of what signing up earned: that comes in its own time, and then theirs stands over it.
  await expect
    .poll(
      () =>
        toasts(page).evaluateAll(
          (risen, y) =>
            risen.some((toast) => {
              const { top, bottom } = toast.getBoundingClientRect();
              return top < y && y < bottom;
            }),
          middle.y,
        ),
      { timeout: 20_000, intervals: [50] },
    )
    .toBe(true);
  await page.mouse.up();
  await expect(toasts(page).filter({ hasText: "コピーしたよ！" })).toBeVisible();
});

test("a press that begins as a toast leaves is the button's under it, not the toast's that will be gone", async ({
  page,
  me: _me,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 768, "on wide screens toasts are at the top");
  const middle = await buttonWhereToastsStand(page);
  // What a press would meet there, in the moment the toast over it begins to leave.
  const met = page.evaluate(
    ({ x, y }) =>
      new Promise<string | undefined>((resolve) => {
        new MutationObserver((changes, watch) => {
          for (const { target } of changes) {
            if (!(target instanceof HTMLElement) || target.dataset.removed !== "true") continue;
            const { top, bottom } = target.getBoundingClientRect();
            if (y < top || bottom < y) continue;
            watch.disconnect();
            resolve(document.elementFromPoint(x, y)?.closest("button, li")?.textContent?.trim());
          }
        }).observe(document.body, { subtree: true, attributeFilter: ["data-removed"] });
      }),
    middle,
  );
  await page.mouse.click(middle.x, middle.y);
  await expect(toasts(page).filter({ hasText: "コピーしたよ！" })).toBeVisible();
  // A toast stays for as long as the mouse rests on it.
  await page.mouse.move(0, 0);
  expect(await met).toBe("リンクをコピー");
});

/** A request's toast, and its button. */
const about = (page: Page, name: string) => toasts(page).filter({ hasText: `${name}さんから` });
const itsButton = (page: Page, name: string) =>
  about(page, name).getByRole("button", { name: /ともだちリクエスト/ });

/** How far down the button of that toast rests, once nothing about it moves. */
async function restsAt(page: Page, name: string): Promise<number | undefined> {
  const toast = about(page, name);
  await expect(toast).toHaveAttribute("data-mounted", "true");
  // One movement may take the place of another: until there is none.
  await expect
    .poll(() => toast.evaluate((element) => element.getAnimations({ subtree: true }).length))
    .toBe(0);
  return (await itsButton(page, name).boundingBox())?.y;
}

/** Moves the mouse onto the button of that toast. */
async function pointAt(page: Page, name: string): Promise<void> {
  const box = await itsButton(page, name).boundingBox();
  if (!box) throw new Error("no button");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
}

/** Watches the middle of that toast's button; answers whether it was that toast, each answer there was. */
async function underTheMouse(page: Page, name: string): Promise<() => Promise<boolean[]>> {
  const seen = await about(page, name).evaluateHandle((toast) => {
    const box = toast.querySelector("button")?.getBoundingClientRect();
    if (!box) throw new Error("no button");
    const answers = new Set<boolean>();
    const look = () => {
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      answers.add(toast.contains(top));
      if (toast.isConnected) requestAnimationFrame(look);
    };
    look();
    return answers;
  });
  return () => seen.evaluate((answers) => [...answers]);
}

test("a toast stays where it came while others come and go, and each one's button can be pressed", async ({
  page,
  request,
  me,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 768, "on wide screens a mouse opens the stack");
  await withoutXpToasts(request, me);
  await page.goto("/me");
  await live(page);
  await keepTheMouse(page);
  await expect(toasts(page)).toHaveCount(0);

  const haru = await friendRequestFrom(request, "haru", me);
  await expect(about(page, "haru")).toBeVisible();
  const first = await restsAt(page, "haru");
  // A finger on the button of the first while the others come: the clocks of all wait for it.
  await pointAt(page, "haru");
  await page.mouse.down();
  const natsu = await friendRequestFrom(request, "natsu", me);
  await expect(about(page, "natsu")).toBeVisible();
  const second = await restsAt(page, "natsu");
  const aki = await friendRequestFrom(request, "aki", me);
  await expect(about(page, "aki")).toBeVisible();
  const third = await restsAt(page, "aki");
  // The fourth takes the place of the oldest, but not from under the finger.
  await friendRequestFrom(request, "fuyu", me);
  await expect(about(page, "fuyu")).toBeVisible();
  const fourth = await restsAt(page, "fuyu");
  expect([
    await restsAt(page, "haru"),
    await restsAt(page, "natsu"),
    await restsAt(page, "aki"),
  ]).toEqual([first, second, third]);
  await expect(about(page, "haru")).toHaveAttribute("data-visible", "true");

  // Let go of, it does what it says, and goes: the others stay where they are, and so does the last.
  const now = async (name: string) => (await itsButton(page, name).boundingBox())?.y;
  await page.mouse.up();
  await expect(about(page, "haru")).toHaveCount(0);
  expect([await now("natsu"), await now("aki"), await now("fuyu")]).toEqual([
    second,
    third,
    fourth,
  ]);
  await expect(page).toHaveURL(new RegExp(`/u/${haru.handle}$`));
  await itsButton(page, "natsu").click();
  await expect(about(page, "natsu")).toHaveCount(0);
  expect(await now("aki")).toBe(third);
  await expect(page).toHaveURL(new RegExp(`/u/${natsu.handle}$`));
  await itsButton(page, "aki").click();
  await expect(page).toHaveURL(new RegExp(`/u/${aki.handle}$`));
});

test("in a stack that a mouse holds open a toast stays under it while others come", async ({
  page,
  request,
  me,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) < 768, "on phones they are spread from the start");
  await withoutXpToasts(request, me);
  await page.goto("/me");
  await live(page);
  await keepTheMouse(page);
  await expect(toasts(page)).toHaveCount(0);

  await friendRequestFrom(request, "haru", me);
  await expect(about(page, "haru")).toBeVisible();
  await restsAt(page, "haru");
  await pointAt(page, "haru");
  const first = await restsAt(page, "haru");
  // What a still mouse is on, frame by frame: one that comes passes behind, however slow the machine.
  const under = await underTheMouse(page, "haru");
  const names = ["natsu", "aki", "fuyu"];
  const places: Record<string, number | undefined> = {};
  const handles: Record<string, string> = {};
  for (const name of names) {
    handles[name] = (await friendRequestFrom(request, name, me)).handle;
    await expect(about(page, name)).toBeVisible();
    places[name] = await restsAt(page, name);
    expect(await restsAt(page, "haru")).toBe(first);
  }
  for (const name of names) expect(await restsAt(page, name)).toBe(places[name]);
  expect(new Set([first, ...Object.values(places)]).size).toBe(4);

  // The oldest of four is there for as long as the mouse is on it.
  expect(await under()).toEqual([true]);
  await expect(about(page, "haru")).toHaveAttribute("data-visible", "true");
  await pointAt(page, "aki");
  await expect(about(page, "haru")).toHaveAttribute("data-visible", "false");
  expect(await restsAt(page, "aki")).toBe(places.aki);
  await itsButton(page, "natsu").click();
  await expect(about(page, "natsu")).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`/u/${handles.natsu}$`));
});

test("over a tall sheet, where they lie behind each other, a new toast goes behind the one under a finger", async ({
  page,
  request,
  me,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 768, "on wide screens a mouse opens the stack");
  needs(page, "finger");
  await withoutXpToasts(request, me);
  await page.goto("/map");
  await live(page);
  await page.getByRole("button", { name: "ともだち", exact: true }).click();
  await expect(page.getByTestId("friend-list")).toBeVisible();
  // A phone has no mouse: the one that pressed the button is not left where the toasts come.
  await keepTheMouse(page);
  await page.mouse.move(0, 0);
  await expect(toasts(page)).toHaveCount(0);

  await friendRequestFrom(request, "haru", me);
  await expect(about(page, "haru")).toBeVisible();
  const natsu = await friendRequestFrom(request, "natsu", me);
  await expect(about(page, "natsu")).toHaveAttribute("data-front", "true");
  const front = await restsAt(page, "natsu");
  const box = await itsButton(page, "natsu").boundingBox();
  if (!box) throw new Error("no button");
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const under = () =>
    page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.closest("[data-sonner-toast]")?.textContent,
      at,
    );
  const finger = await page.context().newCDPSession(page);
  await finger.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
  for (const name of ["aki", "fuyu"]) {
    await friendRequestFrom(request, name, me);
    await expect(about(page, name)).toBeAttached();
    expect(await restsAt(page, "natsu")).toBe(front);
    expect(await under()).toContain("natsuさんから");
  }
  await expect(about(page, "natsu")).toHaveAttribute("data-front", "true");
  await finger.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(page).toHaveURL(new RegExp(`/u/${natsu.handle}$`));
  await expect(about(page, "natsu")).toHaveCount(0);
});
