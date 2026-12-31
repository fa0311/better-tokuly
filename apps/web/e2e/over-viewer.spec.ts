import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { chromeArgs, fakeDevices } from "./machine-gate";
import { discPicture, uploadPicture } from "./pictures";
import { pushes } from "./races";
import { createChannel, createStream } from "./streams";
import {
  type Account,
  adminAccount,
  atRest,
  befriend,
  createAccount,
  expect,
  rpc,
  test,
} from "./support";
import { makeShort, makeTestVideo, makeVideoChannel } from "./videos";
import { isPicture, noteWith, photoIn, viewerOf } from "./viewers";

/**
 * What comes by itself while a photo fills the screen: a card waits until it is closed, a toast and a
 * call that rings come over it, and none of the viewer's buttons is under them for good.
 */
test.describe.configure({ timeout: 120_000 });
// The call is answered with Chrome's fake microphone.
test.use({
  permissions: ["microphone"],
  launchOptions: { args: chromeArgs(...fakeDevices) },
});

const award = async (request: APIRequestContext, { userId }: Account, badgeKey: string) =>
  rpc(
    request,
    "tokuly.quest.v1.QuestAdminService/AwardBadge",
    { userId, badgeKey, reason: "e2e: while a photo is looked at" },
    await adminAccount(request),
  );

/** A note with a photo, on its page. */
async function openNote(page: Page, request: APIRequestContext) {
  await page.goto(
    await noteWith(request, async (author) => [
      await uploadPicture(
        request,
        author,
        discPicture("umi.png", [40, 120, 230], 1600),
        "ASSET_PURPOSE_NOTE_IMAGE",
      ),
    ]),
  );
  const tile = page.getByRole("button", { name: /写真を開く/ }).first();
  await isPicture(tile.locator("img").first());
  return tile;
}

async function openPhoto(page: Page, request: APIRequestContext) {
  const tile = await openNote(page, request);
  await tile.click();
  const viewer = viewerOf(page);
  await isPicture(photoIn(viewer));
  await atRest(viewer);
  return viewer;
}

test("a badge's card and what falls with it wait until the photo is closed", async ({
  page,
  request,
  me,
}) => {
  const awarded = await pushes(page, "event_winner");
  const viewer = await openPhoto(page, request);
  await award(request, me, "event_winner");
  await expect.poll(awarded, { timeout: 30_000 }).toBeGreaterThan(0);
  const card = page.getByTestId("quest-reveal");
  await page.waitForTimeout(1_500);
  expect(await card.count()).toBe(0);
  expect(await page.getByTestId("falling").count()).toBe(0);
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect(card).toContainText("イベント入賞", { timeout: 30_000 });
});

test("what falls goes as a photo opens over it", async ({ page, request, me }) => {
  const tile = await openNote(page, request);
  await award(request, me, "event_winner");
  await expect(page.getByTestId("falling")).toBeVisible({ timeout: 30_000 });
  await tile.evaluate((button: HTMLElement) => button.click());
  await expect(viewerOf(page)).toBeVisible();
  expect(await page.getByTestId("falling").count()).toBe(0);
});

