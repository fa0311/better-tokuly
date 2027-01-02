import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { discPicture, uploadPicture } from "./pictures";
import { pushes } from "./races";
import type { Server } from "./server";
import { createChannel, createStream } from "./streams";
import {
  type Account,
  adminAccount,
  atRest,
  befriend,
  createAccount,
  expect,
  needs,
  permissionSays,
  restOnToast,
  rpc,
  test,
  withDevices,
} from "./support";
import { makeShort, makeTestVideo, makeVideo, makeVideoChannel } from "./videos";
import { isPicture, noteWith, photoIn, viewerOf } from "./viewers";

/**
 * What comes by itself while a photo fills the screen: a card waits until it is closed, a toast and a
 * call that rings come over it, and none of the viewer's buttons is under them for good.
 */
test.describe.configure({ timeout: 120_000 });
// The call is answered with Chrome's fake microphone.
test.use(withDevices({ permissions: ["microphone"] }));

const award = async (request: APIRequestContext, { userId }: Account, badgeKey: string) =>
  rpc(
    request,
    "tokuly.quest.v1.QuestAdminService/AwardBadge",
    { userId, badgeKey, reason: "e2e: while a photo is looked at" },
    await adminAccount(request),
  );

/** Holds what is asked of each of `calls` until it is let go. */
async function holds(server: Server, calls: string[]) {
  const go: Record<string, () => void> = {};
  for (const call of calls) {
    const held = new Promise<void>((resolve) => (go[call] = resolve));
    await server.route(`**/${call}`, async (route) => {
      await held;
      await route.continue();
    });
  }
  return go;
}

/** Goes to `path`; every place the small player is drawn in there, frame by frame, from the first one of `drawn`. */
async function placesFrom(page: Page, path: string, drawn: string) {
  await page.evaluate(
    ([to, its]) => {
      const places: string[] = [];
      Object.assign(window, { places });
      const look = () => {
        const it = document.querySelector("[data-testid=small-player]")?.getBoundingClientRect();
        const place =
          it && document.querySelector(its!) && `${Math.round(it.x)},${Math.round(it.y)}`;
        if (place && place !== places.at(-1)) places.push(place);
        requestAnimationFrame(look);
      };
      look();
      history.pushState({}, "", to);
    },
    [path, drawn],
  );
  return () => page.evaluate(() => (window as unknown as { places: string[] }).places);
}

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
  const { lines, cut } = await name.evaluate((it) => {
    const line = Number.parseFloat(getComputedStyle(it).lineHeight);
    return {
      lines: Math.round(it.clientHeight / line),
      // What is cut is a line. Firefox also counts the typeface's own box, 2 px taller than this line and empty there.
      cut: it.scrollHeight > it.clientHeight + line / 2 || it.scrollWidth > it.clientWidth,
    };
  });
  expect({ lines, cut }).toEqual({ lines: 2, cut: false });
}

test("a call that rings comes over the photo and is answered there", async ({
  page,
  request,
  me,
}, info) => {
  needs(page, "microphone");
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
  needs(page, "microphone");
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
  await Promise.all(
    strangers.map((stranger) =>
      rpc(
        request,
        "tokuly.social.v1.FriendService/SendFriendRequest",
        { userId: me.userId, source: "FRIEND_SOURCE_HANDLE" },
        stranger,
      ),
    ),
  );
  // Read in the page at once, as soon as all of them stand there: the card is gone in seconds.
  const seen = await page.waitForFunction(() => {
    const card = document.querySelector("[data-testid=quest-reveal]");
    // Those that are seen: a fourth waits behind three, transparent, a little lower.
    const toasts = [...document.querySelectorAll("[data-sonner-toast][data-visible=true]")];
    if (
      !card ||
      toasts.length !== 3 ||
      !document.querySelector("[data-sonner-toast][data-visible=false]")
    )
      return null;
    const coming = (element: Element) =>
      element
        .getAnimations({ subtree: true })
        .some(
          ({ playState, effect }) =>
            playState === "running" && effect?.getComputedTiming().endTime !== Infinity,
        );
    if (document.fonts.status === "loading" || [card, ...toasts].some(coming)) return null;
    const boxes = toasts.map((it) => it.getBoundingClientRect());
    return {
      top: Math.min(...boxes.map((it) => it.top)),
      bottom: Math.max(...boxes.map((it) => it.bottom)),
      under: card.getBoundingClientRect().top,
    };
  });
  const { top, bottom, under } = (await seen.jsonValue())!;
  await page.screenshot({ path: info.outputPath("celebrated.png") });
  expect(top).toBeGreaterThanOrEqual(stood.y + stood.height);
  expect(bottom).toBeLessThanOrEqual(under);
});

