import type { APIRequestContext, Page } from "@playwright/test";
import { atRest as stillPage } from "./answers";
import { discPicture, uploadPicture } from "./pictures";
import { createChannel, createStream, goLiveFromEncoder } from "./streams";
import {
  type Account,
  answerSignOut,
  atRest,
  befriend,
  createAccount,
  createSharingAccount,
  dragDown,
  expect,
  mapAtRest,
  needs,
  needsOwnOrigin,
  rpc,
  shareHere,
  signInAs,
  test,
} from "./support";
import { makeShort, makeTestVideo, makeVideoChannel } from "./videos";

// Someone goes from the talk or from the map to another page, and comes back: they find it as they
// left it.

const CHAT = "tokuly.chat.v1";
const NOTES = "tokuly.notes.v1.NoteService";
const STORIES = "tokuly.notes.v1.StoryService";

/** Makes the two friends; the talk between them. */
async function talkOf(request: APIRequestContext, me: Account, friend: Account): Promise<string> {
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CHAT}.ConversationService/OpenDirect`,
    { userId: friend.userId },
    me,
  );
  return conversation.id;
}

async function agreeToNotes(request: APIRequestContext, account: Account): Promise<void> {
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, account);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, account);
}

async function writeNote(
  request: APIRequestContext,
  author: Account,
  text: string,
  more: { replyToId?: string; quoteOfId?: string } = {},
): Promise<{ id: string }> {
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text, visibility: "VISIBILITY_PUBLIC", ...more },
    author,
  );
  return note;
}

/** Where the message begins in the list, from its top; nothing while it is not drawn. */
const standsAt = (page: Page, words: string) =>
  page.getByTestId("message-list").evaluate((list, text) => {
    const row = [...list.querySelectorAll('[data-testid="message"]')].find((message) =>
      message.textContent?.includes(text),
    );
    return row && row.getBoundingClientRect().top - list.getBoundingClientRect().top;
  }, words);

test("a talk read further up is at the same message after a profile or a note, with what was typed", async ({
  page,
  me,
  request,
}, testInfo) => {
  // The note is shown under its address only where the address is the server's.
  await needsOwnOrigin(request);
  const hina = await createAccount(request, "Hina");
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, hina);
  await befriend(request, hina, aoi);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CHAT}.ConversationService/CreateGroup`,
    { name: "ゆかた部", memberIds: [me.userId, aoi.userId] },
    hina,
  );
  const say = (text: string, who = hina) =>
    rpc(
      request,
      `${CHAT}.MessageService/SendMessage`,
      { conversationId: conversation.id, clientId: crypto.randomUUID(), text },
      who,
    );
  await agreeToNotes(request, hina);
  const note = await writeNote(request, hina, "ゆかたの写真とったよ");
  // More than one page of messages on either side, of different heights.
  for (let index = 0; index < 50; index++) await say(`まえ ${index}${"\n・".repeat(index % 4)}`);
  await say(new URL(`/notes/${note.id}`, testInfo.project.use.baseURL).href);
  await say("まんなか", aoi);
  for (let index = 0; index < 50; index++) await say(`あと ${index}${"\n・".repeat(index % 4)}`);
  await rpc(
    request,
    `${CHAT}.ConversationService/MarkRead`,
    { conversationId: conversation.id },
    me,
  );

  await page.goto(`/chat/${conversation.id}`);
  const list = page.getByTestId("message-list");
  await expect(list).toHaveAttribute("data-at-end", "true");
  await page.getByRole("textbox", { name: "メッセージを入力" }).fill("かきかけ");
  const middle = list.getByTestId("message").filter({ hasText: "まんなか" });
  await expect(async () => {
    await list.hover();
    const rolled = await list.evaluateHandle((scroller) => ({
      end: new Promise<void>((resolve) => {
        scroller.addEventListener("scrollend", () => resolve(), { once: true });
      }),
    }));
    await page.mouse.wheel(0, -400);
    // As a movement ends the list takes in the heights it met on the way, and keeps its place for that: a place
    // given to it in the middle of this would be lost.
    await rolled.evaluate(({ end }) => end);
    await expect(middle).toBeInViewport({ timeout: 100 });
  }).toPass({ intervals: [50] });
  // Halfway down the screen, with the card of the note above it.
  await middle.evaluate((row) => {
    const scroller = row.closest('[data-testid="message-list"]');
    if (scroller)
      scroller.scrollTop +=
        row.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 233;
  });
  await expect.poll(() => standsAt(page, "まんなか")).toBeCloseTo(233, -0.5);

  const comesBack = async () => {
    // One more came meanwhile.
    await say("いまきた");
    await page.goBack();
    // Later than the last time the list takes its opening position again.
    await expect(list).toHaveAttribute("data-ready", "true");
    await page.waitForTimeout(1000);
    expect(Math.abs(((await standsAt(page, "まんなか")) ?? -999) - 233)).toBeLessThan(3);
    await expect(page.getByRole("textbox", { name: "メッセージを入力" })).toHaveValue("かきかけ");
  };
  await list.getByText("ゆかたの写真とったよ").click();
  await expect(page).toHaveURL(/\/notes\//);
  await comesBack();
  await middle.locator('a[href^="/u/"]').first().click();
  await expect(page).toHaveURL(/\/u\//);
  await comesBack();

  // Down at the newest message, and left there, it opens at the newest one again.
  await page.getByTestId("jump-to-latest").click();
  await expect(list).toHaveAttribute("data-at-end", "true");
  await say("またね", aoi);
  const last = list.getByTestId("message").filter({ hasText: "またね" });
  await last.locator('a[href^="/u/"]').first().click();
  await expect(page).toHaveURL(/\/u\//);
  await say("さいごに");
  await page.goBack();
  await expect(list.getByText("さいごに")).toBeInViewport();
});

test("a sheet over the map is as far up as it was left, after a page opened from it", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "on a wide screen it is a panel of one height");
  needs(page, "finger");
  const hina = await createSharingAccount(request, "Hina");
  await befriend(request, me, hina);
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    {
      samples: [
        {
          position: { lat: 35.6605, lng: 139.7005 },
          accuracyMeters: 10,
          recordedAt: new Date().toISOString(),
        },
      ],
    },
    hina,
  );
  await page.goto("/map");
  await shareHere(page);
  await page.goto(`/map?friend=${hina.userId}`);
  const sheet = page.getByTestId("friend-sheet");
  await mapAtRest(page);
  const top = async () => (await sheet.boundingBox())?.y ?? 0;
  await atRest(sheet);
  const full = await top();
  // Let go slowly, over the lower of its heights.
  await dragDown(page, sheet.locator("header"), 200, { rests: true });
  await atRest(sheet);
  const low = await top();
  expect(low).toBeGreaterThan(full + 100);

  await sheet.getByRole("link", { name: /Hina/ }).first().click();
  await expect(page).toHaveURL(/\/u\//);
  // The profile is there: back pressed before that is for the sheet, and closes it.
  await expect(sheet).toBeHidden();
  await page.goBack();
  await expect(sheet).toBeVisible();
  await expect.poll(top).toBe(low);
});

