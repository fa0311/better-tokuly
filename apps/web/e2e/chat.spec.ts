import { readFileSync } from "node:fs";
import zlib from "node:zlib";
import { create, fromBinary, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Browser, Locator, Page, TestInfo } from "@playwright/test";
import { chat } from "@tokuly/api";
import { keepAsIs } from "./media";
import { uploadPicture } from "./pictures";
import { realtimeLine } from "./races";
import { expectViewerReadOverWhite } from "./readable";
import { type Server, standIn } from "./server";
import {
  type Account,
  answerSignOut,
  backOnline,
  expect as baseExpect,
  befriend,
  chooseSpeaker,
  createAccount,
  failToLoad,
  failToLoadPart,
  movesOnTheWayOut,
  needs,
  permissionSays,
  pressInToast,
  rpc,
  signInAs,
  tabKey,
  test,
  withDevices,
  withoutWebGl,
} from "./support";
import { hearsKeys } from "./viewers";

// These tests share a machine with many other builds and browsers: a cold page
// or a busy API can take a while to answer. Waiting longer costs nothing when
// things are quick.
const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 120_000 });

// Calls, voice messages and POV use the camera and the microphone.
test.use(withDevices());

const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
const MESSAGES = "tokuly.chat.v1.MessageService";
const POV = "tokuly.chat.v1.PovService";
const CALLS = "tokuly.chat.v1.CallService";
const MEDIA = "tokuly.media.v1.MediaService";
const STAMPS = "tokuly.stamp.v1.StampLibraryService";

// ───────────────────────────── Arranging and checking through the API ─────────────────────────────

/** A message as the JSON API returns it (unset fields are left out). */
interface ApiMessage {
  id: string;
  kind: string;
  text?: string;
  deleted?: boolean;
  editedAt?: string;
  stamp?: { name: string };
  attachments?: { kind: string }[];
  reactions?: { emoji: string; count: number }[];
  replyTo?: { messageId: string };
  call?: { state: string; endReason?: string };
  povRequest?: { id: string; state: string };
}