/** A call of a friend, answered and made small. */
async function callMadeSmall(page: Page, request: APIRequestContext, me: Account, friend: Account) {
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
  return page.getByTestId("small-player");
}

/** Goes on within the app: another load of it would end the call. */
const to = (page: Page, path: string) =>
  page.evaluate((path) => history.pushState({}, "", path), path);

test("several toasts under a call made small stand apart on a phone, and a celebration's card waits for them", async ({
  page,
  request,
  me,
}, info) => {
  needs(page, "microphone");
  test.skip(
    info.project.name !== "phone",
    "A wide screen has them behind each other, and opens them for a mouse.",
  );
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
  const names = ["yui", "riku", "hina", "sota"];
  const strangers = await Promise.all(names.map((name) => createAccount(request, name)));
  // The badge of a first friend is had before the page is there: its card is none of those below.
  await expect
    .poll(async () => {
      const { badges = [] } = await rpc<{ badges?: { key: string }[] }>(
        request,
        "tokuly.quest.v1.BadgeService/ListUserBadges",
        { userId: me.userId },
        me,
      );
      return badges.map(({ key }) => key);
    })
    .toContain("first_friend");
  // Under the player once it rests there: until then the toasts have the foot of the page, and the card its top.
  const small = await callMadeSmall(page, request, me, friend);
  await atRest(small);
  const { y, height } = (await small.boundingBox())!;
  const toasts = page.locator("[data-sonner-toast]");
  const shown = page.locator("[data-sonner-toast][data-visible=true]");
  const card = page.getByTestId("quest-reveal");
  // The toasts of coming here have gone.
  await expect(toasts).toHaveCount(0, { timeout: 30_000 });
  for (const stranger of strangers)
    await rpc(
      request,
      "tokuly.social.v1.FriendService/SendFriendRequest",
      { userId: me.userId, source: "FRIEND_SOURCE_HANDLE" },
      stranger,
    );
  await expect(shown).toHaveCount(3);
  await expect(shown.filter({ hasText: names.at(-1) })).toBeVisible();
  await award(request, me, "event_winner");
  await Promise.all((await shown.all()).map(atRest));
  const boxes = await shown.evaluateAll((all) =>
    all
      .map((it) => it.getBoundingClientRect())
      .map(({ top, bottom }) => ({ top, bottom }))
      .sort((one, other) => one.top - other.top),
  );
  expect(boxes[0]!.top).toBeGreaterThanOrEqual(y + height);
  for (const [nth, box] of boxes.slice(1).entries())
    expect(box.top).toBeGreaterThanOrEqual(boxes[nth]!.bottom);
  await page.screenshot({ path: info.outputPath("apart.png") });
  // From here on a frame with both is seen.
  await page.evaluate(() => {
    const seen = { together: 0 };
    Object.assign(window, { seen });
    const look = () => {
      const several =
        document.querySelectorAll("[data-sonner-toast][data-visible=true]").length > 1;
      if (several && document.querySelector("[data-testid=quest-reveal]")) seen.together++;
      requestAnimationFrame(look);
    };
    look();
  });
  await expect(card.filter({ hasText: "イベント入賞" })).toBeVisible({ timeout: 30_000 });
  expect(
    await page.evaluate(() => (window as unknown as { seen: { together: number } }).seen.together),
  ).toBe(0);
});

test("a call made small lies on no line of a live's chat, nor on what a short is", async ({
  page,
  request,
  me,
}, info) => {
  needs(page, "microphone");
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
  const small = await callMadeSmall(page, request, me, friend);
  const boxOf = async (it: Locator) => (await it.boundingBox())!;
  await to(page, `/live/${stream.shortId}`);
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

  await to(page, `/shorts/${short.shortId}`);
  const subscribe = page.getByRole("button", { name: "登録", exact: true }).first();
  await expect(subscribe).toBeInViewport();
  await atRest(small);
  // Pressed for trial: nothing lies on it.
  await subscribe.click({ trial: true });
  await page.screenshot({ path: info.outputPath("short.png") });
});