test("a timeline read further down is at the same note after a while away, and what is new waits", async ({
  page,
  me,
  request,
}) => {
  const hina = await createAccount(request, "Hina");
  await befriend(request, me, hina);
  await agreeToNotes(request, me);
  await agreeToNotes(request, hina);
  for (let index = 0; index < 30; index++)
    await writeNote(request, hina, `ノート ${index}${"\n・".repeat(index % 4)}`);

  await page.clock.install();
  await page.goto("/notes");
  const note = page.getByTestId("note").filter({ hasText: /ノート 12\b/ });
  // On a slow device a turn of the wheel shows late, and the next one goes past the note: back up then.
  const highest = () =>
    page.getByTestId("note").evaluateAll((all) => {
      const first = all.find((one) => one.getBoundingClientRect().top >= 0);
      return Number(/ノート (\d+)/.exec(first?.textContent ?? "")?.[1] ?? 30);
    });
  await expect(async () => {
    await page.getByTestId("timeline").hover();
    await page.mouse.wheel(0, (await highest()) < 12 ? -200 : 500);
    await expect(note).toBeInViewport({ timeout: 100 });
  }).toPass({ intervals: [100] });
  // Clear of the header: the click below would else scroll it first.
  await note.evaluate((one) => one.scrollIntoView({ block: "center" }));
  await atRest(note);
  const top = async () => Math.round((await note.boundingBox())?.y ?? -9999);
  const before = await top();
  await note.getByText(/ノート 12\b/).click();
  await expect(page).toHaveURL(/\/notes\/[0-9a-f-]{36}$/);
  await expect(page.getByTestId("timeline")).toBeHidden();

  await writeNote(request, hina, "るすのあいだのノート");
  // Longer than a timeline waits before it looks for newer ones on return.
  await page.clock.fastForward(90_000);
  await page.goBack();
  await expect(page.getByRole("button", { name: /新しいノート/ })).toBeVisible();
  expect(Math.abs((await top()) - before)).toBeLessThan(3);
});