/** The direct conversation between `as` and `other` (created when they never talked). */
async function directWith(
  request: APIRequestContext,
  as: Account,
  other: Account,
): Promise<string> {
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/OpenDirect`,
    { userId: other.userId },
    as,
  );
  return conversation.id;
}

async function sendText(
  request: APIRequestContext,
  as: Account,
  conversationId: string,
  text: string,
): Promise<ApiMessage> {
  const { message } = await rpc<{ message: ApiMessage }>(
    request,
    `${MESSAGES}/SendMessage`,
    { conversationId, clientId: crypto.randomUUID(), text },
    as,
  );
  return message;
}

async function messagesOf(
  request: APIRequestContext,
  as: Account,
  conversationId: string,
): Promise<ApiMessage[]> {
  return (
    (
      await rpc<{ messages?: ApiMessage[] }>(
        request,
        `${MESSAGES}/ListMessages`,
        { conversationId, limit: 100 },
        as,
      )
    ).messages ?? []
  );
}

/** Waits until `as` can see a message matching `matches` in the conversation, and returns it. */
async function expectMessage(
  request: APIRequestContext,
  as: Account,
  conversationId: string,
  matches: (message: ApiMessage) => boolean,
): Promise<ApiMessage> {
  let found: ApiMessage | undefined;
  await expect(async () => {
    found = (await messagesOf(request, as, conversationId)).find(matches);
    expect(found, "the message on the server").toBeTruthy();
  }).toPass({ timeout: 20_000 });
  return found as ApiMessage;
}

/** Two accounts that are friends, with their direct conversation: `me` (signed in in the browser) and "aoi". */
async function withFriend(
  request: APIRequestContext,
  me: Account,
  name = "aoi",
): Promise<{ friend: Account; conversationId: string }> {
  const friend = await createAccount(request, name);
  await befriend(request, me, friend);
  return { friend, conversationId: await directWith(request, friend, me) };
}

/** A PNG picture: a coloured disc on white. */
function picture(
  name: string,
  color: [number, number, number] = [230, 40, 60],
  size = 160,
): { name: string; mimeType: string; buffer: Buffer } {
  const row = size * 4 + 1;
  const raw = Buffer.alloc(row * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inside = Math.hypot(x - size / 2, y - size / 2) < size * 0.3;
      raw.set(inside ? [...color, 255] : [255, 255, 255, 255], y * row + 1 + x * 4);
    }
  }
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body) >>> 0, body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8);
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return {
    name,
    mimeType: "image/png",
    buffer: Buffer.concat([
      signature,
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(raw)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  };
}

/** Gives `as` a personal stamp called `name`, ready to send. */
async function personalStamp(request: APIRequestContext, as: Account, name: string): Promise<void> {
  const file = picture("stamp.png", [60, 120, 240], 240);
  const created = await rpc<{
    assetId: string;
    uploadId: string;
    putUrl: string;
    putHeaders?: Record<string, string>;
  }>(
    request,
    `${MEDIA}/CreateUpload`,
    {
      purpose: "ASSET_PURPOSE_STAMP",
      fileName: file.name,
      contentType: file.mimeType,
      sizeBytes: String(file.buffer.length),
    },
    as,
  );
  const put = await request.put(created.putUrl, {
    data: file.buffer,
    headers: created.putHeaders ?? {},
  });
  expect(put.ok(), "stamp upload").toBeTruthy();
  await rpc(request, `${MEDIA}/CompleteUpload`, { uploadId: created.uploadId }, as);
  await expect(async () => {
    const { asset } = await rpc<{ asset: { status: string } }>(
      request,
      `${MEDIA}/GetAsset`,
      { assetId: created.assetId },
      as,
    );
    expect(asset.status).toBe("ASSET_STATUS_READY");
  }).toPass({ timeout: 30_000 });
  await rpc(request, `${STAMPS}/CreatePersonalStamp`, { assetId: created.assetId, name }, as);
}

// ───────────────────────────── Driving the UI ─────────────────────────────

/** Opens the conversation with `conversationId` and waits until its messages are laid out and it can be written in. */
async function openConversation(page: Page, conversationId: string): Promise<void> {
  await page.goto(`/chat/${conversationId}`);
  await expect(page.getByTestId("composer")).toBeVisible();
  await expect(
    page.locator('[data-testid="message-list"][data-ready], [data-testid="empty-conversation"]'),
  ).toBeVisible();
}

const composer = (page: Page) => page.getByRole("textbox", { name: "メッセージを入力" });

async function send(page: Page, text: string): Promise<void> {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "送信", exact: true }).click();
}

/** The bubble of the message saying `text`. */
const bubble = (page: Page, text: string | RegExp): Locator =>
  page.getByTestId("message").filter({ hasText: text });

/** Opens the actions of a message (right-click; a long press on touch screens). */
async function openActions(page: Page, text: string | RegExp): Promise<void> {
  await bubble(page, text).getByText(text).first().click({ button: "right" });
  await expect(page.getByRole("menu")).toBeVisible();
}

/** The unread counter on the chat entry of the navigation (the rail on wide screens, the tab bar on phones). */
const chatBadge = (page: Page): Locator =>
  page.locator('nav[aria-label="main"] a[href="/chat"]:visible');

/** A second person's browser, signed in, at the size of the running project. */
async function browserOf(browser: Browser, testInfo: TestInfo, account: Account): Promise<Page> {
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
    viewport: testInfo.project.use.viewport,
    hasTouch: testInfo.project.use.hasTouch,
  });
  const page = await context.newPage();
  await signInAs(page, account);
  return page;
}

/**
 * Holds back the answer to the next request for `procedure` that `matches`:
 * the server answers when it is asked (`asked`), the page gets that answer
 * only at `release()`.
 */
async function holdAnswer(
  server: Server,
  procedure: string,
  matches: (body: Buffer) => boolean = () => true,
) {
  let release: () => void = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  let asked: () => void = () => {};
  const wasAsked = new Promise<void>((resolve) => (asked = resolve));
  let holding = true;
  await server.route(`**/api/${procedure}`, async (route) => {
    if (!holding || !matches(route.request().postDataBuffer() ?? Buffer.alloc(0)))
      return route.fallback();
    holding = false;
    const response = await route.fetch();
    asked();
    await released;
    await route.fulfill({ response });
  });
  return { asked: wasAsked, release };
}

/** How many messages `account` has not read, as its badge says. */
const unreadOf = async (request: APIRequestContext, account: Account): Promise<number> =>
  (
    await rpc<{ unread?: { badge?: number } }>(
      request,
      `${CONVERSATIONS}/GetUnreadCounts`,
      {},
      account,
    )
  ).unread?.badge ?? 0;

// ───────────────────────────── Messages ─────────────────────────────

test("a profile's message link opens the direct conversation, and text goes both ways live", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);

  // `?user=<handle>` is how other screens link to a person's chat.
  await page.goto(`/chat?user=${friend.handle}`);
  await expect(page).toHaveURL(new RegExp(`/chat/${conversationId}$`));
  await expect(page.getByTestId("conversation-title")).toHaveText("aoi");

  await send(page, "やっほー！");
  await expect(bubble(page, "やっほー！")).toBeVisible();
  await expectMessage(request, friend, conversationId, (message) => message.text === "やっほー！");

  // What the friend writes shows up without reloading.
  await sendText(request, friend, conversationId, "おつかれ〜");
  await expect(bubble(page, "おつかれ〜")).toBeVisible();
  await expect(bubble(page, "おつかれ〜")).not.toHaveAttribute("data-own");

  // The message is in the list preview too.
  if ((page.viewportSize()?.width ?? 0) < 768)
    await page.getByRole("link", { name: "もどる" }).click();
  await expect(page.getByTestId("conversation-row").filter({ hasText: "aoi" })).toContainText(
    "おつかれ〜",
  );
});

test("a message sent here arrives live in the other person's open conversation, and they see it was read", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const { friend, conversationId } = await withFriend(request, me);
  const theirs = await browserOf(browser, testInfo, friend);
  await openConversation(theirs, conversationId);
  await openConversation(page, conversationId);

  // Both have it open: each sees the other is here.
  await expect(page.getByTestId("conversation-subtitle")).toHaveText("いまトークを見てるよ");

  await send(page, "今ひま？");
  await expect(bubble(theirs, "今ひま？")).toBeVisible();
  // They are looking at it, so it is read at once.
  await expect(bubble(page, "今ひま？").getByTestId("read-mark")).toHaveText("既読");

  // Typing shows on the other side while it happens.
  await composer(theirs).pressSequentially("ひまだよ");
  await expect(page.getByTestId("typing-indicator")).toBeVisible();
  await theirs.getByRole("button", { name: "送信", exact: true }).click();
  await expect(bubble(page, "ひまだよ")).toBeVisible();
  await expect(page.getByTestId("typing-indicator")).toHaveCount(0);
  await theirs.context().close();
});

test("a toast lies on nothing of the composer of a talk, not while it comes or goes either, nor from behind another", async ({
  page,
  request,
  me,
}) => {
  const { conversationId } = await withFriend(request, me);
  const stranger = await createAccount(request, "ren");
  const next = await createAccount(request, "kai");
  await openConversation(page, conversationId);
  // Several lines: taller than the tab bar that toasts keep off on other pages.
  await composer(page).fill("あ\nい\nう\nえ");
  await composer(page).blur();
  // The page has been told how tall the lines make it, as it is before it draws them: an observer hears after those
  // that were there before it.
  await page.getByTestId("composer").evaluate(
    (element) =>
      new Promise<void>((told) => {
        const sizes = new ResizeObserver(() => {
          sizes.disconnect();
          told();
        });
        sizes.observe(element);
      }),
  );
  // The part of the composer under the toast, in every frame there is one.
  await page.evaluate(() => {
    const seen = { frames: 0, onComposer: 0 };
    Object.assign(window, { seen });
    const look = () => {
      const under = document.querySelector('[data-testid="composer"]')!.getBoundingClientRect();
      for (const toast of document.querySelectorAll("[data-sonner-toast]")) {
        // Another (a mission cleared) may be there from before the lines were written.
        if (!toast.textContent?.includes("ren")) continue;
        const { top, bottom } = toast.getBoundingClientRect();
        seen.frames += 1;
        seen.onComposer = Math.max(
          seen.onComposer,
          Math.min(bottom, under.bottom) - Math.max(top, under.top),
        );
      }
      requestAnimationFrame(look);
    };
    look();
  });
  const ask = (from: Account) =>
    rpc(request, "tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.userId }, from);
  await ask(stranger);
  const toast = page.locator("[data-sonner-toast]", { hasText: "ren" });
  await expect(toast).toBeVisible();
  const moved = await movesOnTheWayOut(page);
  await ask(next);
  await expect(page.locator("[data-sonner-toast]", { hasText: "kai" })).toBeVisible();
  await expect(toast).toHaveAttribute("data-front", "false");
  // On a wide screen nobody has opened the stack; a phone has them one under the other.
  if ((page.viewportSize()?.width ?? 0) >= 768)
    await expect(toast).toHaveAttribute("data-expanded", "false");
  await expect(toast).toHaveCount(0);
  // Behind the other one it fades where it stands, too.
  expect(await moved()).toBeLessThan(1);
  const seen = await page.evaluate(
    () => (window as unknown as { seen: { frames: number; onComposer: number } }).seen,
  );
  expect(seen.frames).toBeGreaterThan(1);
  expect(seen.onComposer).toBe(0);
});

test("an unread message shows on the navigation and clears when the conversation is opened", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await page.goto("/friends");
  await expect(page.getByRole("heading", { name: "ともだち" })).toBeVisible();
  await expect(chatBadge(page).getByText(/\d/)).toHaveCount(0);

  await sendText(request, friend, conversationId, "みてみて！");
  await sendText(request, friend, conversationId, "すごいの見つけた");
  await expect(chatBadge(page)).toContainText("2");

  await page.goto("/chat");
  const row = page.getByTestId("conversation-row").filter({ hasText: "aoi" });
  await expect(row).toContainText("すごいの見つけた");
  await expect(row).toContainText("2");

  await row.click();
  // The conversation opens at "unread from here", and reading it clears the counters.
  await expect(page.getByTestId("unread-divider")).toBeVisible();
  await expect(bubble(page, "すごいの見つけた")).toBeVisible();
  await expect
    .poll(async () => {
      const unread = await rpc<{ unread?: { badge?: number } }>(
        request,
        `${CONVERSATIONS}/GetUnreadCounts`,
        {},
        me,
      );
      return unread.unread?.badge ?? 0;
    })
    .toBe(0);
  // Back on the list (a phone conversation has no tab bar), the navigation shows no count any more.
  await page.goBack();
  await expect(page.getByTestId("conversation-list")).toBeVisible();
  await expect(chatBadge(page)).toBeVisible();
  await expect(chatBadge(page)).not.toContainText(/\d/);
});

test("a stamp is picked and sent", async ({ page, request, me }) => {
  test.setTimeout(150_000);
  const { friend, conversationId } = await withFriend(request, me);
  await personalStamp(request, me, "あおまる");
  await openConversation(page, conversationId);

  await page.getByRole("button", { name: "スタンプ", exact: true }).click();
  const picker = page.getByTestId("stamp-picker");
  await picker.getByRole("tab", { name: "じぶんのスタンプ" }).click();
  await picker.getByRole("button", { name: "あおまる" }).click();

  await expect(page.getByTestId("stamp-message")).toBeVisible();
  const sent = await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_STAMP",
  );
  expect(sent.stamp?.name).toBe("あおまる");
});

test("a photo is attached, sent, and opens full screen", async ({ page, request, me }) => {
  test.setTimeout(150_000);
  const { friend, conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);

  await page.getByTestId("photo-input").setInputFiles(picture("sunset.png"));
  await keepAsIs(page);
  await expect(page.getByTestId("attachment-chip")).toHaveCount(1);
  await send(page, "きれいだった！");

  // It is in the conversation at once (with its caption), and on the server shortly after.
  const message = bubble(page, "きれいだった！");
  await expect(message).toBeVisible();
  await expect(message).not.toHaveAttribute("data-pending", /.+/, { timeout: 60_000 });
  const sent = await expectMessage(
    request,
    friend,
    conversationId,
    (candidate) => candidate.kind === "MESSAGE_KIND_MEDIA",
  );
  expect(sent.attachments?.[0]?.kind).toBe("ASSET_KIND_IMAGE");
  expect(sent.text).toBe("きれいだった！");

  await message.getByRole("button", { name: "写真をひらく" }).click();
  await expect(page.getByRole("dialog", { name: "写真・動画ビューア" })).toBeVisible();
  await page
    .getByRole("dialog", { name: "写真・動画ビューア" })
    .getByRole("button", { name: "閉じる" })
    .click();
  await expect(page.getByRole("dialog", { name: "写真・動画ビューア" })).toHaveCount(0);
});

test("a photo that opens once is seen by the other person one time, and whoever sent it hears of it", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  test.setTimeout(150_000);
  const { friend, conversationId } = await withFriend(request, me);
  const theirs = await browserOf(browser, testInfo, friend);
  const theirServer = await standIn(theirs);
  await openConversation(theirs, conversationId);
  await openConversation(page, conversationId);

  await page.getByTestId("photo-input").setInputFiles(picture("secret.png", undefined, 900));
  await keepAsIs(page);
  // What it does and does not do is said once it is turned on.
  await expect(page.getByTestId("once-choice")).not.toContainText("スクリーンショット");
  await page.getByRole("switch", { name: "1回だけ見せる" }).click();
  await expect(page.getByTestId("once-choice")).toContainText("スクリーンショット");
  await send(page, "みて");

  // The text is an ordinary message; the photo is a card that shows nothing of it, here either.
  await expect(bubble(page, "みて")).not.toHaveAttribute("data-pending", /.+/, { timeout: 60_000 });
  const mine = page.getByTestId("view-once");
  const card = theirs.getByTestId("view-once");
  await expect(mine).toHaveAttribute("data-status", "sent");
  await expect(mine).toBeDisabled();
  await expect(card).toHaveAttribute("data-status", "ready");
  await expect(theirs.getByTestId("message").locator("img[src*='/media/']")).toHaveCount(0);
  const [sent] = (
    await rpc<{ messages: ApiMessage[] }>(
      request,
      `${MESSAGES}/ListMessages`,
      { conversationId },
      friend,
    )
  ).messages.filter((message) => message.kind === "MESSAGE_KIND_VIEW_ONCE");
  expect(sent?.attachments).toBeUndefined();

  // The picture is lost on its way: that was not the one time.
  await theirServer.route("**/media/until/**", (route) => route.abort());
  await card.click();
  await expect(theirs.getByText("読みこめなかったよ。もう一度タップしてね")).toBeVisible();
  await expect(card).toHaveAttribute("data-status", "ready");
  await theirServer.unroute("**/media/until/**");
  const height = (await card.boundingBox())?.height;

  await card.click();
  const viewer = theirs.getByRole("dialog", { name: "写真・動画ビューア" });
  await expect(viewer).toContainText("とじると、もう見られないよ");
  await expect(viewer.locator("img[src^='blob:']")).toBeVisible();
  await expectViewerReadOverWhite(theirs, viewer);
  await expect(viewer.getByRole("link")).toHaveCount(0);
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect(viewer).toHaveCount(0);

  await expect(card).toHaveAttribute("data-status", "opened");
  await expect(card).toBeDisabled();
  expect((await card.boundingBox())?.height).toBe(height);
  await expect(mine).toHaveAttribute("data-status", "seen");
  await theirs.reload();
  await expect(card).toHaveAttribute("data-status", "opened");
  await expect(
    rpc(request, `${MESSAGES}/OpenViewOnce`, { messageId: sent?.id, viewId: "again" }, friend),
  ).rejects.toThrow(/VIEW_ONCE_OPENED/);

  // Their app noticed a screenshot: everyone is told, and the line leads to the card.
  await rpc(request, `${MESSAGES}/ReportScreenshot`, { messageId: sent?.id }, friend);
  const notice = page.getByRole("button", {
    name: "aoiが1回だけの写真・動画をスクリーンショットしたよ",
  });
  await expect(notice).toBeVisible();
  await expect(theirs.getByTestId("system-message").last()).toContainText("あなたが");
  await theirs.context().close();
});

test("a message is answered, reacted to, edited and unsent", async ({ page, request, me }) => {
  const { friend, conversationId } = await withFriend(request, me);
  const question = await sendText(request, friend, conversationId, "明日なんじ集合？");
  await openConversation(page, conversationId);

  // Reply: the answer carries the quoted message.
  await openActions(page, "明日なんじ集合？");
  await page.getByRole("menuitem", { name: "返信" }).click();
  await expect(page.getByTestId("reply-bar")).toContainText("明日なんじ集合？");
  await send(page, "10時でどう？");
  await expect(bubble(page, "10時でどう？")).toContainText("明日なんじ集合？");
  const answer = await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.text === "10時でどう？",
  );
  expect(answer.replyTo?.messageId).toBe(question.id);

  // React: one tap on a quick reaction, and it can be taken back by tapping the chip.
  await openActions(page, "明日なんじ集合？");
  await page.getByRole("menuitem", { name: "❤️ でリアクション" }).click();
  const chip = bubble(page, "明日なんじ集合？")
    .getByTestId("reactions")
    .getByRole("button", { name: /❤️/ });
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.id === question.id && message.reactions?.[0]?.emoji === "❤️",
  );
  // A reaction from the other side joins in live.
  await rpc(request, `${MESSAGES}/AddReaction`, { messageId: answer.id, emoji: "👍" }, friend);
  await expect(bubble(page, "10時でどう？").getByTestId("reactions")).toContainText("👍");

  // Edit.
  await openActions(page, "10時でどう？");
  await page.getByRole("menuitem", { name: "編集" }).click();
  await expect(page.getByTestId("editing-bar")).toBeVisible();
  await page.getByRole("textbox", { name: "メッセージを入力" }).fill("やっぱ11時で！");
  await page.getByRole("button", { name: "保存", exact: true }).click();
  await expect(bubble(page, "やっぱ11時で！")).toContainText("編集済み");
  await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.id === answer.id && message.text === "やっぱ11時で！",
  );

  // Unsend, while it is being edited once more: a tombstone stays for everyone, and the box is free again.
  await openActions(page, "やっぱ11時で！");
  await page.getByRole("menuitem", { name: "編集" }).click();
  await expect(page.getByTestId("editing-bar")).toBeVisible();
  await openActions(page, "やっぱ11時で！");
  await page.getByRole("menuitem", { name: "送信取消" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "送信取消" }).click();
  await expect(
    page.getByTestId("message").filter({ hasText: "メッセージの送信を取り消したよ" }),
  ).toBeVisible();
  await expect(bubble(page, "やっぱ11時で！")).toHaveCount(0);
  await expect(page.getByTestId("editing-bar")).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "メッセージを入力" })).toHaveValue("");
  await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.id === answer.id && message.deleted === true,
  );
});

/** The entries of the menu that is open: where each stands, and which can be pressed. */
async function entriesOf(page: Page): Promise<{ words: string; off: boolean; at: string }[]> {
  return page.getByRole("menu").evaluate(async (menu) => {
    for (let at: Element | null = menu; at; at = at.parentElement)
      await Promise.all(at.getAnimations().map(({ finished }) => finished.catch(() => {})));
    return [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')].map((entry) => {
      const { x, y, width, height } = entry.getBoundingClientRect();
      return {
        words: entry.getAttribute("aria-label") ?? entry.textContent?.trim() ?? "",
        off: entry.matches(':disabled, [aria-disabled="true"]'),
        at: [x, y, width, height].map(Math.round).join(" "),
      };
    });
  });
}

for (const way of ["pressed", "button"] as const)
  test(`an open menu says what became of its message, and moves nothing (${way})`, async ({
    page,
    request,
    me,
  }) => {
    test.skip(
      way === "button" && (page.viewportSize()?.width ?? 0) < 1024,
      "the hover buttons are for a mouse",
    );
    const { friend, conversationId } = await withFriend(request, me);
    const sent = await sendText(request, friend, conversationId, "集合は北口で");
    await rpc(request, `${MESSAGES}/AddReaction`, { messageId: sent.id, emoji: "👍" }, friend);
    await openConversation(page, conversationId);
    await expect(bubble(page, "集合は北口で").getByTestId("reactions")).toContainText("👍");
    if (way === "pressed") await openActions(page, "集合は北口で");
    else {
      await bubble(page, "集合は北口で").getByText("集合は北口で").first().hover();
      await bubble(page, "集合は北口で").getByRole("button", { name: "その他" }).click();
    }
    const menu = page.getByRole("menu");
    const entry = (name: string) => menu.getByRole("menuitem", { name, exact: true });
    await expect(entry("ピン留めする")).toBeVisible();
    const before = await entriesOf(page);
    const places = before.map(({ at }) => at);
    const press = before.map(({ words }) => words);

    // Pinned by the other side: the entry turns where it stands.
    await rpc(request, `${MESSAGES}/PinMessage`, { messageId: sent.id }, friend);
    await expect(entry("ピン留めをはずす")).toBeVisible();
    let now = await entriesOf(page);
    expect(now.map(({ at }) => at)).toEqual(places);
    expect(now.map(({ words }) => words)).toEqual(
      press.map((words) => (words === "ピン留めする" ? "ピン留めをはずす" : words)),
    );

    // The last reaction taken back, and the words changed: nobody to list any more, the rest as it was.
    await rpc(request, `${MESSAGES}/RemoveReaction`, { messageId: sent.id, emoji: "👍" }, friend);
    await rpc(request, `${MESSAGES}/EditMessage`, { messageId: sent.id, text: "南口で" }, friend);
    await expect(bubble(page, "南口で")).toBeAttached();
    await expect(entry("リアクションした人")).toBeDisabled();
    now = await entriesOf(page);
    expect(now.map(({ at }) => at)).toEqual(places);
    expect(now.filter(({ off }) => off).map(({ words }) => words)).toEqual(["リアクションした人"]);

    // Taken back: the menu stays, says so, and offers nothing.
    await rpc(request, `${MESSAGES}/DeleteMessage`, { messageId: sent.id }, friend);
    await expect(page.getByText("このメッセージはもうないよ")).toBeInViewport({ ratio: 1 });
    now = await entriesOf(page);
    expect(now.map(({ at }) => at)).toEqual(places);
    expect(now.every(({ off }) => off)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
  });

test("a long press opens a message's menu, and letting go picks nothing of it", async ({
  page,
  request,
  me,
}) => {
  needs(page, "finger");
  test.skip((page.viewportSize()?.width ?? 0) >= 1024, "a finger's press, on a phone");
  const { friend, conversationId } = await withFriend(request, me);
  // A talk as long as the screen: its newest message stands at the foot, where the sheet comes up.
  await sendText(request, friend, conversationId, Array(20).fill("もちもの").join("\n"));
  await openConversation(page, conversationId);
  await send(page, "あとでね");
  const words = bubble(page, "あとでね").getByText("あとでね").first();
  await expectMessage(request, friend, conversationId, (message) => message.text === "あとでね");
  // Standing still at the foot, and nothing over it.
  await words.hover({ trial: true });
  const box = (await words.boundingBox())!;
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        ({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest("[role=menu]")),
        at,
      ),
    )
    .toBe(true);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  // The click a browser makes of a release comes after it: nothing to wait for but time.
  await page.waitForTimeout(500);
  await expect(menu).toBeVisible();

  // The next press is one again.
  await menu.getByRole("menuitem", { name: "返信する" }).tap();
  await expect(menu).toBeHidden();
  await expect(composer(page)).toBeFocused();
});

test("by keyboard, a message has its menu, and the list goes on where a talk left it", async ({
  page,
  request,
  me,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, "a phone has no such keyboard");
  for (const words of ["いち", "に", "さん"]) {
    const { friend, conversationId } = await withFriend(request, me);
    await sendText(request, friend, conversationId, words);
    if (words === "さん") await openConversation(page, conversationId);
  }

  // One stop for each message, on the way back from the box.
  await composer(page).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press(`Shift+${tabKey(page)}`);
  await expect(page.getByRole("button", { name: "その他" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "❤️ でリアクション" })).toBeVisible();
  await page.getByRole("menuitem", { name: "返信" }).press("Enter");
  await expect(page.getByTestId("reply-bar")).toContainText("さん");

  // Archived from its row: the row that has its place now has the focus.
  const rows = page.getByTestId("conversation-list").getByRole("listitem");
  const more = (words: string) => rows.filter({ hasText: words }).getByRole("button").last();
  await more("に").press("Enter");
  await page.getByRole("menuitem", { name: "アーカイブ" }).press("Enter");
  await expect(rows).toHaveCount(2);
  await expect(rows.filter({ hasText: "いち" }).getByRole("link")).toBeFocused();
});

test("a reply is written on right after its menu, and a menu left with Escape gives the focus back", async ({
  page,
  request,
  me,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, "a phone has a sheet and no hover");
  const { friend, conversationId } = await withFriend(request, me);
  await sendText(request, friend, conversationId, "さん");
  await openConversation(page, conversationId);

  const button = page.getByTestId("message").getByRole("button", { name: "その他" });
  const menu = page.getByRole("menu");
  await button.press("Enter");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(button).toBeFocused();

  await button.press("Enter");
  await page.getByRole("menuitem", { name: "返信" }).click();
  await expect(composer(page)).toBeFocused();
  // The list is gone after its animation; it takes the focus out of the field no more.
  await expect(menu).toHaveCount(0);
  await page.keyboard.type("yes");
  await expect(composer(page)).toHaveValue("yes");
});

test("a message's menu from its hover button stays at the button, and unsends from there", async ({
  page,
  request,
  me,
}) => {
  test.skip((page.viewportSize()?.width ?? 0) < 1024, "the hover buttons are for a mouse");
  const { conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);
  await send(page, "メニューから消す");
  const text = bubble(page, "メニューから消す").getByText("メニューから消す").first();
  await text.hover();
  const more = page.getByRole("button", { name: "その他" });
  await more.click();
  const menu = page.getByRole("menu");
  // With the pointer in the menu the bubble is no longer hovered: the menu still hangs at its button.
  await menu.getByRole("menuitem", { name: "送信取消" }).hover();
  const button = await more.boundingBox();
  const box = await menu.boundingBox();
  expect(button && box && Math.abs(box.y - (button.y + button.height)) < 24).toBe(true);
  expect(button && box && box.x + box.width >= button.x).toBe(true);
  await menu.getByRole("menuitem", { name: "送信取消" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "送信取消" }).click();
  await expect(
    page.getByTestId("message").filter({ hasText: "メッセージの送信を取り消したよ" }),
  ).toBeVisible();
});

test("a message edited or unsent while its page was on its way shows as it is now", async ({
  page,
  server,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  const question = await sendText(request, friend, conversationId, "あした空いてる？");
  const line = await realtimeLine(page);
  await openConversation(page, conversationId);

  // The connection drops: what is sent meanwhile comes with the page read to catch up.
  await line.drop();
  const meeting = await sendText(request, friend, conversationId, "集合は駅前で");
  const oops = await sendText(request, friend, conversationId, "ごめん今のなし");
  const newest = await holdAnswer(
    server,
    `${MESSAGES}/ListMessages`,
    (body) => fromBinary(chat.ListMessagesRequestSchema, body).position.case === undefined,
  );
  line.reconnect();
  // The newest page is read on the Welcome, with both messages as they were…
  await newest.asked;
  // …and one is edited, the other unsent, before it arrives.
  await rpc(
    request,
    `${MESSAGES}/EditMessage`,
    { messageId: meeting.id, text: "集合は改札で！" },
    friend,
  );
  await rpc(request, `${MESSAGES}/DeleteMessage`, { messageId: oops.id }, friend);
  // A reaction pushed after both: once it shows, so have they.
  await rpc(request, `${MESSAGES}/AddReaction`, { messageId: question.id, emoji: "👍" }, friend);
  await expect(bubble(page, "あした空いてる？").getByTestId("reactions")).toContainText("👍");

  newest.release();
  await expect(bubble(page, "集合は改札で！")).toContainText("編集済み");
  await expect(
    page.getByTestId("message").filter({ hasText: "メッセージの送信を取り消したよ" }),
  ).toBeVisible();
  await expect(bubble(page, "集合は駅前で")).toHaveCount(0);
  await expect(bubble(page, "ごめん今のなし")).toHaveCount(0);
});

test("a message that could not be sent stays with a way to try again", async ({
  page,
  server,
  request,
  me,
}) => {
  const { conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);

  // The server refuses the first attempt.
  let failing = true;
  await server.route("**/api/tokuly.chat.v1.MessageService/SendMessage", (route) =>
    failing
      ? route.fulfill({ status: 403, json: { code: "permission_denied", message: "no" } })
      : route.continue(),
  );
  await send(page, "とどけ〜");
  const message = bubble(page, "とどけ〜");
  await expect(message).toHaveAttribute("data-pending", "failed");

  failing = false;
  await message.getByRole("button", { name: "もう一度送る" }).click();
  await expect(message).not.toHaveAttribute("data-pending", /.+/);
  await expect(page.getByTestId("message").filter({ hasText: "とどけ〜" })).toHaveCount(1);
});

test("a message written without a network goes out by itself once it is back", async ({
  page,
  context,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);

  await context.setOffline(true);
  await send(page, "トンネルの中！");
  await send(page, "もうすぐ出るよ");
  const first = bubble(page, "トンネルの中！");
  await expect(first.getByTestId("message-waiting")).toBeVisible();
  await expect(first).toHaveAttribute("data-pending", "waiting");

  await context.setOffline(false);
  for (const text of ["トンネルの中！", "もうすぐ出るよ"]) {
    await expect(bubble(page, text)).not.toHaveAttribute("data-pending", /.+/);
    await expect(page.getByTestId("message").filter({ hasText: text })).toHaveCount(1);
  }
  // In the order they were written, for the other one as well.
  const { messages } = await rpc<{ messages: { text?: string; seq: string }[] }>(
    request,
    "tokuly.chat.v1.MessageService/ListMessages",
    { conversationId },
    friend,
  );
  expect(
    messages
      .toSorted((a, b) => Number(a.seq) - Number(b.seq))
      .map(({ text }) => text)
      .filter(Boolean),
  ).toEqual(["トンネルの中！", "もうすぐ出るよ"]);
});

test("a pinned message is kept at the top and found again; search finds old messages", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await sendText(request, friend, conversationId, "集合は駅の東口ね");
  for (let index = 1; index <= 30; index++)
    await sendText(request, friend, conversationId, `つぶやき ${index}`);
  await openConversation(page, conversationId);
  // With this much unread, the conversation opens where the reading left off; one tap goes to the newest.
  await expect(page.getByTestId("unread-divider")).toBeVisible();
  await expect(bubble(page, "集合は駅の東口ね")).toBeVisible();
  await page.getByTestId("jump-to-latest").click();
  await expect(bubble(page, "つぶやき 30")).toBeVisible();

  // Search finds the old message and jumps to it.
  await page.getByRole("button", { name: "トークのメニュー" }).click();
  await page.getByRole("menuitem", { name: "さがす" }).click();
  await page.getByRole("searchbox", { name: "メッセージをさがす", exact: true }).fill("東口");
  await page.getByTestId("message-result").filter({ hasText: "集合は駅の東口ね" }).click();
  await expect(bubble(page, "集合は駅の東口ね")).toBeVisible();

  // Pin it: a bar under the header shows it from now on.
  await openActions(page, "集合は駅の東口ね");
  await page.getByRole("menuitem", { name: "ピン留めする" }).click();
  await expect(page.getByTestId("pinned-bar")).toContainText("集合は駅の東口ね");
  // The conversation notes who pinned it, down at the newest messages.
  await page.getByTestId("jump-to-latest").click();
  await expect(
    page.getByTestId("system-message").filter({ hasText: "ピン留めしたよ" }),
  ).toBeVisible();
});

test("the chat list's search finds messages everywhere, opens each at its place and leads back", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await sendText(request, friend, conversationId, "夏祭りは鳥居の前で");
  for (let index = 1; index <= 60; index++)
    await sendText(request, friend, conversationId, `つぶやき ${index}`);
  const { conversation: group } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "ゆかた部", memberIds: [me.userId] },
    friend,
  );
  for (let index = 1; index <= 5; index++)
    await sendText(request, friend, group.id, `夏祭りの計画 ${index}`);

  // The conversation was open before, at its newest messages: the hit is not among those it holds.
  await openConversation(page, conversationId);
  await page.getByTestId("jump-to-latest").click();
  await expect(bubble(page, "つぶやき 60")).toBeInViewport();
  await page.goto("/chat");

  const field = page.getByRole("searchbox", { name: "トークやメッセージをさがす" });
  await field.fill("夏");
  await field.fill("夏祭り");
  const found = page.getByTestId("conversation-hits");
  await expect(found).toHaveCount(2);
  // The conversation with the newest hit first, with its three newest and how many there are.
  await expect(found.nth(0)).toContainText("ゆかた部");
  await expect(found.nth(0)).toContainText("5件");
  await expect(found.nth(0).getByTestId("message-result")).toHaveCount(3);
  await expect(found.nth(1)).toContainText("1件");

  // A hit opens its conversation at the message, marked for a moment.
  const hit = found.nth(1).getByTestId("message-result");
  await hit.click();
  const old = page.getByTestId("message").filter({ hasText: "夏祭りは鳥居の前で" });
  await expect(old).toBeInViewport();
  await expect(old).toHaveClass(/bg-brand-soft/);
  await expect(old).not.toHaveClass(/bg-brand-soft/);

  // Back to the results as they were; the same hit opens there again.
  await page.goBack();
  await expect(field).toHaveValue("夏祭り");
  await expect(hit).toBeInViewport();
  await hit.click();
  await expect(old).toBeInViewport();
  await page.getByTestId("jump-to-latest").click();
  await expect(bubble(page, "つぶやき 60")).toBeInViewport();
  if (test.info().project.name === "desktop") {
    // Beside the open conversation, pressing the hit it was opened with brings the message back:
    // when it has to be read again, and when the list holds it above what is on screen.
    await hit.click();
    await expect(old).toBeInViewport();
    await expect(old).not.toHaveClass(/bg-brand-soft/);
    await page.getByTestId("message-list").evaluate((list) => list.scrollTo(0, list.scrollHeight));
    await expect(old).not.toBeInViewport();
    await hit.click();
    await expect(old).toBeInViewport();
  }

  // All the hits of one conversation: its own search, with the words in it.
  await page.goBack();
  if (!(await field.isVisible())) await page.goto("/chat");
  await field.fill("夏祭り");
  await page.getByRole("link", { name: "このトークの結果をぜんぶ見る" }).click();
  await expect(
    page.getByRole("searchbox", { name: "メッセージをさがす", exact: true }),
  ).toHaveValue("夏祭り");
  await expect(page.getByText("夏祭りの計画 1")).toHaveCount(2);

  // One kana is in nearly every message: the search says what it needs.
  await page.goto("/chat");
  await field.fill("の");
  await expect(page.getByText("メッセージは2文字以上でさがせるよ")).toBeVisible();
});

// ───────────────────────────── Conversations ─────────────────────────────

test("a group is created with friends and renamed", async ({ page, request, me }) => {
  const aoi = await createAccount(request, "aoi");
  const ren = await createAccount(request, "ren");
  await befriend(request, me, aoi);
  await befriend(request, me, ren);
  await page.goto("/chat");

  await page.getByRole("button", { name: "新しいチャット" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /^グループをつくる/ }).click();
  await dialog.getByLabel("グループ名").fill("放課後メンバー");
  await dialog.getByRole("button", { name: "ともだちを入れる" }).click();
  await page.getByRole("button", { name: "aoi" }).click();
  await page.getByRole("button", { name: "ren" }).click();
  await page.getByRole("button", { name: "これでOK" }).click();
  await dialog.getByRole("button", { name: "グループをつくる", exact: true }).click();

  // The new group opens, and its creation is noted in the conversation.
  await expect(page.getByTestId("conversation-title")).toHaveText("放課後メンバー");
  await expect(page.getByTestId("system-message").first()).toContainText("放課後メンバー");
  await send(page, "よろしく〜！");
  await expect(bubble(page, "よろしく〜！")).toBeVisible();

  // Rename it from the details.
  await page.getByRole("button", { name: "放課後メンバーのトーク情報" }).click();
  await expect(page.getByTestId("member-row")).toHaveCount(3);
  const rename = page.getByRole("button", { name: "グループ名を変更" });
  await rename.click();
  // Given up: the name stays, and the details are open as before.
  await page.keyboard.press("Escape");
  await expect(rename).toBeFocused();
  await expect(page.getByTestId("member-row")).toHaveCount(3);
  await rename.click();
  await page.getByRole("textbox", { name: "グループ名" }).fill("カラオケ部");
  await page.getByRole("textbox", { name: "グループ名" }).press("Enter");
  await expect(page.getByTestId("conversation-title")).toHaveText("カラオケ部");
  await expect(page.getByTestId("system-message").filter({ hasText: "カラオケ部" })).toBeVisible();

  // The others have the group, under its new name.
  const theirs = await rpc<{ conversations?: { name: string }[] }>(
    request,
    `${CONVERSATIONS}/ListConversations`,
    {},
    aoi,
  );
  expect(theirs.conversations?.map((conversation) => conversation.name)).toContain("カラオケ部");
});

test("a group's name and members are checked before it is made or renamed", async ({
  page,
  request,
  me,
}) => {
  const aoi = await createAccount(request, "aoi");
  await befriend(request, me, aoi);
  await page.goto("/chat");

  await page.getByRole("button", { name: "新しいチャット" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /^グループをつくる/ }).click();
  // One press names everything that is missing.
  await dialog.getByRole("button", { name: "グループをつくる", exact: true }).click();
  await expect(dialog.getByText("グループ名は1〜50文字で入力してね")).toBeVisible();
  await expect(dialog.getByText("メンバーを1人以上えらんでね")).toBeVisible();
  // Spaces alone are no name.
  await dialog.getByLabel("グループ名").fill("   ");
  await expect(dialog.getByText("グループ名は1〜50文字で入力してね")).toBeVisible();
  await dialog.getByLabel("グループ名").fill("図書委員");
  await dialog.getByRole("button", { name: "ともだちを入れる" }).click();
  await page.getByRole("button", { name: "aoi" }).click();
  await page.getByRole("button", { name: "これでOK" }).click();
  await expect(dialog.getByRole("alert").filter({ hasText: /\S/ })).toHaveCount(0);
  await dialog.getByRole("button", { name: "グループをつくる", exact: true }).click();
  await expect(page.getByTestId("conversation-title")).toHaveText("図書委員");

  // A blank new name is refused under the field, and the old one stays.
  await page.getByRole("button", { name: "図書委員のトーク情報" }).click();
  await page.getByRole("button", { name: "グループ名を変更" }).click();
  await page.getByRole("textbox", { name: "グループ名" }).fill(" ");
  await page.getByRole("textbox", { name: "グループ名" }).press("Enter");
  await expect(page.getByText("グループ名は1〜50文字で入力してね")).toBeVisible();
  await expect(page.getByTestId("conversation-title")).toHaveText("図書委員");
});

test("messages are set to disappear, both see it, and one whose time is over leaves only its room", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await sendText(request, friend, conversationId, "のこるメッセージ");
  // The browser's clock goes on by a minute below; the server's does not, and is not heard from then on:
  // it would put the browser's right, and what went too early back.
  const line = await realtimeLine(page);
  await page.clock.install();
  await openConversation(page, conversationId);
  const mark = page.getByTestId("disappearing-mark");
  await expect(mark).toHaveCount(0);
  const title = await page.getByTestId("conversation-title").boundingBox();

  await page.getByRole("button", { name: "aoiのトーク情報" }).click();
  await page.getByRole("combobox", { name: "消えるメッセージ" }).click();
  await page.getByRole("option", { name: "1分", exact: true }).click();
  await expect(page.getByRole("combobox", { name: "消えるメッセージ" })).toContainText("1分");
  await expect(page.getByText(/スクリーンショットをされることはある/)).toBeVisible();
  await expect(page.getByTestId("system-message").last()).toContainText("1分で消えるようにした");
  await page.keyboard.press("Escape");
  // The mark takes its place beside the name, which stays where it was.
  await expect(mark).toBeVisible();
  expect((await page.getByTestId("conversation-title").boundingBox())?.y).toBe(title?.y);
  const theirs = await rpc<{ conversation: { disappearAfterSeconds?: number } }>(
    request,
    `${CONVERSATIONS}/GetConversation`,
    { conversationId },
    friend,
  );
  expect(theirs.conversation.disappearAfterSeconds).toBe(60);

  await send(page, "きえるメッセージ");
  await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.text === "きえるメッセージ",
  );
  await expect(bubble(page, "きえるメッセージ")).toBeVisible();
  await sendText(request, friend, conversationId, "きえるへんじ");
  await expect(bubble(page, "きえるへんじ")).toBeVisible();
  const stays = bubble(page, "のこるメッセージ");
  const notice = page.getByTestId("system-message").last();
  const before = [await stays.boundingBox(), await notice.boundingBox()];
  await line.drop();
  await page.clock.fastForward("01:05");
  await expect(bubble(page, "きえるメッセージ")).toHaveCount(0);
  await expect(bubble(page, "きえるへんじ")).toHaveCount(0);
  // Each leaves its room: what else is on screen stays where it was.
  const rooms = page.getByTestId("gone-message");
  await expect(rooms).toHaveCount(2);
  await expect(rooms.first()).toHaveText("");
  expect([await stays.boundingBox(), await notice.boundingBox()]).toEqual(before);
  // Opened anew, the conversation has no trace of them.
  await page.goto("/chat");
  await page.getByTestId("conversation-row").first().click();
  await expect(stays).toBeVisible();
  await expect(rooms).toHaveCount(0);
});

test("a message from someone who is not a friend waits as a request until it is accepted", async ({
  page,
  request,
  me,
}) => {
  // Requests reach people who accept messages from everyone.
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { privacyChange: { directMessagesFrom: "AUDIENCE_EVERYONE" } },
    me,
  );
  const stranger = await createAccount(request, "kai");
  const conversationId = await directWith(request, stranger, me);
  await sendText(request, stranger, conversationId, "はじめまして！");

  await page.goto("/chat");
  // Not in the inbox, and not counted as unread there: it waits under "requests".
  await expect(page.getByTestId("conversation-row")).toHaveCount(0);
  const requests = page.getByRole("tab", { name: /リクエスト/ });
  await expect(requests).toContainText("1");
  await requests.click();
  await page.getByTestId("conversation-row").filter({ hasText: "kai" }).click();

  await expect(bubble(page, "はじめまして！")).toBeVisible();
  await expect(page.getByTestId("composer")).toHaveCount(0);
  await page.getByTestId("request-bar").getByRole("button", { name: "承認" }).click();

  // Accepted: it can be answered, and it is an ordinary conversation from now on.
  await send(page, "よろしくね！");
  await expect(bubble(page, "よろしくね！")).toBeVisible();
  await expectMessage(
    request,
    stranger,
    conversationId,
    (message) => message.text === "よろしくね！",
  );
  const inbox = await rpc<{ conversations?: { id: string }[] }>(
    request,
    `${CONVERSATIONS}/ListConversations`,
    {},
    me,
  );
  expect(inbox.conversations?.map((conversation) => conversation.id)).toContain(conversationId);
});

/** `me`, and "kai", who takes messages from everyone and is no friend, in a browser of their own. */
async function withStranger(
  { browser, request, me }: { browser: Browser; request: APIRequestContext; me: Account },
  testInfo: TestInfo,
) {
  const kai = await createAccount(request, "kai");
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { privacyChange: { directMessagesFrom: "AUDIENCE_EVERYONE" } },
    kai,
  );
  const conversationId = await directWith(request, me, kai);
  return { kai, conversationId, theirs: await browserOf(browser, testInfo, kai) };
}

test("a message request is taken back from its row, its menu and its talk, and the other side has nothing of it", async ({
  page,
  browser,
  request,
  me,
}, testInfo) => {
  const { conversationId, theirs } = await withStranger({ browser, request, me }, testInfo);
  await sendText(request, me, conversationId, "はじめまして！");
  await page.goto("/chat");
  await theirs.goto("/chat");
  const requests = theirs.getByRole("tab", { name: /リクエスト/ });
  await requests.click();
  const mine = page.getByRole("listitem").filter({ has: page.getByTestId("conversation-row") });
  const theirRows = theirs.getByTestId("conversation-row");

  // From the row, whose words and button say what it waits for.
  await expect(theirRows).toHaveCount(1);
  await expect(mine.getByTestId("request-waiting")).toHaveText("承認待ち");
  await mine.getByTestId("request-withdraw").click();
  await expect(mine.getByTestId("decided")).toHaveText("リクエストを取り消したよ");
  await expect(theirRows).toHaveCount(0);
  await expect(requests).not.toContainText("1");

  // Written again, it is a request again; from the menu this time.
  await sendText(request, me, conversationId, "もういちど！");
  await expect(theirRows).toContainText("もういちど！");
  await expect(mine).toHaveCount(1);
  await expect(mine.getByTestId("decided")).toHaveCount(0);
  await mine.getByTestId("conversation-row").click({ button: "right" });
  await page.getByRole("menuitem", { name: "リクエストを取り消す" }).click();
  await expect(mine.getByTestId("decided")).toHaveText("リクエストを取り消したよ");
  await expect(theirRows).toHaveCount(0);

  // The last one it may hold, while both have the talk open.
  await page.goto(`/chat/${conversationId}`);
  await expect(bubble(page, /はじめまして|もういちど/)).toHaveCount(0);
  await send(page, "さいごだよ");
  await theirRows.click();
  await expect(bubble(theirs, "さいごだよ")).toBeVisible();
  await page.getByTestId("conversation-screen").getByTestId("request-withdraw").click();
  await expect(page).toHaveURL(/\/chat$/);
  await expect(theirs.getByTestId("request-bar")).toHaveCount(0);
  await expect(bubble(theirs, "さいごだよ")).toHaveCount(0);

  // All three are used up: the empty talk says who writes next, and offers nothing that would be refused.
  await page.goto(`/chat/${conversationId}`);
  const nothing = page.getByTestId("empty-conversation");
  await expect(nothing).toContainText("kaiに話しかけられるのを待とう！");
  await expect(nothing.getByRole("button")).toHaveCount(0);
  await expect(page.getByText("相手から話しかけられると、つづきを送れるよ！")).toBeVisible();
});

test.describe("in English on a narrow phone", () => {
  test.use({ locale: "en-US", viewport: { width: 320, height: 700 } });

  test("the row of a request one sent says that it waits, and its button is whole", async ({
    page,
    browser,
    request,
    me,
  }, testInfo) => {
    const { conversationId } = await withStranger({ browser, request, me }, testInfo);
    await sendText(request, me, conversationId, "はじめまして！");
    await page.goto("/chat");
    await expect(page.getByTestId("request-waiting")).toHaveText("Pending");
    await expect(page.getByTestId("request-withdraw")).toBeInViewport({ ratio: 1 });
  });
});

test("a request taken back in its talk is written and taken back there once more", async ({
  page,
  browser,
  request,
  me,
}, testInfo) => {
  const { conversationId, theirs } = await withStranger({ browser, request, me }, testInfo);
  await theirs.goto("/chat");
  await theirs.getByRole("tab", { name: /リクエスト/ }).click();
  const theirRows = theirs.getByTestId("conversation-row");
  const takeBack = page.getByTestId("conversation-screen").getByTestId("request-withdraw");
  for (const left of [2, 1]) {
    await page.goto(`/chat/${conversationId}`);
    await expect(takeBack).toHaveCount(0);
    await page.getByRole("button", { name: "手を振る" }).click();
    await expect(page.getByTestId("composer")).toContainText(`あと${left}通`);
    await expect(theirRows).toHaveCount(1);
    await takeBack.click();
    await expect(page).toHaveURL(/\/chat$/);
    await expect(theirRows).toHaveCount(0);
  }
});

test("a conversation is pinned, muted and hidden from its menu", async ({ page, request, me }) => {
  const { friend, conversationId } = await withFriend(request, me);
  const { friend: other, conversationId: otherId } = await withFriend(request, me, "ren");
  await sendText(request, friend, conversationId, "さきに送ったよ");
  await sendText(request, other, otherId, "あとから送ったよ");
  await page.goto("/chat");
  const rows = page.getByTestId("conversation-row");
  await expect(rows.first()).toContainText("ren");

  // Pinned conversations come first, whatever is newer.
  await rows.filter({ hasText: "aoi" }).click({ button: "right" });
  await page.getByRole("menuitem", { name: "トークを上に固定" }).click();
  await expect(rows.first()).toContainText("aoi");

  // Muted for an hour.
  await rows.filter({ hasText: "ren" }).click({ button: "right" });
  await page.getByRole("menuitem", { name: "通知をオフ" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "1時間" }).click();
  await expect(rows.filter({ hasText: "ren" }).getByLabel("通知オフ")).toBeVisible();

  // Hidden until the next message.
  await rows.filter({ hasText: "ren" }).click({ button: "right" });
  await page.getByRole("menuitem", { name: "非表示にする" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "非表示にする" }).click();
  await expect(rows).toHaveCount(1);
  await sendText(request, other, otherId, "ただいま！");
  await expect(rows.filter({ hasText: "ren" })).toContainText("ただいま！");
});

test("a group the person was removed from stays gone when a list read before the removal answers late", async ({
  page,
  server,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await sendText(request, friend, conversationId, "やっほー");
  const { conversation: group } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "放課後クラブ", memberIds: [me.userId] },
    friend,
  );
  const line = await realtimeLine(page);
  await page.goto("/chat");
  const rows = page.getByTestId("conversation-row");
  await expect(rows.filter({ hasText: "放課後クラブ" })).toBeVisible();

  // The connection drops: a message sent meanwhile is only in what the list reads next.
  await line.drop();
  await sendText(request, friend, conversationId, "まだいる？");
  const answer = await holdAnswer(
    server,
    `${CONVERSATIONS}/ListConversations`,
    (body) =>
      fromBinary(chat.ListConversationsRequestSchema, body).filter ===
      chat.ConversationFilter.INBOX,
  );
  line.reconnect();
  // Read again on the Welcome; the server's answer still has the group…
  await answer.asked;
  // …and the person is removed from it before that answer arrives.
  await rpc(
    request,
    `${CONVERSATIONS}/RemoveMember`,
    { conversationId: group.id, userId: me.userId },
    friend,
  );
  await expect(rows.filter({ hasText: "放課後クラブ" })).toHaveCount(0);

  answer.release();
  await expect(rows.filter({ hasText: "まだいる？" })).toBeVisible();
  await expect(rows.filter({ hasText: "放課後クラブ" })).toHaveCount(0);
});

// ───────────────────────────── POV ─────────────────────────────

test("a POV request arrives, counts down, and can be declined", async ({ page, request, me }) => {
  const { friend, conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);

  await rpc(request, `${POV}/RequestPov`, { conversationId, note: "今どこ？" }, friend);
  const card = page.getByTestId("pov-request");
  await expect(card).toContainText("aoiがPOVをリクエスト！");
  await expect(card).toContainText("今どこ？");
  await expect(card).toContainText(/あと 1:5\d:\d\d/);
  await expect(page.getByTestId("pov-banner")).toBeVisible();

  await card.getByRole("button", { name: "ごめんね" }).click();
  await expect(card).toContainText("今回はパスしたよ");
  await expect(page.getByTestId("pov-banner")).toHaveCount(0);
  const asked = await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_POV_REQUEST",
  );
  expect(asked.povRequest?.state).toBe("POV_STATE_DECLINED");
});

test("a POV request is answered with the camera, and the answer is kept once it is saved", async ({
  page,
  request,
  me,
}) => {
  needs(page, "camera");
  test.setTimeout(150_000);
  const { friend, conversationId } = await withFriend(request, me);
  const { request: asked } = await rpc<{ request: { id: string } }>(
    request,
    `${POV}/RequestPov`,
    { conversationId, note: "見せて〜！" },
    friend,
  );
  await openConversation(page, conversationId);

  await page.getByTestId("pov-request").getByRole("button", { name: "撮って送る" }).click();
  const camera = page.getByRole("dialog");
  await expect(camera.getByTestId("pov-preview")).toBeVisible();
  await camera.getByRole("button", { name: "写真を撮る" }).click();
  await expect(camera.getByRole("list", { name: "撮ったもの" }).getByRole("listitem")).toHaveCount(
    1,
  );
  await camera.getByRole("button", { name: "POVを送る" }).click();

  // The answer is a photo that disappears after a day unless the person who asked saves it.
  const answer = page.getByTestId("message").filter({ hasText: "で消えるよ" });
  await expect(answer).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId("pov-request")).toContainText("POVが届いたよ！");
  await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_MEDIA",
  );
  await rpc(request, `${POV}/SavePov`, { requestId: asked.id }, friend);
  await expect(page.getByTestId("message").filter({ hasText: "保存済み" })).toBeVisible();
});

test("a poll is asked from the composer, both vote, the result moves, and who asked ends it", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const { friend, conversationId } = await withFriend(request, me);
  const other = await browserOf(browser, testInfo, friend);
  await openConversation(other, conversationId);
  await openConversation(page, conversationId);

  await page.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "アンケート" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("質問（なくてもOK）").fill("お昼どうする？");
  await dialog.getByLabel("選択肢1").fill("カレー");
  await expect(dialog.getByRole("button", { name: "送信" })).toBeDisabled();
  await dialog.getByLabel("選択肢2").fill("ラーメン");
  await dialog.getByRole("button", { name: "送信" }).click();
  await expect(dialog).toBeHidden();

  const mine = page.getByTestId("poll");
  const theirs = other.getByTestId("poll");
  await expect(theirs).toContainText("お昼どうする？");
  await expect(theirs).toContainText("0人が投票");
  await expect(theirs.getByRole("button", { name: "締め切る" })).toHaveCount(0);
  const before = await mine.boundingBox();

  // A tap is a vote; the other person's screen moves by itself.
  await theirs.getByRole("button", { name: "ラーメン" }).click();
  await expect(mine.getByTestId("poll-share")).toHaveText(["0%（0票）", "100%（1票）"]);
  await mine.getByRole("button", { name: "カレー" }).click();
  await expect(theirs.getByTestId("poll-share")).toHaveText(["50%（1票）", "50%（1票）"]);
  await expect(mine.getByRole("button", { name: "投票を取り消す" })).toBeVisible();
  expect((await mine.boundingBox())?.height).toBe(before?.height);
  await expect(theirs.getByTestId("poll-facts")).toContainText("2人が投票");
  // Another choice takes the place of the first, and a vote can be taken back.
  await theirs.getByRole("button", { name: "カレー" }).click();
  await expect(mine.getByTestId("poll-share")).toHaveText(["100%（2票）", "0%（0票）"]);
  await theirs.getByRole("button", { name: "投票を取り消す" }).click();
  await expect(mine.getByTestId("poll-facts")).toContainText("1人が投票");

  await mine.getByRole("button", { name: "締め切る" }).click();
  await expect(theirs).toHaveAttribute("data-closed", "true");
  await expect(theirs.getByRole("button")).toHaveCount(0);
  await expect(theirs.getByTestId("poll-facts")).toContainText("終了");
  await expect(mine).toHaveAttribute("data-closed", "true");
  // Votes, taking one back and the end move nothing under it.
  expect((await mine.boundingBox())?.height).toBe(before?.height);
  await other.context().close();

  // The chat list says what it is.
  await page.goto("/chat");
  await expect(page.locator(`a[href="/chat/${conversationId}"]`).first()).toContainText(
    "お昼どうする？",
  );
});

test("a plan with the friend starts from the composer", async ({ page, request, me }) => {
  const { conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);
  await page.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "予定をつくる" }).click();
  await expect(page.getByRole("heading", { name: "あたらしい予定" })).toBeVisible();
  await expect(page.getByRole("main").getByText("aoi", { exact: true })).toBeVisible();
});

test("a POV is asked for from the composer and withdrawn again", async ({ page, request, me }) => {
  const { friend, conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);

  await page.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "POVをリクエスト" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "なにしてる？" }).click();
  await dialog.getByRole("button", { name: "リクエストする" }).click();

  const card = page.getByTestId("pov-request");
  await expect(card).toContainText("aoiにPOVをリクエスト中！");
  await expect(card).toContainText("なにしてる？");
  const asked = await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_POV_REQUEST",
  );
  expect(asked.povRequest?.state).toBe("POV_STATE_OPEN");

  await card.getByRole("button", { name: "リクエストを取り消す" }).click();
  await expect(card).toContainText("リクエストは取り消されたよ");
});

test("the first hello: a wave opens a conversation that is still empty", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);

  await expect(page.getByTestId("empty-conversation")).toContainText("aoiと話してみよう！");
  await page.getByRole("button", { name: "👋 手を振る" }).click();
  await expect(page.getByTestId("hello-message")).toContainText("手を振ったよ！");
  await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_HELLO",
  );

  // The friend waves back with an ordinary 👋.
  await sendText(request, friend, conversationId, "👋");
  await expect(bubble(page, "👋").last()).toBeVisible();
});

test("a place is picked on the map and shared", async ({ page, request, me }) => {
  const { friend, conversationId } = await withFriend(request, me);
  await sendText(request, friend, conversationId, "どこで会う？");
  await openConversation(page, conversationId);

  await page.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "位置情報" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByTestId("location-map")).toBeVisible();
  await dialog.getByLabel("場所のなまえ").fill("ハチ公前");
  await dialog.getByRole("button", { name: "この場所を送る" }).click();

  await expect(page.getByTestId("location-card")).toContainText("ハチ公前");
  const sent = await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_LOCATION",
  );
  // The browser of the tests is at Shibuya crossing.
  expect(
    (sent as { location?: { position?: { lat: number } } }).location?.position?.lat,
  ).toBeCloseTo(35.6595, 2);

  // Tapping the card shows the place on a map.
  await page.getByTestId("location-card").click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "ハチ公前" })).toBeVisible();
});

test("a place that is looked for is shared with its name and where it is", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  // Of its own, in Sapporo: what others left around the browser's position is not for this test to find.
  const name = `みつけ${Math.random().toString(36).slice(2, 8)}`;
  await rpc(
    request,
    "tokuly.geo.v1.PlaceService/CreatePlace",
    {
      name,
      emoji: "🐙",
      label: "PLACE_LABEL_CUSTOM",
      center: { lat: 43.0621, lng: 141.3544 },
      radiusMeters: 60,
      visibility: "VISIBILITY_PRIVATE",
    },
    me,
  );
  await sendText(request, friend, conversationId, "どこで会う？");
  await openConversation(page, conversationId);
  await page.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "位置情報" }).click();
  await page.getByRole("button", { name: "場所をさがす" }).click();
  const finder = page.getByTestId("place-finder");
  const atRest = finder.getByRole("region", { name: "じぶんの場所" });
  await expect(atRest).toContainText(name);
  await finder.getByRole("searchbox").fill(name);
  // What stood there before anything was typed gives way to what the search finds.
  await expect(atRest).toHaveCount(0);
  await finder.getByRole("button", { name }).first().click();
  await expect(finder).toHaveCount(0);
  await expect(page.getByLabel("場所のなまえ")).toHaveValue(name);
  await page.getByRole("button", { name: "この場所を送る" }).click();
  await expect(page.getByTestId("location-card")).toContainText(name);
  const sent = await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_LOCATION",
  );
  const { location } = sent as { location?: { position?: { lat: number }; address?: string } };
  expect(location?.position?.lat).toBeCloseTo(43.06, 0);
  expect(location?.address).toBeTruthy();
});

test("a map whose code cannot load says so in the dialog, and shows once the device is back online", async ({
  page,
  request,
  me,
  server,
}) => {
  const { conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);
  // The map's code fails to arrive, as when the connection drops right as the place is opened.
  const letThrough = await failToLoadPart(server, "chat", "location-map.tsx");

  await page.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "位置情報" }).click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByText("うまく読み込めなかった… つながったらもう一度ためしてね！"),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "うまくいかなかったよ" })).toHaveCount(0);

  await letThrough();
  await backOnline(page);
  await expect(dialog.getByTestId("location-map")).toBeVisible();
});

test("without a map the dialog says so, and the place is shared and seen all the same", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  const drawsAgain = await withoutWebGl(page);
  await openConversation(page, conversationId);
  await page.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "位置情報" }).click();
  const dialog = page.getByRole("dialog");
  const noMap = dialog.getByTestId("no-map");
  await expect(noMap).toContainText("このブラウザでは地図を表示できないよ");
  // All of it is in its place.
  expect(await noMap.evaluate((box) => box.scrollHeight - box.clientHeight)).toBe(0);
  await expect(dialog).toContainText("現在地を送るよ");
  await expect(dialog).not.toContainText("マップを動かして");
  // Where the device is, as it says.
  await dialog.getByLabel("場所のなまえ").fill("ハチ公前");
  await dialog.getByRole("button", { name: "この場所を送る" }).click();
  await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_LOCATION",
  );
  await page.getByTestId("location-card").click();
  await expect(noMap).toBeVisible();
  await expect(dialog.getByRole("link", { name: "マップで見る" })).toBeVisible();
  await expect(page.getByTestId("composer")).toBeAttached();

  // Another try draws it, once the browser can.
  await drawsAgain();
  await noMap.getByRole("button", { name: "もう一度ためす" }).click();
  await expect(dialog.locator("canvas.maplibregl-canvas")).toBeVisible();
  await expect(noMap).toHaveCount(0);
});

test.describe("with neither a map nor a position", () => {
  test.use({ permissions: [] });

  test("sending a place asks which one, and sends none that nobody saw", async ({
    page,
    request,
    me,
  }) => {
    const { conversationId } = await withFriend(request, me);
    await withoutWebGl(page);
    await openConversation(page, conversationId);
    await page.getByRole("button", { name: "追加する" }).click();
    await page.getByRole("menuitem", { name: "位置情報" }).click();
    await expect(page.getByTestId("no-map")).toBeVisible();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("場所をさがしてえらんでね");
    await expect(dialog).not.toContainText("マップを動かして");
    await page.getByRole("button", { name: "この場所を送る" }).click();
    await expect(page.getByTestId("place-finder")).toBeVisible();
    await expect(page.getByTestId("location-card")).toHaveCount(0);
  });
});

test("a message is forwarded to another conversation and to a friend without one", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  const { friend: ren, conversationId: renId } = await withFriend(request, me, "ren");
  const mio = await createAccount(request, "mio");
  await befriend(request, me, mio);
  await sendText(request, ren, renId, "やっほ");
  await sendText(request, friend, conversationId, "土曜14時、駅前集合！");
  await openConversation(page, conversationId);

  await openActions(page, "土曜14時、駅前集合！");
  await page.getByRole("menuitem", { name: "転送" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "ren" }).click();
  // A friend there is no conversation with yet can be picked too.
  await dialog.getByRole("button", { name: "mio" }).click();
  await dialog.getByRole("button", { name: /転送する/ }).click();
  await expect(page.getByText("2件のトークに転送したよ！")).toBeVisible();

  const forwarded = await expectMessage(
    request,
    ren,
    renId,
    (message) => message.text === "土曜14時、駅前集合！",
  );
  expect((forwarded as { forwarded?: boolean }).forwarded).toBe(true);
  const mioConversation = await directWith(request, mio, me);
  await expectMessage(
    request,
    mio,
    mioConversation,
    (message) => message.text === "土曜14時、駅前集合！",
  );
});

test("a group's members are mentioned, see who read, and are managed by its owner", async ({
  page,
  request,
  me,
}) => {
  const aoi = await createAccount(request, "aoi");
  const ren = await createAccount(request, "ren");
  const mio = await createAccount(request, "mio");
  for (const friend of [aoi, ren, mio]) await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "テスト勉強会", memberIds: [aoi.userId, ren.userId] },
    me,
  );
  await openConversation(page, conversation.id);

  // Typing "@" offers the members; the mention reaches the person.
  await composer(page).pressSequentially("@a");
  await page.getByRole("option", { name: /aoi/ }).click();
  await composer(page).pressSequentially("ノート見せて！");
  await page.getByRole("button", { name: "送信", exact: true }).click();
  const mention = await expectMessage(request, aoi, conversation.id, (message) =>
    Boolean(message.text?.includes("ノート見せて！")),
  );
  expect((mention as { mentions?: { handle: string }[] }).mentions?.[0]?.handle).toBe(aoi.handle);

  // Read marks count the members who have read it, and name them.
  await rpc(request, `${CONVERSATIONS}/MarkRead`, { conversationId: conversation.id }, aoi);
  const read = bubble(page, "ノート見せて！").getByTestId("read-mark");
  await expect(read).toHaveText("既読 1");
  await read.click();
  await expect(page.getByTestId("receipt-list")).toContainText("aoi");
  await page.getByRole("dialog").getByRole("button", { name: "閉じる", exact: true }).click();

  // The owner adds a friend, makes someone an admin and removes someone.
  await page.getByRole("button", { name: "テスト勉強会のトーク情報" }).click();
  await expect(page.getByTestId("member-row")).toHaveCount(3);
  await page.getByRole("button", { name: "追加", exact: true }).click();
  const adding = page.getByRole("dialog").filter({ hasText: "ともだちを招待する" });
  await adding.getByRole("button", { name: "mio" }).click();
  await adding.getByRole("button", { name: "1人を追加する" }).click();
  await expect(page.getByText("1人を追加したよ！")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("member-row")).toHaveCount(4);

  await page.getByRole("button", { name: "aoiのメニュー" }).click();
  await page.getByRole("menuitem", { name: "管理者にする" }).click();
  await expect(page.getByTestId("member-row").filter({ hasText: "aoi" })).toContainText("管理者");

  await page.getByRole("button", { name: "renのメニュー" }).click();
  await page.getByRole("menuitem", { name: "退出させる" }).click();
  await page
    .getByRole("dialog")
    .filter({ hasText: "renを退出させる？" })
    .getByRole("button", { name: "退出させる" })
    .click();
  await expect(page.getByTestId("member-row")).toHaveCount(3);
  const groups = await rpc<{ conversations?: { id: string }[] }>(
    request,
    `${CONVERSATIONS}/ListConversations`,
    {},
    ren,
  );
  expect(groups.conversations ?? []).toHaveLength(0);
});

test("the photos shared in a conversation are collected in its gallery", async ({
  page,
  request,
  me,
}) => {
  test.setTimeout(150_000);
  const { conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);
  await page
    .getByTestId("photo-input")
    .setInputFiles([picture("one.png", undefined, 900), picture("two.png", [60, 160, 90], 900)]);
  await keepAsIs(page, { several: true });
  await expect(page.getByTestId("attachment-chip")).toHaveCount(2);
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(
    page.getByTestId("message").filter({ has: page.getByRole("button", { name: "写真をひらく" }) }),
  ).not.toHaveAttribute("data-pending", /.+/, { timeout: 60_000 });

  // From its message: its place among the photos at the top is read over a white one.
  const viewer = page.getByRole("dialog", { name: "写真・動画ビューア" });
  await page.getByTestId("message").getByRole("button", { name: "写真をひらく" }).first().click();
  await expect(viewer.getByText("1 / 2")).toBeVisible();
  await expectViewerReadOverWhite(page, viewer);
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect(viewer).toHaveCount(0);

  await page.getByRole("button", { name: "トークのメニュー" }).click();
  await page.getByRole("menuitem", { name: "メディア" }).click();
  // The gallery is a sheet on phones and a column beside the conversation on wide screens.
  const gallery = page
    .getByTestId("side-panel")
    .or(page.getByRole("dialog"))
    .getByRole("button", { name: "写真をひらく" });
  await expect(gallery).toHaveCount(2);
  await gallery.first().click();
  await expect(viewer.getByText("1 / 2")).toBeVisible();
});

test("the photo and the film of one message are gone through together, and counted so", async ({
  page,
  request,
  me,
}) => {
  test.setTimeout(150_000);
  const { conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);
  await page.getByTestId("photo-input").setInputFiles([
    picture("one.png", undefined, 900),
    {
      name: "clip.mp4",
      mimeType: "video/mp4",
      buffer: readFileSync(new URL("./fixtures/remote-clip.mp4", import.meta.url)),
    },
  ]);
  await keepAsIs(page, { several: true });
  await expect(page.getByTestId("attachment-chip")).toHaveCount(2);
  await page.getByRole("button", { name: "送信", exact: true }).click();
  const photo = page.getByRole("button", { name: "写真をひらく" });
  await expect(page.getByTestId("message").filter({ has: photo })).not.toHaveAttribute(
    "data-pending",
    /.+/,
    { timeout: 60_000 },
  );

  const viewer = page.getByRole("dialog", { name: "写真・動画ビューア" });
  await photo.click();
  await expect(viewer.getByText("1 / 2")).toBeVisible();
  await hearsKeys(viewer);
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("2 / 2")).toBeVisible();
  await expect(viewer.locator("video")).toBeVisible();
});

test("the voice messages and files of a conversation play and download in its list, and are shown where they were sent", async ({
  page,
  request,
  me,
}) => {
  needs(page, "microphone", "recorder");
  test.setTimeout(150_000);
  const { friend, conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);
  // Slid away from the button at once, nothing goes on recording. (A real mouse is slower than that on
  // a busy machine.)
  const button = page.getByRole("button", { name: "ボイスメッセージを録音" });
  await button.evaluate((element) => {
    const at = (clientX: number) => ({ bubbles: true, button: 0, clientX, clientY: 300 });
    element.dispatchEvent(new PointerEvent("pointerdown", at(300)));
    window.dispatchEvent(new PointerEvent("pointerup", at(100)));
  });
  await page.waitForTimeout(1500);
  await expect(page.getByTestId("voice-recording")).toBeHidden();
  await button.click();
  await expect(page.getByTestId("voice-recording")).toBeVisible();
  await page.waitForTimeout(1600);
  await page.getByRole("button", { name: "ボイスメッセージを送信" }).click();
  await expect(page.getByTestId("voice-message")).toBeVisible();
  await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_MEDIA",
  );
  const file = await uploadPicture(
    request,
    friend,
    { name: "しおり.txt", mimeType: "text/plain", buffer: Buffer.from("しゅうごう 9じ\n") },
    "ASSET_PURPOSE_CHAT_FILE",
  );
  await rpc(
    request,
    `${MESSAGES}/SendMessage`,
    { conversationId, clientId: crypto.randomUUID(), attachmentAssetIds: [file] },
    friend,
  );
  // Both are above what the conversation shows when it opens: at its end, with nothing of it unread.
  await expect.poll(() => unreadOf(request, me)).toBe(0);
  for (let line = 1; line <= 30; line++)
    await sendText(request, me, conversationId, `つぶやき ${line}`);
  await openConversation(page, conversationId);
  await expect(bubble(page, "つぶやき 30")).toBeInViewport();

  for (const [tab, sent] of [
    ["ボイス", page.getByTestId("message").filter({ has: page.getByTestId("voice-message") })],
    ["ファイル", bubble(page, "しおり.txt")],
  ] as const) {
    await page.getByRole("button", { name: "トークのメニュー" }).click();
    await page.getByRole("menuitem", { name: "メディア" }).click();
    await page.getByRole("tab", { name: tab }).click();
    const item = page.getByTestId("shared-item");
    await expect(item).toHaveCount(1);
    if (tab === "ボイス") {
      await item.getByRole("button", { name: "再生" }).click();
      await expect(item.getByRole("button", { name: "一時停止" })).toBeVisible();
    } else await expect(item.getByRole("link")).toHaveAttribute("download", "しおり.txt");
    await item.getByRole("button", { name: "トークで見る" }).click();
    await expect(sent).toBeInViewport();
    await openConversation(page, conversationId);
  }
});

test("the AI assistant rewrites a draft, suggests replies and translates, once the person agreed", async ({
  page,
  server,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await sendText(request, friend, conversationId, "See you at the station at five!");

  const answer = (bytes: Uint8Array) => ({
    status: 200,
    contentType: "application/proto",
    body: Buffer.from(bytes),
  });
  const offered = (assistEnabled: boolean) =>
    answer(
      toBinary(
        chat.GetCapabilitiesResponseSchema,
        create(chat.GetCapabilitiesResponseSchema, {
          capabilities: {
            maxTextLength: 4000,
            maxAttachments: 10,
            editWindowSeconds: 900,
            assistEnabled,
          },
        }),
      ),
    );

  // Without the assistant (on this server, or for this person), its controls are absent.
  await server.route("**/api/tokuly.chat.v1.ConversationService/GetCapabilities", (route) =>
    route.fulfill(offered(false)),
  );
  await openConversation(page, conversationId);
  await page.getByRole("button", { name: "追加する" }).click();
  await expect(page.getByRole("menuitem", { name: "位置情報" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "返信のヒントをもらう" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await server.unroute("**/api/tokuly.chat.v1.ConversationService/GetCapabilities");

  // With a server that offers it (its answers stand in for the real ones here).
  await server.route("**/api/tokuly.chat.v1.AssistService/GetAssistSettings", (route) =>
    route.fulfill(
      answer(
        toBinary(
          chat.GetAssistSettingsResponseSchema,
          create(chat.GetAssistSettingsResponseSchema, {
            settings: {
              recipient: { provider: chat.AiProvider.ANTHROPIC, name: "Anthropic" },
              allowMessageUse: true,
            },
          }),
        ),
      ),
    ),
  );
  await server.route("**/api/tokuly.chat.v1.ConversationService/GetCapabilities", (route) =>
    route.fulfill(offered(true)),
  );
  await server.route("**/api/tokuly.chat.v1.AssistService/SuggestReplies", (route) =>
    route.fulfill(
      answer(
        toBinary(
          chat.SuggestRepliesResponseSchema,
          create(chat.SuggestRepliesResponseSchema, { replies: ["OK, see you!", "Running late…"] }),
        ),
      ),
    ),
  );
  await server.route("**/api/tokuly.chat.v1.AssistService/RewriteDraft", (route) =>
    route.fulfill(
      answer(
        toBinary(
          chat.RewriteDraftResponseSchema,
          create(chat.RewriteDraftResponseSchema, { text: "ほな5時に駅でな！" }),
        ),
      ),
    ),
  );
  await server.route("**/api/tokuly.chat.v1.AssistService/TranslateMessage", (route) =>
    route.fulfill(
      answer(
        toBinary(
          chat.TranslateMessageResponseSchema,
          create(chat.TranslateMessageResponseSchema, {
            text: "5時に駅で会おうね！",
            sourceLanguage: "en",
            targetLanguage: "ja",
          }),
        ),
      ),
    ),
  );
  await page.reload();
  await expect(page.locator('[data-testid="message-list"][data-ready]')).toBeVisible();

  // Nothing is sent before the person has been told what is sent, and agreed.
  await page.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "返信のヒントをもらう" }).click();
  const consent = page.getByRole("dialog").filter({ hasText: "AIアシストを使う前に" });
  await expect(consent).toContainText("Anthropic");
  await expect(page.getByTestId("suggested-replies")).toHaveCount(0);
  await consent.getByRole("button", { name: "わかった、使う" }).click();

  // A suggested reply becomes the draft.
  await page.getByTestId("suggested-replies").getByRole("button", { name: "OK, see you!" }).click();
  await expect(composer(page)).toHaveValue("OK, see you!");

  // The draft is rewritten in a tone, and the original comes back with "undo".
  await composer(page).fill("5時に駅で");
  await page.getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "AIで書きかえる" }).click();
  await page.getByRole("menuitem", { name: "関西弁で" }).click();
  await expect(composer(page)).toHaveValue("ほな5時に駅でな！");
  await pressInToast(page.getByRole("button", { name: "元に戻す" }));
  await expect(composer(page)).toHaveValue("5時に駅で");

  // A message is translated under its bubble.
  await openActions(page, "See you at the station at five!");
  await page.getByRole("menuitem", { name: "翻訳する" }).click();
  await expect(page.getByTestId("translation")).toContainText("5時に駅で会おうね！");
  await expect(page.getByTestId("translation")).toContainText("英語から翻訳");
});

// ───────────────────────────── Calls and the microphone ─────────────────────────────

// Starting a call opens its screen and asks for the microphone in the same moment: whichever code
// arrives last, the question is the one thing in reach until it is answered, and then the call is.
for (const late of ["call-screen", "permission-dialog"]) {
  test(`the microphone question over a starting call is in reach, the call behind it is not (${late} late)`, async ({
    page,
    server,
    request,
    me,
  }) => {
    const { conversationId } = await withFriend(request, me);
    await permissionSays(page, "microphone", "denied");
    await server.route(new RegExp(`/${late}[^/]*$`), async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.continue();
    });
    await openConversation(page, conversationId);
    await page.getByRole("button", { name: "音声通話" }).click();
    const screen = page.getByTestId("call-screen");
    const hangUp = page.getByRole("button", { name: "通話を終了" });
    const question = page.getByRole("dialog", { name: "マイクがオフになってるよ" });
    await expect(screen).toBeVisible();
    await expect(question).toBeVisible();
    await expect(question).toHaveCount(1);

    // The focus is in it and stays there; the call is out of reach by role, by Tab and by touch.
    const holdsFocus = (layer: Locator) =>
      expect
        .poll(() => layer.evaluate((element) => element.contains(document.activeElement)))
        .toBe(true);
    await holdsFocus(question);
    for (let press = 0; press < 6; press++) {
      await page.keyboard.press(tabKey(page));
      await holdsFocus(question);
    }
    await expect(hangUp).toHaveCount(0);
    const inFront = await screen.locator("button").evaluateAll(
      (buttons) =>
        buttons.filter((button) => {
          const { x, y, width, height } = button.getBoundingClientRect();
          return button.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        }).length,
    );
    expect(inFront).toBe(0);

    await question.getByRole("button", { name: "あとで" }).click();
    await expect(question).toHaveCount(0);
    await expect(page.getByRole("dialog", { name: "との通話" })).toBeVisible();
    await holdsFocus(screen);
    await hangUp.click();
    await expect(screen).toHaveCount(0);
  });
}

test("the call buttons keep their place, and say why, while nobody knows whether there are calls", async ({
  page,
  server,
  request,
  me,
}) => {
  const friend = await createAccount(request, "umi");
  await befriend(request, me, friend);
  const direct = await directWith(request, me, friend);
  const { conversation: group } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "うみべ", memberIds: [friend.userId] },
    me,
  );
  const capabilities = `**/${CONVERSATIONS}/GetCapabilities`;
  await server.route(capabilities, (route) => route.abort());
  await signInAs(page, me);
  const places: unknown[] = [];
  // The video call is the first entry of the talk's menu from the start: it dims, it does not come later.
  const videoFirst = async (reason: RegExp | null) => {
    await page.getByRole("button", { name: "トークのメニュー" }).click();
    const first = page.getByRole("menuitem").first();
    await expect(first).toContainText("ビデオ通話");
    if (reason) await expect(first).toHaveAttribute("aria-description", reason);
    else await expect(first).not.toHaveAttribute("aria-description");
    await page.keyboard.press("Escape");
  };
  for (const [id, call] of [
    [direct, page.getByTestId("action-call")],
    [group.id, page.getByRole("button", { name: "音声通話", exact: true })],
  ] as const) {
    await page.goto(`/chat/${id}`);
    await expect(call).toHaveAttribute("aria-disabled", "true");
    // It keeps its room unseen until the friends are read, and a forced press would not wait for that.
    await expect(call).toBeVisible();
    await call.click({ force: true });
    await expect(page.getByText("通話できるかまだ確認できてないよ").first()).toBeVisible();
    places.push(await call.boundingBox());
    await videoFirst(/^通話できるかまだ確認できてないよ/);
  }
  await server.unroute(capabilities);
  for (const [id, call] of [
    [direct, page.getByTestId("action-call")],
    [group.id, page.getByRole("button", { name: "音声通話", exact: true })],
  ] as const) {
    await page.goto(`/chat/${id}`);
    await expect(call).toBeVisible();
    await expect(call).not.toHaveAttribute("aria-disabled");
    expect(await call.boundingBox()).toEqual(places.shift());
    await videoFirst(null);
  }
});

test("a talk's menu has a friend's entries from the start, dimmed until the friends are read", async ({
  page,
  server,
  request,
  me,
}) => {
  const { conversationId } = await withFriend(request, me);
  const friends = "**/tokuly.social.v1.FriendService/ListFriends";
  await server.route(friends, (route) => route.abort());
  await signInAs(page, me);
  await page.goto(`/chat/${conversationId}`);
  const entries = async () => {
    await page.getByRole("button", { name: "トークのメニュー" }).click();
    await expect(page.getByRole("menuitem").first()).toBeVisible();
    return page
      .getByRole("menuitem")
      .or(page.getByRole("menuitemcheckbox"))
      .evaluateAll((all) =>
        all.map((entry) => ({
          name: entry.textContent,
          why: entry.getAttribute("aria-description") ?? "",
        })),
      );
  };
  const before = await entries();
  const waiting = before.filter(({ why }) =>
    why.startsWith("ともだちかどうかまだ確認できてないよ"),
  );
  expect(waiting.length).toBeGreaterThan(3);
  await page.keyboard.press("Escape");

  await server.unroute(friends);
  await page.goto(`/chat/${conversationId}`);
  await expect(page.getByTestId("action-wayThere")).toBeVisible();
  const after = await entries();
  expect(after.map(({ name }) => name)).toEqual(before.map(({ name }) => name));
  expect(after.filter(({ why }) => why.startsWith("ともだちかどうか"))).toEqual([]);
});

test("calling again keeps its place, and says why, while nobody knows whether there are calls", async ({
  page,
  server,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  const { call } = await rpc<{ call: { id: string } }>(
    request,
    `${CALLS}/StartCall`,
    { conversationId },
    me,
  );
  await rpc(request, `${CALLS}/LeaveCall`, { callId: call.id }, me);
  const capabilities = `**/${CONVERSATIONS}/GetCapabilities`;
  await server.route(capabilities, (route) => route.abort());
  await signInAs(page, me);

  // The list has the server's answer with each call.
  await page.goto("/chat/calls");
  const again = page.getByTestId("call-row").getByRole("button");
  await expect(again).toBeVisible();
  await expect(again).not.toHaveAttribute("aria-disabled");

  const card = page.getByTestId("call-message").getByRole("button", { name: "もう一度かける" });
  await page.goto(`/chat/${conversationId}`);
  await expect(card).toHaveAttribute("aria-disabled", "true");
  await card.click({ force: true });
  await expect(page.getByText("通話できるかまだ確認できてないよ").first()).toBeVisible();
  // Across the line only: the message itself still rises into the list.
  const across = async () => {
    const { x, width } = (await card.boundingBox())!;
    return { x, width };
  };
  const place = await across();
  // What else hangs on the same answer is there too, and says why.
  await page.getByRole("button", { name: "トークのメニュー" }).click();
  const secret = page.getByRole("menuitem", { name: "シークレットトークをはじめる" });
  // On a phone the menu slides up and then goes to its first entry; a forced press waits for neither.
  await expect(async () => {
    await secret.scrollIntoViewIfNeeded();
    await secret.click({ force: true, timeout: 1_000 });
    await expect(page.getByText("使えるかまだ確認できてないよ").first()).toBeVisible({
      timeout: 1_000,
    });
  }).toPass();

  await server.unroute(capabilities);
  await page.goto(`/chat/${conversationId}`);
  await expect(card).toBeVisible();
  await expect(card).not.toHaveAttribute("aria-disabled");
  expect(await across()).toEqual(place);

  // A call that runs says by itself that there are calls: joining it waits for nothing.
  await server.route(capabilities, (route) => route.abort());
  await rpc(request, `${CALLS}/StartCall`, { conversationId }, friend);
  await page.goto("/chat/calls");
  await expect(
    page.getByTestId("call-row").getByRole("button", { name: "参加する" }),
  ).toBeVisible();
});

test("a call rings on the other person's screen wherever they are, and declining ends it", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "microphone");
  const { friend, conversationId } = await withFriend(request, me);
  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto("/friends");
  await expect(theirs.getByRole("heading", { name: "ともだち" })).toBeVisible();
  await openConversation(page, conversationId);

  await page.getByRole("button", { name: "音声通話" }).click();
  await expect(page.getByTestId("call-screen")).toBeVisible();
  await expect(page.getByTestId("call-status")).toHaveText("呼び出し中…");

  const ringing = theirs.getByTestId("incoming-call");
  await expect(ringing).toContainText("me");
  await expect(ringing).toContainText("音声通話がきてるよ！");
  await ringing.getByRole("button", { name: "拒否する" }).click();
  await expect(ringing).toHaveCount(0);

  // The caller's screen closes, and the conversation remembers the call.
  await expect(page.getByTestId("call-screen")).toHaveCount(0);
  await expect(page.getByTestId("call-message")).toBeVisible();
  const call = await expectMessage(
    request,
    me,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_CALL" && message.call?.state === "CALL_STATE_ENDED",
  );
  expect(call.call?.endReason).toBe("CALL_END_REASON_DECLINED");
  await theirs.context().close();
});

/** The ID of the call that runs in a conversation. */
async function runningIn(request: APIRequestContext, as: Account, conversationId: string) {
  const { conversation } = await rpc<{ conversation: { activeCallId?: string } }>(
    request,
    `${CONVERSATIONS}/GetConversation`,
    { conversationId },
    as,
  );
  return conversation.activeCallId ?? "";
}

test("an answered call connects both sides and ends for both when one hangs up", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "camera", "microphone");
  const { friend, conversationId } = await withFriend(request, me);
  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto("/chat");
  await openConversation(page, conversationId);

  await page.getByRole("button", { name: "トークのメニュー" }).click();
  await page.getByRole("menuitem", { name: "ビデオ通話" }).click();
  await theirs.getByTestId("incoming-call").getByRole("button", { name: "応答する" }).click();

  // Both are in the call: the timer runs and each has a tile for the other.
  await expect(page.getByTestId("call-status")).toHaveText(/^\d+:\d\d$/, { timeout: 40_000 });
  await expect(theirs.getByTestId("call-status")).toHaveText(/^\d+:\d\d$/, { timeout: 40_000 });
  await expect(page.getByTestId("call-tile")).toHaveCount(2);
  await expect(theirs.getByTestId("call-tile")).toHaveCount(2);

  // Another speaker, from inside the call: its dialog is over the call, and the choice stays.
  const devices = page.getByRole("button", { name: "マイクとスピーカー" });
  await devices.click();
  await chooseSpeaker(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "マイクとスピーカー" })).toHaveCount(0);
  await expect(page.getByTestId("call-screen")).toBeVisible();

  // Muting is a tap, and the call can be put aside while using the app.
  await page.getByRole("button", { name: "マイクをオフ" }).click();
  await expect(page.getByRole("button", { name: "マイクをオン" })).toBeVisible();
  await page.getByRole("button", { name: "小さくする" }).click();

  // Small, it is the one player of every voice room: the microphone is on it too, and the call's
  // screen shows what was chosen there.
  const small = page.getByTestId("small-player");
  await expect(small).toHaveCount(1);
  await expect(small).toHaveAttribute("data-kind", "call");
  await small.getByRole("button", { name: "マイクをオン" }).click();
  await expect(small.getByRole("button", { name: "マイクをオフ" })).toBeVisible();
  await small.getByRole("button", { name: "マイクをオフ" }).click();
  await expect(small.getByRole("button", { name: "マイクをオン" })).toBeVisible();
  await small.getByRole("button", { name: "通話画面にもどる" }).click();
  await expect(small).toHaveCount(0);
  await expect(page.getByTestId("voice-mic")).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("button", { name: "通話を終了" }).click();
  await expect(page.getByTestId("call-screen")).toHaveCount(0);
  await expect(theirs.getByTestId("call-screen")).toHaveCount(0);
  const call = await expectMessage(
    request,
    me,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_CALL" && message.call?.state === "CALL_STATE_ENDED",
  );
  expect(call.call?.endReason).toBe("CALL_END_REASON_COMPLETED");

  // It is in the call history of both.
  await page.goto("/chat/calls");
  await expect(page.getByTestId("call-row").filter({ hasText: "aoi" })).toBeVisible();
  const history = await rpc<{ calls?: { id: string }[] }>(
    request,
    `${CALLS}/ListCalls`,
    {},
    friend,
  );
  expect(history.calls).toHaveLength(1);
  await theirs.context().close();
});

test("from one call to another: one step says so, and the first ends", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "camera", "microphone");
  const { friend, conversationId } = await withFriend(request, me);
  const ren = await createAccount(request, "ren");
  await befriend(request, me, ren);
  const { conversation: group } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "うみべ", memberIds: [friend.userId, ren.userId] },
    me,
  );
  const theirs = await browserOf(browser, testInfo, friend);
  await theirs.goto("/chat");
  await openConversation(page, conversationId);
  await page.getByRole("button", { name: "音声通話" }).click();
  await theirs.getByTestId("incoming-call").getByRole("button", { name: "応答する" }).click();
  await expect(page.getByTestId("call-status")).toHaveText(/^\d+:\d\d$/, { timeout: 40_000 });

  // Somebody else calls the group meanwhile, with video. The call's screen steps aside for the question.
  await rpc(request, `${CALLS}/StartCall`, { conversationId: group.id, video: true }, ren);
  const ringing = page.getByTestId("incoming-call");
  await ringing.getByRole("button", { name: "応答する" }).click();
  const ask = page.getByRole("dialog", { name: "いまの通話からぬける？" });
  await ask.getByRole("button", { name: "キャンセル" }).click();
  await expect(page.getByTestId("call-screen")).toBeVisible();
  await expect(ringing).toBeVisible();

  await ringing.getByRole("button", { name: "応答する" }).click();
  await ask.getByRole("button", { name: "ぬけて通話する" }).click();
  await expect(page.getByTestId("call-screen")).toContainText("うみべ");
  await expect(ringing).toHaveCount(0);
  await expect(theirs.getByTestId("call-screen")).toHaveCount(0);
  await page.getByRole("button", { name: "通話を終了" }).click();
  await expect(page.getByTestId("call-screen")).toHaveCount(0);

  // A group's own video call begins where one person's does: first in the menu.
  await rpc(
    request,
    `${CALLS}/LeaveCall`,
    { callId: await runningIn(request, ren, group.id) },
    ren,
  );
  await openConversation(page, group.id);
  await expect(page.getByRole("button", { name: "音声通話" })).toBeVisible();
  await page.getByRole("button", { name: "トークのメニュー" }).click();
  const first = page.getByRole("menuitem").first();
  await expect(first).toHaveText("ビデオ通話");
  await first.click();
  await expect(page.getByRole("button", { name: "カメラをオフ" })).toBeVisible({ timeout: 40_000 });
  await page.getByRole("button", { name: "通話を終了" }).click();
  await theirs.context().close();
});

test("a voice message is recorded and sent", async ({ page, request, me }) => {
  needs(page, "microphone", "recorder");
  test.setTimeout(150_000);
  const { friend, conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);

  await page.getByRole("button", { name: "ボイスメッセージを録音" }).click();
  await expect(page.getByTestId("voice-recording")).toBeVisible();
  await page.waitForTimeout(1600);
  await page.getByRole("button", { name: "ボイスメッセージを送信" }).click();

  await expect(page.getByTestId("voice-message")).toBeVisible();
  const sent = await expectMessage(
    request,
    friend,
    conversationId,
    (message) => message.kind === "MESSAGE_KIND_MEDIA",
  );
  expect(sent.attachments?.[0]?.kind).toBe("ASSET_KIND_AUDIO");
});

test("a call in a group can be joined while it is running", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "microphone");
  const aoi = await createAccount(request, "aoi");
  const ren = await createAccount(request, "ren");
  await befriend(request, me, aoi);
  await befriend(request, me, ren);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "通話テスト", memberIds: [aoi.userId, ren.userId] },
    me,
  );
  const theirs = await browserOf(browser, testInfo, aoi);
  await openConversation(theirs, conversation.id);
  await openConversation(page, conversation.id);

  await page.getByRole("button", { name: "音声通話" }).click();
  await expect(page.getByTestId("call-screen")).toBeVisible();

  // It rings for the members; the conversation also shows the call with a way in.
  await expect(theirs.getByTestId("incoming-call")).toContainText(
    "「通話テスト」で音声通話がはじまったよ！",
  );
  await theirs.getByTestId("call-banner").getByRole("button", { name: "参加する" }).click();
  await expect(theirs.getByTestId("incoming-call")).toHaveCount(0);
  await expect(page.getByTestId("call-status")).toHaveText(/^\d+:\d\d$/, { timeout: 40_000 });
  await expect(theirs.getByTestId("call-status")).toHaveText(/^\d+:\d\d$/, { timeout: 40_000 });

  // The one who started it leaves: the call goes on for the others until they leave too.
  await page.getByRole("button", { name: "通話を終了" }).click();
  await expect(page.getByTestId("call-screen")).toHaveCount(0);
  await expect(theirs.getByTestId("call-screen")).toBeVisible();
  await expect(page.getByTestId("call-banner")).toBeVisible();
  await theirs.getByRole("button", { name: "通話を終了" }).click();
  await expect(page.getByTestId("call-banner")).toHaveCount(0);
  await expectMessage(
    request,
    me,
    conversation.id,
    (message) => message.kind === "MESSAGE_KIND_CALL" && message.call?.state === "CALL_STATE_ENDED",
  );
  await theirs.context().close();
});

/**
 * Gives the browser a second camera next to Chrome's fake one, and notes every camera asked for:
 * the fake device answers any request, so the requests are what tells the cameras apart.
 */
async function withTwoCameras(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const devices = navigator.mediaDevices;
    const enumerate = devices.enumerateDevices.bind(devices);
    const getUserMedia = devices.getUserMedia.bind(devices);
    const requests: { facingMode?: unknown; deviceId?: unknown }[] = [];
    Object.assign(window, { __cameraRequests: requests });
    MediaDevices.prototype.enumerateDevices = async () => {
      const found = await enumerate();
      const cameras = found.filter((device) => device.kind === "videoinput");
      return [
        ...found.map((device) =>
          device.kind === "videoinput"
            ? ({ ...device.toJSON(), label: "まえのカメラ" } as MediaDeviceInfo)
            : device,
        ),
        ...(cameras.length > 0
          ? [
              {
                ...cameras[0]!.toJSON(),
                deviceId: "second-camera",
                label: "うしろのカメラ",
              } as MediaDeviceInfo,
            ]
          : []),
      ];
    };
    MediaDevices.prototype.getUserMedia = (constraints) => {
      const video = constraints?.video;
      if (video && typeof video === "object") {
        const { facingMode, deviceId, ...rest } = video;
        requests.push({ facingMode, deviceId });
        return getUserMedia({
          ...constraints,
          video: Object.keys(rest).length ? rest : true,
        }).then((stream) => {
          // The camera says it faces where it was asked to. One made up by an engine says what that engine
          // likes: nothing in Chrome, always away from the person in Firefox.
          for (const track of stream.getVideoTracks()) {
            // Asked for again, as after the camera was off, it is the one asked for here.
            track.getConstraints = () => ({ ...video });
            const settings = track.getSettings.bind(track);
            track.getSettings = () => {
              const { facingMode: _, ...said } = settings();
              return typeof facingMode === "string" ? { ...said, facingMode } : said;
            };
          }
          return stream;
        });
      }
      return getUserMedia(constraints);
    };
  });
}

const cameraRequests = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { __cameraRequests: { facingMode?: unknown; deviceId?: unknown }[] })
        .__cameraRequests,
  );

test("the question before a call's camera says what works without it", async ({
  page,
  request,
  me,
}) => {
  needs(page, "microphone");
  await permissionSays(page, "camera", "prompt");
  const { conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);
  await page.getByRole("button", { name: "トークのメニュー" }).click();
  await page.getByRole("menuitem", { name: "ビデオ通話" }).click();
  const question = page.getByRole("dialog").filter({ hasText: "カメラをつかってもいい？" });
  await expect(question).toContainText("カメラなしでも、声で話せるよ。", { timeout: 40_000 });
  await expect(question).not.toContainText("ライブラリ");
  await question.getByRole("button", { name: "あとで" }).click();
  await expect(page.getByTestId("call-screen")).toBeVisible();
});

test("a video call starts on the front camera, mirrored, and the camera can be switched", async ({
  page,
  request,
  me,
}, testInfo) => {
  needs(page, "camera", "microphone");
  await withTwoCameras(page);
  const { conversationId } = await withFriend(request, me);
  await openConversation(page, conversationId);

  await page.getByRole("button", { name: "トークのメニュー" }).click();
  await page.getByRole("menuitem", { name: "ビデオ通話" }).click();
  await expect(page.getByTestId("call-screen")).toBeVisible();
  // My own picture, from the camera facing me: drawn as in a mirror.
  const myPicture = page.getByTestId("call-tile").filter({ hasText: "あなた" }).locator("video");
  await expect(myPicture).toBeVisible({ timeout: 40_000 });
  await expect(myPicture).toHaveAttribute("data-mirrored", "true");
  expect((await cameraRequests(page))[0]?.facingMode).toBe("user");

  const switchCamera = page.getByRole("button", { name: "カメラ切り替え" });
  // With the camera off it is dimmed and keeps its place, and so does every button beside it.
  const places = () =>
    page
      .getByTestId("voice-bar")
      .getByRole("button")
      .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().x));
  await expect(switchCamera).toBeEnabled();
  const before = await places();
  await page.getByRole("button", { name: "カメラをオフ" }).click();
  await expect(switchCamera).toBeDisabled();
  expect(await places()).toEqual(before);
  await page.getByRole("button", { name: "カメラをオン" }).click();
  await expect(switchCamera).toBeEnabled();
  // The same camera again, not any the device has.
  await expect.poll(async () => (await cameraRequests(page)).length).toBe(2);
  expect((await cameraRequests(page)).at(-1)?.facingMode).toBe("user");
  expect(await places()).toEqual(before);
  await expect(myPicture).toBeVisible();
  // The narrowest phones in use have every button whole.
  const size = page.viewportSize();
  await page.setViewportSize({ width: 360, height: 740 });
  await expect(page.getByRole("button", { name: "通話を終了" })).toBeInViewport({ ratio: 1 });
  if (size) await page.setViewportSize(size);

  if (testInfo.project.name === "phone") {
    // A phone turns the camera around: the back camera is not mirrored, and the next tap turns it back.
    await switchCamera.click();
    await expect(myPicture).not.toHaveAttribute("data-mirrored");
    expect((await cameraRequests(page)).at(-1)?.facingMode).toBe("environment");
    await switchCamera.click();
    await expect(myPicture).toHaveAttribute("data-mirrored", "true");
    expect((await cameraRequests(page)).at(-1)?.facingMode).toBe("user");
  } else {
    // A computer lists its cameras by name.
    await switchCamera.click();
    await page.getByRole("menuitem", { name: "うしろのカメラ" }).click();
    await expect
      .poll(async () => JSON.stringify((await cameraRequests(page)).at(-1)?.deviceId))
      .toContain("second-camera");
  }

  await page.getByRole("button", { name: "通話を終了" }).click();
  await expect(page.getByTestId("call-screen")).toHaveCount(0);
});

test("the message button on a friend's profile leads to their chat", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await page.goto(`/u/${friend.handle}`);
  await page.getByRole("button", { name: "メッセージ" }).click();
  await expect(page).toHaveURL(new RegExp(`/chat/${conversationId}$`));
  await expect(page.getByTestId("conversation-title")).toHaveText("aoi");
});

test("the microphone is let go when recording is abandoned before it began", async ({
  page,
  request,
  me,
}) => {
  needs(page, "microphone");
  const { conversationId } = await withFriend(request, me);
  // The browser takes a while to hand the microphone over (a permission prompt, a slow device).
  await page.addInitScript(() => {
    const devices = navigator.mediaDevices;
    const original = devices.getUserMedia.bind(devices);
    const handed: MediaStream[] = [];
    Object.assign(window, { __microphones: handed });
    MediaDevices.prototype.getUserMedia = async (constraints) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const stream = await original(constraints);
      handed.push(stream);
      return stream;
    };
  });
  const live = () =>
    page.evaluate(() =>
      (window as unknown as { __microphones: MediaStream[] }).__microphones.map((stream) =>
        stream.getTracks().some((track) => track.readyState === "live"),
      ),
    );
  await openConversation(page, conversationId);

  // Held to talk, and let go before the microphone arrived: nothing is recorded, nothing stays on.
  const button = page.getByRole("button", { name: "ボイスメッセージを録音" });
  const box = await button.boundingBox();
  await page.mouse.move((box?.x ?? 0) + 10, (box?.y ?? 0) + 10);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.up();
  await expect.poll(live).toEqual([false]);
  await expect(page.getByTestId("voice-recording")).toHaveCount(0);

  // Tapped, and the screen left before the microphone arrived.
  await button.click();
  if ((page.viewportSize()?.width ?? 0) < 768)
    await page.getByRole("link", { name: "もどる" }).click();
  else
    await page
      .locator(
        'nav[aria-label="main"] a[href="/friends"], nav[aria-label="main"] a[href="/notifications"]',
      )
      .first()
      .click();
  await expect(page.getByTestId("composer")).toHaveCount(0);
  await expect.poll(live).toEqual([false, false]);
});

for (const blocked of [false, true])
  test(`what one account typed or failed to send is gone for the next one on the same browser${blocked ? ", also when the chat's cleanup cannot load" : ""}`, async ({
    page,
    request,
    me,
    server,
  }) => {
    // The chat's cleanup fails to arrive, as when the connection drops right at the sign-out.
    const letThrough = blocked ? await failToLoad(server, "sign-out.ts", "chat") : undefined;
    const ren = await createAccount(request, "ren");
    await befriend(request, me, ren);
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      `${CONVERSATIONS}/CreateGroup`,
      { name: "共有グループ", memberIds: [ren.userId] },
      me,
    );
    await openConversation(page, conversation.id);

    // A draft, and a message the server never got.
    await server.route("**/api/tokuly.chat.v1.MessageService/SendMessage", (route) =>
      route.abort("connectionfailed"),
    );
    await send(page, "これは届かない");
    await expect(bubble(page, "これは届かない").getByTestId("message-waiting")).toBeVisible();
    await composer(page).fill("ひみつの下書き");
    await page.waitForTimeout(700);

    await page.goto("/settings");
    // What this page holds in memory: it goes with the page when the cleanup of it cannot load.
    await page.evaluate(() => Object.assign(window, { heldInMemory: true }));
    // The page that starts anew asks whether somebody is signed in; its "nobody" puts the session
    // cookie away, so the next person signs in after it. This page asks the same as it loads, and
    // may still be waiting for its answer: that one says who is signed in.
    const nobody = blocked
      ? page.waitForResponse(
          (response) =>
            response.url().endsWith(".AuthService/RefreshToken") && response.status() === 401,
        )
      : undefined;
    await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
    await answerSignOut(page);
    await expect(page).toHaveURL(/\/$/);
    expect(
      await page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes("draft"))),
    ).toEqual([]);
    if (letThrough) {
      await letThrough();
      await expect.poll(() => page.evaluate(() => "heldInMemory" in window)).toBe(false);
      await nobody;
    }

    // It gets through again only now: a message that waits is sent by itself as soon as it can be, and one
    // that had been kept over the sign-out would go out as the next person's.
    await server.unroute("**/api/tokuly.chat.v1.MessageService/SendMessage");

    // The other member of the group signs in on this browser.
    await signInAs(page, ren);
    await openConversation(page, conversation.id);
    await expect(composer(page)).toHaveValue("");
    await expect(page.getByTestId("message").filter({ hasText: "これは届かない" })).toHaveCount(0);
    await expect(page.getByText("ひみつの下書き")).toHaveCount(0);
  });

test("a conversation marked as unread shows a dot and counts once, until it is opened", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  await sendText(request, friend, conversationId, "あとで返すね");
  await rpc(request, `${CONVERSATIONS}/MarkRead`, { conversationId }, me);
  await page.goto("/chat");
  const row = page.getByTestId("conversation-row").filter({ hasText: "aoi" });
  const dot = row.getByRole("img", { name: "未読" });
  await expect(row).toContainText("あとで返すね");
  await expect(chatBadge(page).getByText(/\d/)).toHaveCount(0);
  const before = await row.boundingBox();

  await row.click({ button: "right" });
  await page.getByRole("menuitem", { name: "未読にする" }).click();
  await expect(dot).toBeVisible();
  await expect(chatBadge(page)).toContainText("1");
  // The row keeps its place and its height.
  expect(await row.boundingBox()).toEqual(before);
  // It is kept by the server.
  await page.reload();
  await expect(dot).toBeVisible();

  await row.click();
  await expect(bubble(page, "あとで返すね")).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId("conversation-list")).toBeVisible();
  await expect(dot).toHaveCount(0);
  await expect(chatBadge(page).getByText(/\d/)).toHaveCount(0);
});

test("only what was on screen counts as read", async ({ page, request, me }) => {
  const { friend, conversationId } = await withFriend(request, me);
  for (let index = 1; index <= 40; index++)
    await sendText(request, friend, conversationId, `おしらせ ${index}`);
  const unread = () => unreadOf(request, me);
  expect(await unread()).toBe(40);

  await openConversation(page, conversationId);
  // The conversation opens at the first unread message: the ones in view are read, the rest are not.
  await expect(bubble(page, "おしらせ 1").first()).toBeVisible();
  await expect.poll(unread).toBeLessThan(40);
  await page.waitForTimeout(1500);
  const left = await unread();
  expect(left).toBeGreaterThan(10);
  // The friend sees how far it was read: the first message, not the last.
  const cursors = await rpc<{ readCursors?: { userId: string; readSeq?: string }[] }>(
    request,
    `${CONVERSATIONS}/GetConversation`,
    { conversationId },
    friend,
  );
  const mine = Number(
    cursors.readCursors?.find((cursor) => cursor.userId === me.userId)?.readSeq ?? 0,
  );
  expect(mine).toBeGreaterThan(0);
  expect(mine).toBeLessThan(40);

  // Going to the newest message reads the rest.
  await page.getByTestId("jump-to-latest").click();
  await expect(bubble(page, "おしらせ 40")).toBeVisible();
  await expect.poll(unread).toBe(0);
  // Back on the list (a phone conversation has no tab bar), the navigation shows no count any more.
  await page.goto("/chat");
  await expect(chatBadge(page)).toBeVisible();
  await expect(chatBadge(page)).not.toContainText(/\d/);
});

test("what arrives under a full-screen viewer is read once the viewer is closed; under a dialog at once", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  /** How far the friend sees it read. */
  const readUpTo = async () =>
    Number(
      (
        await rpc<{ readCursors?: { userId: string; readSeq?: string }[] }>(
          request,
          `${CONVERSATIONS}/GetConversation`,
          { conversationId },
          friend,
        )
      ).readCursors?.find((cursor) => cursor.userId === me.userId)?.readSeq ?? 0,
    );
  await openConversation(page, conversationId);
  await page.getByTestId("photo-input").setInputFiles(picture("sunset.png", undefined, 900));
  await keepAsIs(page);
  await send(page, "きれいだった！");
  const message = bubble(page, "きれいだった！");
  await expect(message).not.toHaveAttribute("data-pending", /.+/, { timeout: 60_000 });
  const before = await readUpTo();

  await message.getByRole("button", { name: "写真をひらく" }).click();
  const viewer = page.getByRole("dialog", { name: "写真・動画ビューア" });
  await expect(viewer).toBeVisible();
  // Whose it is and the words with it at the bottom; one alone has no place among others.
  await expect(viewer.getByText("· きれいだった！")).toBeVisible();
  await expect(viewer.getByText("1 / 1")).toBeHidden();
  await expectViewerReadOverWhite(page, viewer);
  await sendText(request, friend, conversationId, "みたよ");
  // It is in the list behind the viewer, and stays unread there.
  await expect(bubble(page, "みたよ")).toBeAttached();
  await page.waitForTimeout(1000);
  expect(await readUpTo()).toBe(before);
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect.poll(readUpTo).toBeGreaterThan(before);

  const seen = await readUpTo();
  await page.getByRole("button", { name: "トークのメニュー" }).click();
  await sendText(request, friend, conversationId, "またね");
  await expect.poll(readUpTo).toBeGreaterThan(seen);
});

test("a long conversation opens at the first unread message, and stays there as older ones load", async ({
  page,
  request,
  me,
}) => {
  const { friend, conversationId } = await withFriend(request, me);
  for (let index = 0; index < 40; index++)
    await sendText(request, me, conversationId, `よんだ ${index}\n.\n.`);
  for (let index = 0; index < 30; index++)
    await sendText(request, friend, conversationId, `みどく ${index}\n.\n.`);

  /** The unread divider sits at the top of the list, with the first unread message under it. */
  const opensAtUnread = async () => {
    const divider = page.getByTestId("unread-divider");
    await expect(divider).toBeVisible();
    await expect(bubble(page, /みどく 0\b/)).toBeVisible();
    // It stays there once the older messages above it have loaded.
    await page.waitForTimeout(1500);
    await expect(bubble(page, /みどく 0\b/)).toBeInViewport();
    const offset = await divider.evaluate((element) => {
      const list = element.closest("[data-scroll-restoration-id]");
      return element.getBoundingClientRect().top - (list?.getBoundingClientRect().top ?? 0);
    });
    expect(offset).toBeGreaterThanOrEqual(-1);
    expect(offset).toBeLessThan(40);
  };

  await page.goto(`/chat/${conversationId}`);
  await opensAtUnread();
});