test("a call made small has one place on a live's page, whatever comes and goes there", async ({
  page,
  server,
  request,
  me,
}, info) => {
  needs(page, "microphone");
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
  await createChannel(request, me);
  const stream = await createStream(request, me);
  const CHAT = "tokuly.live.v1.LiveChatService";
  const { message } = await rpc<{ message: { id: string } }>(
    request,
    `${CHAT}/SendChatMessage`,
    { streamId: stream.id, text: "きょうの おやくそく" },
    me,
  );
  // The page is held while it loads, so that what is drawn meanwhile is seen.
  const held = await holds(server, ["GetStream"]);
  const small = await callMadeSmall(page, request, me, friend);
  await atRest(small);

  const places = await placesFrom(page, `/live/${stream.shortId}`, "[data-testid^=live-room]");
  await expect.poll(places).toHaveLength(1);
  await page.screenshot({ path: info.outputPath("loading.png") });
  held.GetStream!();
  const chat = page.getByTestId("live-chat");
  await expect(chat.getByText("きょうの おやくそく")).toBeInViewport({ ratio: 1 });

  const below = page.getByTestId("below-player");
  const clear = async (it: Locator) => {
    await expect(it).toBeInViewport({ ratio: 1 });
    const [player, what] = [(await small.boundingBox())!, (await it.boundingBox())!];
    expect(what.y).toBeGreaterThanOrEqual(player.y + player.height);
  };
  // The first line of a chat that has few is not under it.
  expect((await chat.getByText("きょうの おやくそく").boundingBox())!.y).toBeGreaterThanOrEqual(
    (await small.boundingBox())!.y + (await small.boundingBox())!.height,
  );
  await rpc(request, `${CHAT}/PinChatMessage`, { messageId: message.id }, me);
  await clear(page.getByTestId("pinned-message"));
  await page.screenshot({ path: info.outputPath("pinned.png") });
  await rpc(
    request,
    "tokuly.live.v1.LivePollService/CreatePoll",
    {
      streamId: stream.id,
      question: "つぎは なに？",
      options: ["うた", "ゲーム"],
      durationSeconds: 600,
    },
    me,
  );
  await clear(below.getByText("つぎは なに？"));
  await page.screenshot({ path: info.outputPath("poll.png") });
  expect(await places()).toHaveLength(1);

  // The call ends: what lay below it stays where it is.
  const lay = await below.getByText("つぎは なに？").boundingBox();
  await small.getByRole("button", { name: "通話を終了" }).click();
  await expect(small).toBeHidden();
  expect(await below.getByText("つぎは なに？").boundingBox()).toEqual(lay);
});

test("a call made small has one place in a talk, whose first message begins below it", async ({
  page,
  request,
  me,
}, info) => {
  needs(page, "microphone");
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  const MESSAGES = "tokuly.chat.v1.MessageService";
  const say = async (text: string) =>
    (
      await rpc<{ message: { id: string } }>(
        request,
        `${MESSAGES}/SendMessage`,
        { conversationId: conversation.id, text, clientId: crypto.randomUUID() },
        friend,
      )
    ).message.id;
  const first = await say("いちばん さいしょ");
  const small = await callMadeSmall(page, request, me, friend);
  await atRest(small);
  const boxOf = async (it: Locator) => (await it.boundingBox())!;
  const below = async (it: Locator) => {
    await expect(it).toBeInViewport({ ratio: 1 });
    const player = await boxOf(small);
    expect((await boxOf(it)).y).toBeGreaterThanOrEqual(player.y + player.height);
  };
  const list = page.getByTestId("message-list");
  const line = (text: string) => list.getByText(text, { exact: true });
  await to(page, "/chat");
  const places = await placesFrom(
    page,
    `/chat/${conversation.id}`,
    "[data-testid=conversation-screen]",
  );
  await below(line("いちばん さいしょ"));
  await page.screenshot({ path: info.outputPath("few.png") });
  await rpc(request, `${MESSAGES}/PinMessage`, { messageId: first }, friend);
  await below(page.getByTestId("pinned-bar"));
  await below(line("いちばん さいしょ"));
  await page.screenshot({ path: info.outputPath("pinned.png") });
  await rpc(request, `${MESSAGES}/UnpinMessage`, { messageId: first }, friend);
  await expect(page.getByTestId("pinned-bar")).toBeHidden();
  for (let nth = 1; nth <= 30; nth++) await say(`ことば ${nth}`);
  await below(line("ことば 30"));

  // Read to its start: the first message comes out from under it.
  const toStart = async () => {
    await list.hover();
    await expect(async () => {
      await page.mouse.wheel(0, -4000);
      await below(line("いちばん さいしょ"));
    }).toPass();
  };
  await toStart();
  await page.screenshot({ path: info.outputPath("start.png") });
  expect(await places()).toHaveLength(1);

  // The call ends: nothing moves.
  const lay = await boxOf(line("ことば 3"));
  await small.getByRole("button", { name: "通話を終了" }).click();
  await expect(small).toBeHidden();
  expect(await boxOf(line("ことば 3"))).toEqual(lay);
});