test("the notices read further down are at the same one after a page, and what is new waits", async ({
  page,
  me,
  request,
}) => {
  const hina = await createAccount(request, "Hina");
  await befriend(request, me, hina);
  await agreeToNotes(request, me);
  await agreeToNotes(request, hina);
  const mine = await writeNote(request, me, "わたしのノート");
  const answer = (text: string) => writeNote(request, hina, text, { replyToId: mine.id });
  for (let index = 0; index < 20; index++) await answer(`へんじ ${index}番`);

  await page.goto("/notifications");
  const notice = page.getByRole("listitem").filter({ hasText: "へんじ 6番" });
  await expect(notice).toBeAttached();
  await notice.evaluate((row) => row.scrollIntoView({ block: "center" }));
  const top = async () => Math.round((await notice.boundingBox())?.y ?? -9999);
  const before = await top();
  await notice.getByText("へんじ 6番").click();
  await expect(page).toHaveURL(/\/notes\//);
  await expect(notice).toHaveCount(0);

  await answer("るすのあいだのへんじ");
  // The list hears of it while it is not on screen.
  await page.waitForTimeout(1500);
  await page.goBack();
  await expect(page.getByTestId("inbox-arrived")).toBeVisible();
  expect(Math.abs((await top()) - before)).toBeLessThan(3);
  await page.getByTestId("inbox-arrived").click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "るすのあいだのへんじ" }).first(),
  ).toBeInViewport();
});

test("a note's list is where it was after back, also when the typeface came late the first time", async ({
  page,
  server,
  me,
  request,
}) => {
  // Narrow: the hint of the field over the list is wider than the field.
  await page.setViewportSize({ width: 320, height: 700 });
  const hina = await createAccount(request, "Hina");
  await befriend(request, me, hina);
  await agreeToNotes(request, me);
  await agreeToNotes(request, hina);
  const mine = await writeNote(request, me, "わたしのノート");
  for (let index = 0; index < 8; index++)
    await writeNote(request, hina, `へんじ ${index}番`, { replyToId: mine.id });

  let come = () => {};
  const typeface = new Promise<void>((resolve) => {
    come = resolve;
  });
  await server.route(/\.woff2/, async (route) => {
    await typeface;
    await route.continue();
  });
  await page.goto(`/notes/${mine.id}`, { waitUntil: "commit" });
  const field = page.getByTestId("reply-box").getByRole("textbox");
  const heightOf = async () => Math.round((await field.boundingBox())?.height ?? 0);
  const reply = page.getByRole("article").filter({ hasText: "へんじ 5番" });
  await expect(reply).toBeVisible();
  // One line, whatever is wider in which typeface.
  const first = await heightOf();
  expect(first).toBeLessThan(45);
  come();
  await page.evaluate(() => document.fonts.ready);
  await reply.evaluate((row) => row.scrollIntoView({ block: "center" }));
  // Where it is as it is pressed: the test's press may scroll it from under what fell or came over it.
  await reply.evaluate((row) =>
    row.addEventListener(
      "click",
      () => {
        document.body.dataset.pressedAt = String(row.getBoundingClientRect().y);
      },
      { capture: true },
    ),
  );
  await reply.getByText("へんじ 5番").click();
  await expect(page).not.toHaveURL(new RegExp(mine.id));
  const before = await page.evaluate(() => Number(document.body.dataset.pressedAt));
  await page.goBack();
  await expect(reply).toBeVisible();
  const after = (await reply.boundingBox())?.y ?? -9999;
  expect(Math.abs(after - before)).toBeLessThan(3);
  expect(await heightOf()).toBe(first);

  // What is written in it is seen whole at any width, each line filled: seven letters of 15 px in the 110 px it has.
  await field.fill("ながいへんじを書いています。".repeat(2));
  await page.setViewportSize({ width: 300, height: 700 });
  await expect.poll(heightOf).toBeLessThan(first + 3.5 * 24);
  await expect
    .poll(() => field.evaluate((area) => area.scrollHeight - area.clientHeight))
    .toBeLessThanOrEqual(1);
});