test("a toast comes over the photo, and beside the viewer's buttons", async ({
  page,
  request,
  me,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const viewer = await openPhoto(page, request);
  await award(request, me, "event_winner");
  const toast = page.getByText("🎉 バッジ「イベント入賞」をゲット！");
  await expect(toast).toBeVisible({ timeout: 30_000 });
  await atRest(toast);
  // Nothing of the viewer lies on it. It is asked, not pressed: a tap on a toast is for what lies under it, and beside
  // the photo that closes the viewer.
  const inFront = await toast.evaluate((it) => {
    const { x, y, width, height } = it.getBoundingClientRect();
    return it.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  });
  expect(inFront).toBe(true);
  // And it lies on none of the viewer's buttons.
  await page.screenshot({ path: info.outputPath("toast.png") });
  await viewer.getByRole("link", { name: "デバイスに保存" }).click({ trial: true });
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect(viewer).toHaveCount(0);
});

/** A name longer than its line is on two, and none of it is cut. */
async function readsWhole(name: Locator) {
  const { lines, cut } = await name.evaluate((it) => ({
    lines: Math.round(it.clientHeight / Number.parseFloat(getComputedStyle(it).lineHeight)),
    cut: it.scrollHeight > it.clientHeight + 1 || it.scrollWidth > it.clientWidth,
  }));
  expect({ lines, cut }).toEqual({ lines: 2, cut: false });
}

test("a call that rings comes over the photo and is answered there", async ({
  page,
  request,
  me,
}, info) => {
  const friend = await createAccount(request, "aoi 週末はだいたい海にいるよ");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  const viewer = await openPhoto(page, request);
  await rpc(
    request,
    "tokuly.chat.v1.CallService/StartCall",
    { conversationId: conversation.id },
    friend,
  );
  const ringing = page.getByTestId("incoming-call");
  await expect(ringing).toBeVisible({ timeout: 30_000 });
  await atRest(ringing);
  await readsWhole(ringing.getByTestId("user-name").locator("span").first());
  await page.screenshot({ path: info.outputPath("rings.png") });
  // It hangs under the viewer's bar: what stands there can be pressed while it rings.
  await viewer.getByRole("link", { name: "デバイスに保存" }).click({ trial: true });
  await viewer.getByRole("button", { name: "閉じる" }).click({ trial: true });
  // By its role: the open viewer hides what is beside it from a screen reader, but not what rings.
  await expect(page.getByRole("alertdialog", { name: /から着信/ })).toBeVisible();
  await ringing.getByRole("button", { name: "応答する" }).click();
  // The call's screen comes over the photo too.
  const end = page.getByRole("button", { name: "通話を終了" });
  await expect(end).toBeVisible({ timeout: 30_000 });
  // Made small it is in the viewer, under its bar, and leads back to the call.
  await page.getByRole("button", { name: "小さくする" }).click();
  const small = viewer.getByTestId("small-player");
  await expect(small).toBeVisible();
  await atRest(small);
  await readsWhole(small.getByText("aoi 週末はだいたい海にいるよ"));
  await page.screenshot({ path: info.outputPath("small.png") });
  await viewer.getByRole("link", { name: "デバイスに保存" }).click({ trial: true });
  await viewer.getByRole("button", { name: "閉じる" }).click({ trial: true });
  await small.getByRole("button", { name: "通話画面にもどる" }).click();
  await end.click();
  await expect(page.getByTestId("call-screen")).toHaveCount(0);
  await expect(viewerOf(page)).toBeVisible();
});

test("a call made small in a talk lies on none of its newest messages", async ({
  page,
  request,
  me,
}, info) => {
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  const conversationId = conversation.id;
  const write = (text: string, by: Account) =>
    rpc(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      { conversationId, text, clientId: crypto.randomUUID() },
      by,
    );
  for (let line = 1; line <= 20; line++) await write(`ことば ${line}`, line % 2 ? me : friend);
  await page.goto(`/chat/${conversationId}`);
  await rpc(request, "tokuly.chat.v1.CallService/StartCall", { conversationId }, friend);
  await page
    .getByTestId("incoming-call")
    .getByRole("button", { name: "応答する" })
    .click({ timeout: 30_000 });
  await page.getByRole("button", { name: "小さくする" }).click();
  const small = page.getByTestId("small-player");
  await expect(small).toBeVisible();
  await atRest(small);
  const stood = (await small.boundingBox())!;
  const head = (await page.getByTestId("conversation-title").boundingBox())!;
  const list = (await page.getByTestId("conversation-screen").boundingBox())!;
  expect(stood.y).toBeGreaterThan(head.y + head.height);
  expect(stood.x).toBeGreaterThanOrEqual(list.x);

  // The newest from either side is whole, and the player stays where it was as they come.
  for (const [text, by] of [
    ["いま きた ことば", friend],
    ["いま かいた ことば", me],
  ] as const) {
    await write(text, by);
    const words = page.getByTestId("conversation-screen").getByText(text, { exact: true });
    await expect(words).toBeInViewport({ ratio: 1 });
    const { y } = (await words.boundingBox())!;
    expect(y).toBeGreaterThan(stood.y + stood.height);
  }
  expect(await small.boundingBox()).toEqual(stood);
  await page.screenshot({ path: info.outputPath("talk.png") });

  // Nor does a celebration lie on the player's buttons.
  const names = ["yui", "riku", "hina", "sota"];
  const strangers = await Promise.all(names.map((name) => createAccount(request, name)));
  await award(request, me, "event_winner");
  const card = page.getByTestId("quest-reveal").filter({ hasText: "イベント入賞" });
  await expect(card).toBeVisible({ timeout: 30_000 });
  // And the toasts that come meanwhile lie between the two, as many as are shown at once.
  for (const stranger of strangers)
    await rpc(
      request,
      "tokuly.social.v1.FriendService/SendFriendRequest",
      { userId: me.userId, source: "FRIEND_SOURCE_HANDLE" },
      stranger,
    );
  const shown = page.locator("[data-sonner-toast][data-visible=true]");
  await expect(shown).toHaveCount(3);
  await expect(shown.filter({ hasText: names.at(-1) })).toBeVisible();
  await Promise.all([card, ...(await shown.all())].map(atRest));
  const { top, bottom, under } = await page.evaluate(() => {
    const box = (it: Element) => it.getBoundingClientRect();
    // Those that are seen: a fourth waits behind three, transparent, a little lower.
    const toasts = [...document.querySelectorAll("[data-sonner-toast][data-visible=true]")].map(
      box,
    );
    return {
      top: Math.min(...toasts.map((it) => it.top)),
      bottom: Math.max(...toasts.map((it) => it.bottom)),
      under: box(document.querySelector("[data-testid=quest-reveal]")!).top,
    };
  });
  await page.screenshot({ path: info.outputPath("celebrated.png") });
  expect(top).toBeGreaterThanOrEqual(stood.y + stood.height);
  expect(bottom).toBeLessThanOrEqual(under);
});

test("a call made small lies on no line of a live's chat, nor on what a short is", async ({
  page,
  request,
  me,
}, info) => {
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
  await createChannel(request, me);
  const stream = await createStream(request, me);
  const say = (text: string) =>
    rpc(
      request,
      "tokuly.live.v1.LiveChatService/SendChatMessage",
      { streamId: stream.id, text },
      me,
    );
  for (let line = 1; line <= 25; line++) await say(`こめんと ${line}`);
  await makeVideoChannel(request, friend, "aoi ch");
  const film = makeTestVideo("under-small", { width: 180, height: 320, seconds: 4 });
  const short = await makeShort(request, friend, film, "うみ");
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  await page.goto(`/chat/${conversation.id}`);
  await rpc(
    request,
    "tokuly.chat.v1.CallService/StartCall",
    { conversationId: conversation.id },
    friend,
  );
  await page
    .getByTestId("incoming-call")
    .getByRole("button", { name: "応答する" })
    .click({ timeout: 30_000 });
  await page.getByRole("button", { name: "小さくする" }).click();
  const small = page.getByTestId("small-player");
  const boxOf = async (it: Locator) => (await it.boundingBox())!;
  // Within the app: another load of it would end the call.
  const to = (path: string) => page.evaluate((path) => history.pushState({}, "", path), path);

  await to(`/live/${stream.shortId}`);
  const chat = page.getByTestId("live-chat");
  await expect(chat.getByText("こめんと 25")).toBeInViewport({ ratio: 1 });
  await atRest(small);
  const stood = await boxOf(small);
  expect(stood.y).toBeGreaterThan((await boxOf(chat.getByRole("heading"))).y);
  await say("いま きた こめんと");
  const newest = chat.getByText("いま きた こめんと");
  await expect(newest).toBeInViewport({ ratio: 1 });
  expect((await boxOf(newest)).y).toBeGreaterThan(stood.y + stood.height);
  expect(await boxOf(small)).toEqual(stood);
  await page.screenshot({ path: info.outputPath("live.png") });

  await to(`/shorts/${short.shortId}`);
  const subscribe = page.getByRole("button", { name: "登録", exact: true }).first();
  await expect(subscribe).toBeInViewport();
  await atRest(small);
  // Pressed for trial: nothing lies on it.
  await subscribe.click({ trial: true });
  await page.screenshot({ path: info.outputPath("short.png") });
});

test("a call that rings over a story leaves its buttons free", async ({
  page,
  request,
  me,
}, info) => {
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  const picture = await uploadPicture(
    request,
    me,
    discPicture("umi.png", [40, 120, 230], 800),
    "ASSET_PURPOSE_STORY",
  );
  let id = "";
  await expect(async () => {
    const { story } = await rpc<{ story: { id: string } }>(
      request,
      "tokuly.notes.v1.StoryService/CreateStory",
      { title: "", items: [{ assetId: picture, caption: "" }] },
      me,
    );
    id = story.id;
  }).toPass({ timeout: 60_000 });
  // It rings already: the only photo there is stays for five seconds.
  await rpc(
    request,
    "tokuly.chat.v1.CallService/StartCall",
    { conversationId: conversation.id },
    friend,
  );
  await page.goto(`/stories/${id}`);
  const viewer = page.getByTestId("story-viewer");
  await isPicture(viewer.getByTestId("story-stage").locator("img"));
  await atRest(viewer);
  const ringing = page.getByTestId("incoming-call");
  await expect(ringing).toBeVisible({ timeout: 30_000 });
  await atRest(ringing);
  await page.screenshot({ path: info.outputPath("rings.png") });
  const card = (await ringing.locator(":scope > *").boundingBox())!;
  for (const name of ["メニュー", "閉じる"]) {
    const button = (await viewer.getByRole("button", { name }).boundingBox())!;
    expect(button.y + button.height, name).toBeLessThanOrEqual(card.y);
  }
});