test("the small player's microphone and way out stay where they are once the sound is allowed", async ({
  page,
  request,
  me,
}) => {
  needs(page, "microphone");
  // A browser that holds sound back until the person presses for it or lets the page hear them, as Firefox and
  // Safari do; the microphone comes when the test says so.
  await page.addInitScript(() => {
    Object.defineProperty(BaseAudioContext.prototype, "state", { get: () => "suspended" });
    const devices = navigator.mediaDevices;
    const ask = devices.getUserMedia.bind(devices);
    const allowed = new Promise<void>((resolve) => Object.assign(window, { allow: resolve }));
    MediaDevices.prototype.getUserMedia = (wanted) => allowed.then(() => ask(wanted));
  });
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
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
  const sound = small.getByRole("button", { name: "タップして音を出す" });
  await expect(sound).toBeVisible();
  await atRest(small);
  const places = async () => [
    await small.boundingBox(),
    await small.getByRole("button", { name: /^マイクを/ }).boundingBox(),
    await small.getByRole("button", { name: "通話を終了" }).boundingBox(),
  ];
  const stood = await places();
  await page.evaluate(() => (window as unknown as { allow(): void }).allow());
  await expect(sound).toBeHidden();
  expect(await places()).toEqual(stood);
});

test("a call made small moves no message of the talk that is read", async ({
  page,
  request,
  me,
}) => {
  needs(page, "microphone");
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  let last = "";
  for (let nth = 1; nth <= 40; nth++) {
    const { message } = await rpc<{ message: { id: string } }>(
      request,
      "tokuly.chat.v1.MessageService/SendMessage",
      { conversationId: conversation.id, text: `ことば ${nth}`, clientId: crypto.randomUUID() },
      friend,
    );
    last = message.id;
  }
  await page.goto(`/chat/${conversation.id}`);
  const list = page.getByTestId("message-list");
  const line = list.getByText("ことば 12", { exact: true });
  // It opens at the first of those that are unread.
  await expect(list.getByText("ことば 1", { exact: true })).toBeInViewport();
  await list.hover();
  await expect(async () => {
    await page.mouse.wheel(0, 300);
    await expect(line).toBeInViewport({ timeout: 300 });
  }).toPass();
  await atRest(line);
  const lay = await line.boundingBox();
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
  await atRest(page.getByTestId("small-player"));
  expect(await line.boundingBox()).toEqual(lay);

  // Nor does a bar that comes and goes there.
  const PINS = "tokuly.chat.v1.MessageService";
  await rpc(request, `${PINS}/PinMessage`, { messageId: last }, friend);
  await expect(page.getByTestId("pinned-bar")).toBeInViewport({ ratio: 1 });
  expect(await line.boundingBox()).toEqual(lay);
  await rpc(request, `${PINS}/UnpinMessage`, { messageId: last }, friend);
  await expect(page.getByTestId("pinned-bar")).toBeHidden();
  expect(await line.boundingBox()).toEqual(lay);
});