test("a list come back to shows what it was put to: the tab of a note, the kinds of the calendar", async ({
  page,
  me,
  request,
}) => {
  const hina = await createAccount(request, "Hina");
  await befriend(request, me, hina);
  await agreeToNotes(request, me);
  await agreeToNotes(request, hina);
  const mine = await writeNote(request, me, "わたしのノート");
  for (let index = 0; index < 12; index++)
    await writeNote(request, hina, `いんよう ${index}番`, { quoteOfId: mine.id });

  await page.goto(`/notes/${mine.id}`);
  const quotes = page.getByRole("tab", { name: /引用/ });
  await quotes.click();
  const quote = page.getByRole("article").filter({ hasText: "いんよう 5番" });
  await quote.evaluate((row) => row.scrollIntoView({ block: "center" }));
  const top = async () => Math.round((await quote.boundingBox())?.y ?? -9999);
  const before = await top();
  await quote.getByText("いんよう 5番").click();
  await expect(page).not.toHaveURL(new RegExp(mine.id));
  // Another note begins at its first tab.
  await expect(quotes).toHaveAttribute("aria-selected", "false");
  await page.goBack();
  await expect(quotes).toHaveAttribute("aria-selected", "true");
  await expect(quote).toBeVisible();
  expect(Math.abs((await top()) - before)).toBeLessThan(3);

  const at = new Date(Date.now() + 3600_000);
  await rpc(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      title: "花火をみる",
      emoji: "🎆",
      time: { startAt: at.toISOString(), timeZone: "Asia/Tokyo" },
      inviteeIds: [me.userId],
    },
    hina,
  );
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(at);
  await page.goto(`/plans/calendar?day=${day}`);
  await page.getByTestId("calendar-kind-plan").click();
  await page.getByTestId("calendar-entry").filter({ hasText: "花火をみる" }).click();
  await expect(page.getByTestId("calendar-kind-plan")).toHaveCount(0);
  await page.goBack();
  await expect(page.getByTestId("calendar-kind-plan")).toHaveAttribute("aria-pressed", "true");
});

test("the comments over a short are open again at the same one after a profile, and closed they stay closed", async ({
  page,
  me,
  request,
}) => {
  const hina = await createAccount(request, "Hina");
  await befriend(request, me, hina);
  await makeVideoChannel(request, hina, "ch");
  const file = makeTestVideo("back", { width: 180, height: 320, seconds: 8 });
  const short = await makeShort(request, hina, file, "ショート");
  for (let index = 0; index < 25; index++)
    await rpc(
      request,
      "tokuly.engagement.v1.CommentService/CreateComment",
      { subject: { type: "SUBJECT_TYPE_SHORT", id: short.id }, text: `コメント ${index}番` },
      hina,
    );

  await page.goto(`/shorts/${short.shortId}`);
  await page.getByRole("button", { name: "コメント" }).first().click();
  const sheet = page.getByTestId("comments-sheet");
  const line = sheet.getByText("コメント 8番");
  await expect(line).toBeAttached();
  await line.evaluate((row) => row.scrollIntoView({ block: "center" }));
  const top = async () => Math.round((await line.boundingBox())?.y ?? -9999);
  await expect(async () => {
    const was = await top();
    await page.waitForTimeout(200);
    expect(await top()).toBe(was);
  }).toPass();
  const before = await top();
  const name = sheet.getByTestId("user-name");
  const near = await name.evaluateAll((all) =>
    all.findIndex((one) => one.getBoundingClientRect().top > innerHeight * 0.5),
  );
  await name.nth(near).click();
  await expect(page).toHaveURL(new RegExp(`/u/${hina.handle}`));
  await expect(sheet).toHaveCount(0);

  await page.goBack();
  await expect(line).toBeVisible();
  expect(Math.abs((await top()) - before)).toBeLessThan(3);
  // Back closes it, as when it was opened; then nothing opens it but a press.
  await page.goBack();
  await expect(sheet).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`/shorts/${short.shortId}`));
  await page.getByRole("button", { name: "コメント" }).first().click();
  await expect(sheet.getByText("コメント 24番")).toBeVisible();
});

