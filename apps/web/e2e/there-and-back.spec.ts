import type { APIRequestContext, Page } from "@playwright/test";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  createSharingAccount,
  dragDown,
  expect,
  mapAtRest,
  rpc,
  shareHere,
  test,
} from "./support";
import { makeShort, makeTestVideo, makeVideoChannel } from "./videos";

// Someone goes from the talk or from the map to another page, and comes back: they find it as they
// left it.

const CHAT = "tokuly.chat.v1";
const NOTES = "tokuly.notes.v1.NoteService";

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
    await page.mouse.wheel(0, -400);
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
  await expect(async () => {
    await page.getByTestId("timeline").hover();
    await page.mouse.wheel(0, 500);
    await expect(note).toBeInViewport({ ratio: 1, timeout: 100 });
  }).toPass({ intervals: [100] });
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