test("a call made small lies on no line and nobody in a watch party", async ({
  page,
  server,
  request,
  me,
}, info) => {
  needs(page, "microphone");
  const friend = await createAccount(request, "aoi");
  await befriend(request, me, friend);
  await makeVideoChannel(request, friend, "aoi ch");
  const video = await makeVideo(
    request,
    friend,
    makeTestVideo("under-party", { width: 320, height: 180, seconds: 20 }),
    "うみ",
  );
  const PARTY = "tokuly.video.v1.WatchPartyService";
  const { session } = await rpc<{ session: { party: { id: string; code: string } } }>(
    request,
    `${PARTY}/CreateParty`,
    { videoId: video.id },
    friend,
  );
  // What is asked for is held, so that what is drawn meanwhile is seen.
  const held = await holds(server, ["PreviewParty", "JoinParty"]);
  const small = await callMadeSmall(page, request, me, friend);
  await atRest(small);
  const places = await placesFrom(
    page,
    `/join/party/${session.party.code}`,
    "[data-testid^=party-]",
  );
  await expect(page.getByTestId("party-loading")).toBeVisible();
  await expect.poll(places).toHaveLength(1);
  held.PreviewParty!();
  await expect(page.getByTestId("party-door")).toBeVisible();
  await page.screenshot({ path: info.outputPath("party-door.png") });
  await page.getByRole("button", { name: "参加する！" }).click();
  held.JoinParty!();
  await expect(page.getByTestId("party-room")).toBeVisible();
  await atRest(small);
  const stood = (await small.boundingBox())!;
  const field = page.getByLabel("メッセージを送る…");
  const under = async (line: Locator) => {
    await expect(line).toBeInViewport({ ratio: 1 });
    expect((await line.boundingBox())!.y).toBeGreaterThanOrEqual(stood.y + stood.height);
  };
  for (let line = 1; line <= 14; line++) {
    await field.fill(`ひとこと ${line}`);
    await field.press("Enter");
    await expect(
      page.getByTestId("party-message").filter({ hasText: `ひとこと ${line}` }),
    ).toHaveCount(1);
    // The party may have it before the answer to its sending is here, which is when the next can go.
    await expect(field).toHaveValue("");
    if (line === 1) await under(page.getByTestId("party-message"));
  }
  await under(page.getByTestId("party-message").last());
  await page.screenshot({ path: info.outputPath("party.png") });
  await page.getByRole("tab", { name: /メンバー/ }).click();
  await under(page.getByTestId("party-member").first());
  expect(await small.boundingBox()).toEqual(stood);
  await page.screenshot({ path: info.outputPath("party-members.png") });
  await rpc(request, `${PARTY}/EndParty`, { partyId: session.party.id }, friend);
  await under(page.getByTestId("party-farewell").getByText("👋"));
  await page.screenshot({ path: info.outputPath("party-farewell.png") });
  expect(await places()).toHaveLength(1);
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

/** What of the bar at the top of the page lies under `notice`: each button, link and name by what it is called. */
const ofTheBarUnder = (notice: Locator): Promise<string[]> =>
  notice.evaluate((it) => {
    const over = it.getBoundingClientRect();
    return [...document.querySelectorAll("[data-page-header], [data-stage-bar]")]
      .flatMap((bar) => [...bar.querySelectorAll("button, a[href], h1")])
      .filter((part) => {
        const { left, right, top, bottom, width } = part.getBoundingClientRect();
        return (
          width > 0 &&
          left < over.right &&
          right > over.left &&
          top < over.bottom &&
          bottom > over.top
        );
      })
      .map((part) => part.getAttribute("aria-label") || part.textContent || part.tagName);
  });

for (const [on, bar, open] of [
  [
    "a watch party",
    "[data-page-header] [aria-label='パーティーのメニュー']",
    async (request: APIRequestContext, friend: Account) => {
      const file = makeTestVideo("under-notice", { width: 320, height: 180, seconds: 20 });
      const video = await makeVideo(request, friend, file, "うみ");
      const { session } = await rpc<{ session: { party: { code: string } } }>(
        request,
        "tokuly.video.v1.WatchPartyService/CreateParty",
        { videoId: video.id },
        friend,
      );
      return `/join/party/${session.party.code}`;
    },
  ],
  [
    "a short",
    "[data-testid=short-mute]",
    async (request: APIRequestContext, friend: Account) => {
      const file = makeTestVideo("under-notice-short", { width: 180, height: 320, seconds: 6 });
      return `/shorts/${(await makeShort(request, friend, file, "うみ")).shortId}`;
    },
  ],
] as const)
  test(`a notice on ${on} hangs under its bar and lies on none of it`, async ({
    page,
    request,
    me,
  }, info) => {
    const friend = await createAccount(request, "aoi");
    await befriend(request, me, friend);
    await makeVideoChannel(request, friend, "うみ ch");
    await page.goto(await open(request, friend));
    if (on === "a watch party") await page.getByRole("button", { name: "参加する！" }).click();
    // The last that comes into the bar.
    await expect(page.locator(bar)).toBeVisible({ timeout: 30_000 });

    // A call that rings.
    const { conversation } = await rpc<{ conversation: { id: string } }>(
      request,
      "tokuly.chat.v1.ConversationService/OpenDirect",
      { userId: me.userId },
      friend,
    );
    const { call } = await rpc<{ call: { id: string } }>(
      request,
      "tokuly.chat.v1.CallService/StartCall",
      { conversationId: conversation.id },
      friend,
    );
    const ringing = page.getByTestId("incoming-call").locator(":scope > *");
    await expect(ringing).toBeVisible({ timeout: 30_000 });
    await atRest(ringing);
    await page.screenshot({ path: info.outputPath("call.png") });
    expect(await ofTheBarUnder(ringing)).toEqual([]);
    await rpc(request, "tokuly.chat.v1.CallService/LeaveCall", { callId: call.id }, friend);
    await expect(ringing).toHaveCount(0);

    // A toast.
    await rpc(
      request,
      "tokuly.geo.v1.SafetyService/TriggerSos",
      { message: "まよった", notifyUserIds: [me.userId] },
      friend,
    );
    const toast = page.locator("[data-sonner-toast]", { hasText: "まよった" });
    await expect(toast).toBeVisible({ timeout: 30_000 });
    await atRest(toast);
    await page.screenshot({ path: info.outputPath("toast.png") });
    expect(await ofTheBarUnder(toast)).toEqual([]);
  });

/** Whether the page offers to turn push on: where a browser has not been asked, and nobody said "later". */
async function offerPush(page: Page, offers: boolean) {
  await permissionSays(page, "notifications", offers ? "prompt" : "denied");
  await page.addInitScript(
    (said) => {
      Object.defineProperty(Notification, "permission", { get: () => said });
    },
    offers ? "default" : "denied",
  );
}

for (const path of ["/friends?tab=requests", "/news", "/communities", "/stamps", "/search?q=a"])
  test(`a celebration's card is under the controls that ${path} begins with, and clear of the toasts`, async ({
    page,
    request,
    me,
  }, info) => {
    test.skip(info.project.name !== "phone", "A wide screen has its toasts beside the controls.");
    await page.setViewportSize({ width: 360, height: 800 });
    await offerPush(page, false);
    const strangers = await Promise.all(
      ["yui", "riku"].map((name) => createAccount(request, name)),
    );
    const came = await pushes(page);
    await page.goto(path);
    await expect.poll(came).toBeGreaterThan(0);
    await expect(page.locator("[data-page-header]")).toBeVisible();
    await page.waitForLoadState("networkidle");
    await award(request, me, "event_winner");
    const card = page.getByTestId("quest-reveal");
    await expect(card).toBeVisible({ timeout: 30_000 });
    // It pops in from a smaller size, whose top is lower: its place is where that has ended.
    const top = await card.evaluate(async (element) => {
      await Promise.all(element.getAnimations().map(({ finished }) => finished));
      return element.getBoundingClientRect().top;
    });
    await Promise.all(
      strangers.map((stranger) =>
        rpc(
          request,
          "tokuly.social.v1.FriendService/SendFriendRequest",
          { userId: me.userId, source: "FRIEND_SOURCE_HANDLE" },
          stranger,
        ),
      ),
    );
    // Read in the page at once, as soon as all are there and have come in: the card is gone in seconds. Points may be
    // told of beside the two.
    const seen = await page.waitForFunction(() => {
      const card = document.querySelector("[data-testid=quest-reveal]");
      const toasts = [...document.querySelectorAll("[data-sonner-toast][data-mounted=true]")];
      if (!card || toasts.length < 2) return null;
      const coming = (element: Element) =>
        element.getAnimations().some(({ playState }) => playState === "running");
      if ([card, ...toasts].some(coming)) return null;
      const of = (element: Element) => element.getBoundingClientRect().toJSON() as DOMRect;
      return {
        box: of(card),
        controls: [
          ...document.querySelectorAll("[data-page-header], [role=tablist], .stands-on-top"),
        ]
          .map(of)
          .filter(({ height }) => height > 0),
        all: toasts.map(of),
      };
    });
    await page.screenshot({ path: info.outputPath("list.png") });
    const { box, controls, all } = (await seen.jsonValue())!;
    for (const control of controls)
      expect(control.bottom <= box.top || control.top >= box.bottom).toBe(true);
    for (const toast of all) expect(toast.top).toBeGreaterThanOrEqual(box.bottom);
    // It came where it stays.
    expect(box.top).toBeCloseTo(top, 0);
  });

test("an offer comes once the toasts have gone, and moves none of them", async ({
  page,
  request,
  me,
}, info) => {
  test.skip(info.project.name !== "phone", "A wide screen has its toasts at the top.");
  await offerPush(page, true);
  const came = await pushes(page);
  // No offer comes on this page.
  await page.goto("/search?q=a");
  await expect.poll(came).toBeGreaterThan(0);
  // Every frame from here on: where each toast is, and whether the offer came while one showed.
  await page.evaluate(() => {
    const seen = { toasts: 0, moved: 0, over: false, offered: false };
    Object.assign(window, { seen });
    const places = new Map<Element, number>();
    const look = () => {
      const toasts = [...document.querySelectorAll("[data-sonner-toast]")];
      const showing = toasts.filter((toast) => toast.getAttribute("data-removed") === "false");
      const offered = document.querySelector("[data-testid=push-nudge]") !== null;
      seen.toasts = Math.max(seen.toasts, showing.length);
      if (offered && !seen.offered && showing.length > 0) seen.over = true;
      seen.offered ||= offered;
      for (const toast of toasts) {
        const { bottom } = toast.getBoundingClientRect();
        // Those that fade out as it comes stay where they are too.
        if (offered)
          seen.moved = Math.max(seen.moved, Math.abs(bottom - (places.get(toast) ?? bottom)));
        places.set(toast, bottom);
      }
      requestAnimationFrame(look);
    };
    look();
  });
  for (const name of ["haru", "natsu"])
    await rpc(
      request,
      "tokuly.social.v1.FriendService/SendFriendRequest",
      { userId: me.userId },
      await createAccount(request, name),
    );
  const toast = page.locator("[data-sonner-toast]").filter({ hasText: "natsu" });
  await expect(toast).toBeVisible();
  // Held: it stays while the person goes to a page where the offer comes.
  await restOnToast(toast);
  await page.getByRole("navigation", { name: "main" }).locator('a[href="/chat"]').press("Enter");
  await expect(page).toHaveURL(/\/chat$/);
  await atRest(page.locator("[data-page-header]"));
  await expect(toast).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(page.getByTestId("push-nudge")).toBeVisible({ timeout: 30_000 });
  const seen = await page.evaluate(
    () => (window as unknown as { seen: Record<string, number | boolean> }).seen,
  );
  expect(seen).toMatchObject({ over: false });
  expect(seen.toasts).toBeGreaterThan(0);
  expect(seen.moved).toBeLessThan(2);
});

test("a celebration's card waits while an offer stands on the page's foot, and comes under its tabs once that is answered", async ({
  page,
  request,
  me,
}, info) => {
  test.skip(info.project.name !== "phone", "A wide screen has room for both.");
  await page.setViewportSize({ width: 360, height: 800 });
  await offerPush(page, true);
  const awarded = await pushes(page, "event_winner");
  await page.goto("/friends?tab=requests");
  const offer = page.getByTestId("push-nudge");
  await expect(offer).toBeVisible({ timeout: 30_000 });
  await atRest(offer);
  const card = page.getByTestId("quest-reveal");
  // Every frame from here on: the two are never there together.
  await page.evaluate(() => {
    const seen = { both: false };
    Object.assign(window, { seen });
    const look = () => {
      const there = (id: string) => document.querySelector(`[data-testid=${id}]`) !== null;
      if (there("quest-reveal") && there("push-nudge")) seen.both = true;
      requestAnimationFrame(look);
    };
    look();
  });
  await award(request, me, "event_winner");
  await expect.poll(awarded, { timeout: 30_000 }).toBeGreaterThan(0);
  await page.screenshot({ path: info.outputPath("waits.png") });
  await page.getByRole("button", { name: "あとで" }).click();
  await expect(card).toBeVisible();
  await atRest(card);
  await page.screenshot({ path: info.outputPath("came.png") });
  const tabs = (await page.getByRole("tablist").first().boundingBox())!;
  expect((await card.boundingBox())!.y).toBeGreaterThanOrEqual(tabs.y + tabs.height);
  expect(
    await page.evaluate(() => (window as unknown as { seen: { both: boolean } }).seen.both),
  ).toBe(false);
});