test("a list in a dialog is open again where it was read on a phone on its side", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  // With the bars of its browser so little is left that the whole dialog scrolls: a sheet, and a card where it is wide.
  const sides = [
    { width: 568, height: 230 },
    { width: 844, height: 240 },
    { width: 844, height: 390 },
  ];
  const hina = await createAccount(request, "Hina");
  await befriend(request, me, hina);
  await makeVideoChannel(request, hina, "side");
  const file = makeTestVideo("side", { width: 180, height: 320, seconds: 8 });
  const short = await makeShort(request, hina, file, "ショート");
  for (let index = 0; index < 15; index++)
    await rpc(
      request,
      "tokuly.engagement.v1.CommentService/CreateComment",
      { subject: { type: "SUBJECT_TYPE_SHORT", id: short.id }, text: `コメント ${index}番` },
      hina,
    );
  const sheet = page.getByTestId("comments-sheet");
  const line = sheet.getByText("コメント 8番");
  const top = async () => Math.round((await line.boundingBox())?.y ?? -9999);
  const thereAndBack = async () => {
    const name = sheet.getByTestId("user-name");
    const near = await name.evaluateAll((all) =>
      all.findIndex((one) => one.getBoundingClientRect().top > innerHeight * 0.5),
    );
    // The pointer brings it in view; from there it is read.
    await name.nth(near).hover();
    const before = await top();
    await name.nth(near).click();
    await expect(page).toHaveURL(new RegExp(`/u/${hina.handle}`));
    await expect(sheet).toHaveCount(0);
    await page.goBack();
    await expect(line).toBeAttached();
    await stillPage(page);
    return before;
  };
  for (const side of sides) {
    await page.setViewportSize({ width: 390, height: 700 });
    await page.goto(`/shorts/${short.shortId}`);
    await page.getByRole("button", { name: "コメント" }).first().click();
    await expect(line).toBeAttached();
    await page.setViewportSize(side);
    // Open again on its side, it has the form that belongs there.
    await thereAndBack();
    await line.evaluate((row) => row.scrollIntoView({ block: "center" }));
    await stillPage(page);
    const before = await thereAndBack();
    expect(before).toBeGreaterThan(0);
    await expect.poll(async () => Math.abs((await top()) - before)).toBeLessThan(3);
  }
});

test("a talk come back to has the message that was being answered or edited in its box", async ({
  page,
  me,
  request,
}) => {
  const hina = await createAccount(request, "Hina");
  const conversationId = await talkOf(request, me, hina);
  const say = (text: string, who: Account) =>
    rpc(
      request,
      `${CHAT}.MessageService/SendMessage`,
      { conversationId, clientId: crypto.randomUUID(), text },
      who,
    );
  await say("なんじにする？", hina);
  await say("10時で", me);
  await page.goto(`/chat/${conversationId}`);
  const box = page.getByRole("textbox", { name: "メッセージを入力" });
  const message = (text: string) => page.getByTestId("message").filter({ hasText: text });
  const choose = async (text: string, what: string) => {
    await message(text).getByText(text).first().click({ button: "right" });
    await page.getByRole("menuitem", { name: what }).click();
  };
  const thereAndBack = async () => {
    await message("なんじにする？").locator('a[href^="/u/"]').first().click();
    await expect(page).toHaveURL(/\/u\//);
    await page.goBack();
  };

  const reply = page.getByTestId("reply-bar");
  await choose("なんじにする？", "返信");
  await box.fill("11時かな");
  await thereAndBack();
  await expect(reply).toContainText("なんじにする？");
  await expect(box).toHaveValue("11時かな");
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(message("11時かな")).toContainText("なんじにする？");
  await expect(reply).toHaveCount(0);

  const editing = page.getByTestId("editing-bar");
  await choose("10時で", "編集");
  await box.fill("10時半で");
  await thereAndBack();
  await expect(editing).toBeVisible();
  await expect(box).toHaveValue("10時半で");
  await page.getByRole("button", { name: "保存", exact: true }).click();
  await expect(message("10時半で")).toContainText("編集済み");

  // Done with, it is not there again.
  await thereAndBack();
  await expect(message("10時半で")).toBeVisible();
  await expect(reply.or(editing)).toHaveCount(0);
});

test("a story left for a page is on the stage again after back, with the list of who saw it", async ({
  page,
  me,
  request,
}) => {
  // No story goes on by itself.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const hina = await createAccount(request, "Hina");
  await befriend(request, me, hina);
  const post = async (who: Account, title: string, captions: string[]) => {
    const items = [];
    for (const caption of captions)
      items.push({
        assetId: await uploadPicture(request, who, discPicture(title), "ASSET_PURPOSE_STORY"),
        caption,
      });
    const { story } = await rpc<{ story: { id: string } }>(
      request,
      `${STORIES}/CreateStory`,
      { title, items },
      who,
    );
    return story;
  };
  const mine = await post(me, "わたしの日", ["あさ", "よる"]);
  await post(hina, "ひなの日", ["うみ", "やま"]);
  await rpc(request, `${STORIES}/MarkStoryViewed`, { storyId: mine.id }, hina);

  const viewer = page.getByTestId("story-viewer");
  const viewers = page.getByTestId("story-viewers");
  const seenBy = async () => {
    await page.getByTestId("story-views").click();
    await viewers.getByRole("link", { name: new RegExp(hina.handle) }).click();
    await expect(page).toHaveURL(new RegExp(`/u/${hina.handle}$`));
    await expect(viewer).toHaveCount(0);
    await page.goBack();
    await expect(viewers).toContainText(hina.displayName);
  };

  await page.goto("/notes?tab=home");
  await expect(page.getByTestId("day-reel")).toBeVisible();
  await page.getByTestId("day-reel-own").click();
  await expect(viewer.getByText("あさ")).toBeVisible();
  await expect(viewer).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("よる")).toBeVisible();
  await seenBy();
  await expect(viewer.getByText("よる")).toBeAttached();
  // Back closes the list, then the story, and stays on the page.
  await page.goBack();
  await expect(viewers).toHaveCount(0);
  await expect(viewer).toBeVisible();
  await page.goBack();
  await expect(viewer).toHaveCount(0);
  await expect(page).toHaveURL(/\/notes/);

  // A friend's, left for their profile.
  await page.getByTestId("day-reel").click();
  await expect(viewer.getByText("うみ")).toBeVisible();
  await expect(viewer).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("やま")).toBeVisible();
  await viewer.locator(`a[href="/u/${hina.handle}"]`).first().click();
  await expect(page).toHaveURL(new RegExp(`/u/${hina.handle}$`));
  await page.goBack();
  await expect(viewer.getByText("やま")).toBeVisible();
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect(viewer).toHaveCount(0);

  // From its own address too, and that one is where back leads.
  await page.goto(`/stories/${mine.id}`);
  await expect(viewer).toBeVisible();
  await seenBy();
  await expect(page).toHaveURL(new RegExp(`/stories/${mine.id}$`));
});

test("who watches a stream is open again after the page of one of them", async ({
  page,
  server,
  me,
  request,
  browser,
}, testInfo) => {
  test.setTimeout(120_000);
  await createChannel(request, me);
  const stream = await createStream(request, me);
  await goLiveFromEncoder(request, me, stream);
  const hina = await createAccount(request, "Hina");
  const { baseURL, viewport } = testInfo.project.use;
  const theirs = await (await browser.newContext({ baseURL, viewport, locale: "ja-JP" })).newPage();
  await signInAs(theirs, hina);
  await theirs.goto(`/live/${stream.shortId}`);
  await expect(theirs.getByTestId("live-chat")).toBeVisible();

  await page.goto(`/live/${stream.shortId}`);
  const list = page.getByRole("dialog", { name: "いま見ている人" });
  const one = list.getByRole("link", { name: hina.displayName, exact: true });
  await page.getByRole("button", { name: "視聴者" }).click();
  await expect(one).toBeVisible({ timeout: 45_000 });

  // Back before the page of the person came: that page never went, and the list stays as it was.
  let come = () => {};
  const held = new Promise<void>((resolve) => {
    come = resolve;
  });
  await server.route("**/assets/**", async (route) => {
    await held;
    await route.continue().catch(() => {});
  });
  await one.click();
  await expect(page).toHaveURL(new RegExp(`/u/${hina.handle}`));
  await expect(one).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/live/${stream.shortId}`));
  come();
  await server.unroute("**/assets/**");
  await page.waitForTimeout(1000);
  await expect(one).toBeVisible();
  // It has its entry again: the next press closes the list, and the page stays.
  await page.goBack();
  await expect(list).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`/live/${stream.shortId}`));

  await page.getByRole("button", { name: "視聴者" }).click();
  await one.click();
  await expect(page).toHaveURL(new RegExp(`/u/${hina.handle}`));
  await expect(list).toHaveCount(0);
  await page.goBack();
  await expect(one).toBeVisible();
  await page.goBack();
  await expect(list).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`/live/${stream.shortId}`));
  await theirs.context().close();
});

test("back over an open picture in a talk closes the picture and stays in the talk", async ({
  page,
  me,
  request,
}) => {
  const hina = await createAccount(request, "Hina");
  const conversationId = await talkOf(request, me, hina);
  const assetId = await uploadPicture(
    request,
    hina,
    discPicture("umi"),
    "ASSET_PURPOSE_CHAT_IMAGE",
  );
  await rpc(
    request,
    `${CHAT}.MessageService/SendMessage`,
    { conversationId, clientId: crypto.randomUUID(), attachmentAssetIds: [assetId] },
    hina,
  );
  await page.goto("/chat");
  await page.getByTestId("conversation-row").filter({ hasText: hina.displayName }).click();
  await page.getByTestId("message").getByRole("button", { name: "写真をひらく" }).click();
  const viewer = page.getByRole("dialog", { name: "写真・動画ビューア" });
  await expect(viewer).toBeVisible();
  await page.goBack();
  await expect(viewer).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`/chat/${conversationId}`));
  await expect(page.getByTestId("message-list")).toBeVisible();
});

test("signed out, the browser has no note of how far a page was read", async ({ page, me: _ }) => {
  const places = () =>
    page.evaluate(() => {
      const kept: Record<string, Record<string, { scrollY: number }>> = JSON.parse(
        sessionStorage.getItem("tsr-scroll-restoration-v1_3") ?? "{}",
      );
      return Object.values(kept)
        .flatMap((of) => Object.values(of))
        .filter(({ scrollY }) => scrollY > 0);
    });
  // Lower than the page, on a wide screen too.
  await page.setViewportSize({ width: page.viewportSize()?.width ?? 390, height: 500 });
  await page.goto("/settings");
  const signOut = page.getByRole("button", { name: "ログアウト", exact: true }).first();
  await expect(signOut).toBeVisible();
  await page.locator('[data-scroll-restoration-id="page"]').evaluate((scroller) => {
    // The router notes a place as it hears of it, which is in the next frame: a reload before that has none to keep.
    const heard = new Promise((done) =>
      scroller.addEventListener("scroll", () => setTimeout(done, 0), { once: true }),
    );
    scroller.scrollTo({ top: scroller.scrollHeight });
    return heard;
  });
  await page.reload();
  await expect(signOut).toBeVisible();
  expect(await places()).not.toEqual([]);
  await signOut.click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/);
  expect(await places()).toEqual([]);
  // The router writes what it has in memory as the document goes.
  await page.reload();
  expect(await places()).toEqual([]);
});
