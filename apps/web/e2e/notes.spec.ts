import zlib from "node:zlib";
import { create, fromBinary, fromJson, type JsonValue, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Locator, Page, Route } from "@playwright/test";
import { notes } from "@tokuly/api";
import { keepAsIs } from "./media";
import { pushes } from "./races";
import type { Server } from "./server";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  dragDown,
  expect,
  has,
  make,
  rpc,
  signInAs,
  test,
} from "./support";
import { pullDown } from "./viewers";

// Several tests post through the UI, upload a picture, or wait for a realtime push.
test.describe.configure({ timeout: 90_000 });

const NOTES = "tokuly.notes.v1.NoteService";
const ACTIVITY = "tokuly.feed.v1.ActivityService";

interface NoteJson {
  id: string;
  text: string;
}

const tag = () => `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * The dev server reports its own hiccups (a proxied connection reset when
 * some other browser closed) as an overlay on every open page, and the
 * overlay swallows the next click. It says nothing about the app: remove it
 * whenever it is in the way.
 */
async function dismissDevServerOverlay(page: Page): Promise<void> {
  await page.addLocatorHandler(page.locator("vite-error-overlay"), async (overlay) => {
    await overlay.evaluate((element) => element.remove());
  });
}

test.beforeEach(async ({ page }) => dismissDevServerOverlay(page));

/** Agrees to the posting rules as `account`, so its notes can be posted through the API. */
async function agree(request: APIRequestContext, account: Account): Promise<void> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, account);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, account);
}

async function post(
  request: APIRequestContext,
  account: Account,
  body: Record<string, unknown>,
): Promise<NoteJson> {
  // Public unless the test says otherwise: a new account's notes go to its followers.
  const note = { visibility: "VISIBILITY_PUBLIC", ...body };
  return (await rpc<{ note: NoteJson }>(request, `${NOTES}/CreateNote`, note, account)).note;
}

/** A friend of `me` who has agreed to the rules. */
async function friendOf(
  request: APIRequestContext,
  me: Account,
  name = "friend",
): Promise<Account> {
  const friend = await createAccount(request, name);
  await befriend(request, me, friend);
  await agree(request, friend);
  return friend;
}

/** The card of the note whose text contains `text`. */
const card = (page: Page, text: string): Locator =>
  page.locator('[data-testid="note"]', { hasText: text });
/** The card of one note by ID (the note a page is about, or a row). */
const cardById = (page: Page, noteId: string): Locator =>
  page.locator(`[data-testid="note"][data-note-id="${noteId}"]`);
const action = (scope: Locator, name: string): Locator =>
  scope.getByRole("button", { name, exact: true });

/** A plain PNG picture. */
function picture(
  name: string,
  [red, green, blue]: [number, number, number],
  width = 320,
  height = 240,
) {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body) >>> 0, body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  const row = Buffer.concat([
    Buffer.from([0]),
    Buffer.alloc(width * 3, Buffer.from([red, green, blue])),
  ]);
  const pixels = Buffer.concat(Array.from({ length: height }, () => row));
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return {
    name,
    mimeType: "image/png",
    buffer: Buffer.concat([
      signature,
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(pixels)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  };
}

const openComposer = (page: Page) => make(page, "ノートを書く");
const composer = (page: Page) => page.getByTestId("composer");

/** How much higher each note of the page is than when it was first drawn, from now on, by its ID. */
async function growthOfNotes(page: Page): Promise<() => Promise<Record<string, number>>> {
  await page.addInitScript(() => {
    const first = new Map<string, number>();
    const grown: Record<string, number> = {};
    Object.assign(window, { grown });
    const look = () => {
      for (const note of document.querySelectorAll<HTMLElement>("[data-note-id]")) {
        const id = note.dataset.noteId!;
        if (!first.has(id)) first.set(id, note.offsetHeight);
        grown[id] = note.offsetHeight - first.get(id)!;
      }
      requestAnimationFrame(look);
    };
    look();
  });
  return () => page.evaluate(() => (window as unknown as { grown: Record<string, number> }).grown);
}

for (const width of [360, 1280])
  test(`a list of notes has its height before the reactions to them are read (${width} px)`, async ({
    page,
    request,
    me,
    server,
  }) => {
    const friend = await friendOf(request, me);
    const written: NoteJson[] = [];
    for (let nth = 1; nth <= 3; nth++)
      written.push(await post(request, friend, { text: `ことば ${nth}` }));
    const replied = await post(request, friend, { text: "へんじ", replyToId: written[0]!.id });
    for (const { id } of [...written, replied])
      await rpc(
        request,
        "tokuly.engagement.v1.ReactionService/SetReaction",
        {
          subject: { type: "SUBJECT_TYPE_NOTE", id },
          reaction: { kind: "REACTION_KIND_EMOJI", emoji: "🎉" },
        },
        me,
      );
    await page.setViewportSize({ width, height: 800 });
    const growth = await growthOfNotes(page);
    // Their answer is on its way for longer than that of the notes.
    await server.route("**/EngagementService/BatchGetEngagement", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });
    for (const [path, shown] of [
      [`/u/${friend.handle}?tab=notes`, written],
      [`/notes/${written[0]!.id}`, [written[0]!, replied]],
    ] as const) {
      await page.goto(path);
      for (const { id } of shown)
        await expect(
          page.locator(`[data-note-id="${id}"]`).getByRole("button", { name: /🎉/ }).first(),
        ).toBeVisible();
      expect(Object.values(await growth()).filter((by) => by !== 0)).toEqual([]);
    }
  });

test("the rules are agreed to before the first note, which then lands in the timeline", async ({
  page,
  me,
  request,
}) => {
  await page.goto("/notes?tab=home");
  await openComposer(page);

  // Nothing can be written before the rules were read and agreed to.
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "ノートのルール" })).toBeVisible();
  await expect(page.getByTestId("note-rules").getByRole("listitem")).not.toHaveCount(0);
  await expect(composer(page)).toHaveCount(0);
  await dialog.getByRole("button", { name: "同意してはじめる" }).click();

  const text = `e2e はじめてのノート ${tag()}`;
  await composer(page).getByRole("textbox", { name: "今何してる？" }).fill(text);
  await dialog.getByRole("button", { name: "ノートする" }).click();

  await expect(page.getByText("ノートしたよ！", { exact: true })).toBeVisible();
  await expect(card(page, text)).toBeVisible();
  const rules = await rpc<{ agreed?: boolean }>(request, `${NOTES}/GetNoteRules`, {}, me);
  expect(rules.agreed).toBe(true);

  // The second time the composer opens straight away.
  await openComposer(page);
  await expect(composer(page)).toBeVisible();
});

test("a friend's notes arrive in an open home timeline", async ({
  page,
  me,
  request,
}, testInfo) => {
  const friend = await friendOf(request, me);
  const first = `e2e さいしょ ${tag()}`;
  await post(request, friend, { text: first });

  await page.goto("/notes?tab=home");
  await expect(card(page, first)).toBeVisible();

  // Live: a note the realtime connection announces (here through its mention) waits behind a word of its own, also
  // at the very top of the list: what is being read there does not move.
  const top = async () => (await card(page, first).boundingBox())?.y;
  const before = await top();
  const live = `e2e ライブ ${tag()}`;
  await post(request, friend, { text: `${live} @${me.handle}` });
  const word = page.getByRole("button", { name: "新しいノート 1件" });
  await expect(word).toBeVisible({ timeout: 30_000 });
  await expect(card(page, live)).toHaveCount(0);
  expect(await top()).toBe(before);
  await atRest(word);
  const at = await word.boundingBox();
  expect((at?.y ?? 0) + (at?.height ?? 0)).toBeLessThanOrEqual(before ?? 0);
  await word.click();
  await expect(card(page, live)).toBeInViewport();
  await expect(word).toHaveCount(0);
  await expect(card(page, live).getByRole("link", { name: `@${me.handle}` })).toHaveAttribute(
    "href",
    `/u/${me.handle}`,
  );

  // A note nothing announced is there after a refresh.
  const quiet = `e2e しずかに ${tag()}`;
  await post(request, friend, { text: quiet });
  await page.getByRole("button", { name: "更新する" }).click();
  await expect(card(page, quiet)).toBeVisible();
  // Newest first.
  await expect(page.getByTestId("note").first()).toContainText(quiet);

  // On a phone, a finger pulling the timeline down from its top refreshes it too.
  if (testInfo.project.name === "phone" && has(page, "finger")) {
    const pulled = `e2e ひっぱる ${tag()}`;
    await post(request, friend, { text: pulled });
    await dragDown(page, page.getByTestId("note").first(), 220);
    await expect(card(page, pulled)).toBeVisible();
  }
});

test("new notes wait behind a pill while the reader is further down", async ({
  page,
  me,
  request,
}) => {
  const friend = await friendOf(request, me);
  for (let index = 0; index < 12; index++)
    await post(request, friend, { text: `e2e ならび ${index} ${tag()}\n\n\n.` });

  await page.goto("/notes?tab=home");
  await expect(card(page, "e2e ならび 11")).toBeVisible();
  await page.getByTestId("notes-scroller").evaluate((element) => element.scrollTo({ top: 1200 }));

  const fresh = `e2e あたらしい ${tag()}`;
  await post(request, friend, { text: `${fresh} @${me.handle}` });
  const pill = page.getByRole("button", { name: /新しいノート 1件/ });
  await expect(pill).toBeVisible({ timeout: 30_000 });
  await expect(card(page, fresh)).toHaveCount(0);

  await pill.click();
  await expect(card(page, fresh)).toBeVisible();
  await expect(pill).toHaveCount(0);
});

test("an ex-friend's notes do not come back with a page read before the friendship ended", async ({
  page,
  me,
  request,
  server,
}) => {
  const friend = await friendOf(request, me);
  await agree(request, me);
  const friendsOnly = (text: string) =>
    post(request, friend, { text, visibility: "VISIBILITY_FRIENDS" });
  const before = `e2e まえから ${tag()}`;
  await friendsOnly(before);
  await page.goto("/notes?tab=home");
  await expect(card(page, before)).toBeVisible();
  // The realtime connection is up once a note it announces (through its mention) is said to be there.
  const announced = `e2e つながった ${tag()}`;
  await friendsOnly(`${announced} @${me.handle}`);
  await page.getByRole("button", { name: "新しいノート 1件" }).click({ timeout: 30_000 });
  await expect(card(page, announced)).toBeVisible();

  const later = `e2e あとから ${tag()}`;
  await friendsOnly(later);
  const mine = `e2e じぶんの ${tag()}`;
  await post(request, me, { text: mine });
  // The next look at the timeline is answered now, while they are still friends, and lands later.
  let answered = () => {};
  const read = new Promise<void>((resolve) => (answered = resolve));
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  let looks = 0;
  await server.route(`**/api/${NOTES}/GetHomeTimeline`, async (route) => {
    if (looks++ > 0) {
      await released;
      return route.continue();
    }
    const response = await route.fetch();
    answered();
    await released;
    await route.fulfill({ response });
  });
  await page.getByRole("button", { name: "更新する" }).click();
  await read;

  await rpc(request, "tokuly.social.v1.FriendService/RemoveFriend", { userId: me.userId }, friend);
  await expect(card(page, before)).toHaveCount(0, { timeout: 30_000 });
  release();
  // The look is in: what it read of my own is on top, and nothing of theirs came back with it.
  await expect(card(page, mine)).toBeVisible();
  for (const text of [before, announced, later]) await expect(card(page, text)).toHaveCount(0);
});

/**
 * Stands between the page and the realtime gateway and holds back the first
 * frame that asks for a note's topic, with everything the page sends after
 * it, until `release()`. Until then the gateway does not have the
 * subscription: what happens to the notes meanwhile never reaches the page.
 * The page is kept on WebSocket, which Playwright can stand in.
 */
async function holdNoteTopics(page: Page) {
  const needle = Buffer.from("subject:3:");
  let holding = true;
  const held: (() => void)[] = [];
  await page.addInitScript(() => {
    Reflect.deleteProperty(globalThis, "WebTransport");
  });
  await page.routeWebSocket(/\/rt\/ws/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((message) => {
      const bytes = typeof message === "string" ? Buffer.from(message) : message;
      if (holding && (held.length > 0 || bytes.includes(needle)))
        held.push(() => server.send(message));
      else server.send(message);
    });
    server.onMessage((message) => ws.send(message));
  });
  return {
    asked: () => held.length > 0,
    release() {
      holding = false;
      for (const send of held.splice(0)) send();
    },
  };
}

test("a note edited or deleted before its card followed it shows as it is now", async ({
  page,
  me,
  request,
}) => {
  const friend = await friendOf(request, me);
  const edited = await post(request, friend, { text: `e2e なおす前 ${tag()}` });
  const deleted = await post(request, friend, { text: `e2e けされる ${tag()}` });
  const topics = await holdNoteTopics(page);
  await page.goto("/notes?tab=home");
  await expect(cardById(page, edited.id)).toBeVisible();
  await expect(cardById(page, deleted.id)).toBeVisible();
  await expect.poll(topics.asked).toBe(true);

  // Both change while the cards' topics are not in effect yet: nothing is pushed to the page.
  const fixed = `e2e なおした ${tag()}`;
  await rpc(request, `${NOTES}/EditNote`, { noteId: edited.id, text: fixed }, friend);
  await rpc(request, `${NOTES}/DeleteNote`, { noteId: deleted.id }, friend);
  topics.release();
  await expect(cardById(page, edited.id)).toContainText(fixed);
  await expect(cardById(page, deleted.id)).toHaveCount(0);
});

test("the notes open on what friends wrote, under their stories, and one's own new note is there at once", async ({
  page,
  me,
  request,
}) => {
  const friend = await friendOf(request, me);
  await agree(request, me);
  const text = `e2e ともだちのノート ${tag()}`;
  const note = await post(request, friend, { text });
  // More than a screen of notes, to have somewhere to scroll.
  for (let index = 0; index < 8; index++)
    await post(request, friend, { text: `e2e ながいノート ${index}\n\n\n\n${tag()}` });

  await page.goto("/notes");
  await expect(page.getByRole("tablist").first().getByRole("tab")).toHaveText([
    "ともだち",
    "フォロー中",
    "みんな",
    "メンション",
  ]);
  await expect(page.getByRole("tab", { name: "ともだち" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByTestId("day-row")).toBeVisible();
  await expect(page.getByTestId("timeline").getByTestId("note").first()).toBeVisible();

  // An address from when there was a fifth tab opens on the first.
  await page.goto("/notes?tab=feed");
  await expect(page.getByRole("tab", { name: "ともだち" })).toHaveAttribute(
    "aria-selected",
    "true",
  );

  // Written from down the list, on both tabs that hold one's own notes: the list shows it on top.
  for (const tab of ["ともだち", "フォロー中"]) {
    await page.getByRole("tab", { name: tab }).click();
    await expect(page.getByTestId("timeline").getByTestId("note").first()).toBeVisible();
    await page.getByTestId("timeline").hover();
    await page.mouse.wheel(0, 900);
    const mine = `e2e じぶんの ${tab} ${tag()}`;
    await openComposer(page);
    await composer(page).getByRole("textbox", { name: "今何してる？" }).fill(mine);
    await page.getByRole("dialog").getByRole("button", { name: "ノートする" }).click();
    await expect(page.getByTestId("timeline").getByTestId("note").first()).toContainText(mine);
    await expect(card(page, mine)).toBeInViewport();
  }

  // Everyone's public notes, and nothing but notes.
  await page.getByRole("tab", { name: "みんな" }).click();
  await expect(page).toHaveURL(/tab=global/);
  await expect(page.getByTestId("timeline").getByTestId("note").first()).toBeVisible();
  // The friend's public note is one of them. The global timeline is shared with every test
  // running at the same time, and a burst of their notes can push this one past the first page
  // the tab shows: it is looked for in the timeline itself, page by page.
  expect(await inGlobalTimeline(request, me, note.id)).toBe(true);
});

for (const [width, height] of [
  [360, 740],
  [1280, 800],
] as const)
  test(`the word for new notes stands over those that are talked about, and leads past them, ${width} wide`, async ({
    page,
    me,
    request,
    server,
  }) => {
    await page.setViewportSize({ width, height });
    await agree(request, me);
    const friend = await friendOf(request, me);
    const write = (text: string) => post(request, friend, { text: `${text} ${tag()}` });
    // What is talked about is counted now and then, over everybody's notes: answered here.
    const talked: notes.Note[] = [];
    for (let i = 0; i < 5; i++)
      talked.push(
        fromJson(notes.NoteSchema, (await write(`e2e 話題${i}`)) as unknown as JsonValue),
      );
    for (let i = 0; i < 8; i++) await write(`e2e まえ${i}`);
    const answer = create(notes.ListTrendingNotesResponseSchema, { notes: talked });
    await server.route(`**/api/${NOTES}/ListTrendingNotes`, (route) =>
      route.fulfill({
        contentType: "application/proto",
        body: Buffer.from(toBinary(notes.ListTrendingNotesResponseSchema, answer)),
      }),
    );
    await page.clock.install();
    await page.goto("/notes?tab=global");
    const own = page.getByTestId("timeline").getByTestId("note");
    await expect(own.first()).toBeVisible();

    // Another tab is read for a while: what was written meanwhile waits behind the word.
    await page.getByRole("tab", { name: "フォロー中" }).click();
    await expect(page.getByTestId("trending-notes")).toHaveCount(0);
    await page.clock.fastForward("00:31");
    await write("e2e いまの");
    // One's own, from another device, is shown the same way.
    await post(request, me, { text: `e2e じぶんの ${tag()}` });
    await page.getByRole("tab", { name: "みんな" }).click();
    const word = page.getByTestId("timeline-new");
    await expect(word).toBeInViewport({ ratio: 1 });
    const first = page.getByTestId("trending-notes").getByTestId("note").first();
    await atRest(word);
    const over = await word.boundingBox();
    expect(over!.y + over!.height).toBeLessThanOrEqual((await first.boundingBox())!.y);
    // It stays in view among them.
    await page.getByTestId("trending-notes").hover();
    await page.mouse.wheel(0, 400);
    await expect(first).not.toBeInViewport();
    await expect(word).toBeInViewport({ ratio: 1 });
    const stuck = (await word.boundingBox())!;

    await word.click();
    await expect(word).toHaveCount(0);
    // The newest begins right under where the word was.
    await expect
      .poll(async () => (await own.first().boundingBox())!.y - stuck.y - stuck.height)
      .toBeCloseTo(8, 0);
  });

/** Everyone's timeline as if nobody but `people` wrote: what other tests post would have the word come for theirs. */
async function onlyOf(server: Server, people: Account[]): Promise<void> {
  const ids = people.map(({ userId }) => userId);
  await server.route(`**/api/${NOTES}/GetGlobalTimeline`, async (route) => {
    const ask = create(notes.GetGlobalTimelineRequestSchema, { page: { limit: 50 } });
    const postData = Buffer.from(toBinary(notes.GetGlobalTimelineRequestSchema, ask));
    const response = await route.fetch({ postData });
    const answer = fromBinary(notes.GetGlobalTimelineResponseSchema, await response.body());
    answer.page = undefined;
    answer.entries = answer.entries.filter(({ note }) => ids.includes(note?.author?.id ?? ""));
    const body = Buffer.from(toBinary(notes.GetGlobalTimelineResponseSchema, answer));
    await route.fulfill({ contentType: "application/proto", body });
  });
}

test("everyone's timeline says that new notes wait while it is being read", async ({
  page,
  server,
  me,
  request,
}) => {
  await agree(request, me);
  const friend = await friendOf(request, me);
  await post(request, friend, { text: `e2e まえ ${tag()}` });
  await onlyOf(server, [me, friend]);
  await page.goto("/notes?tab=global");
  const own = page.getByTestId("timeline").getByTestId("note");
  await expect(own.first()).toBeVisible();

  // No event tells of a note of somebody's. The notification that comes with this one has every
  // timeline on screen look, whoever wrote what is in it.
  const words = `e2e いまの ${tag()}`;
  const mine = `e2e じぶんの ${tag()}`;
  await post(request, me, { text: mine });
  await post(request, friend, { text: `@${me.handle} ${words}` });
  const word = page.getByTestId("timeline-new");
  await expect(word).toBeInViewport({ ratio: 1 });
  // One's own, written elsewhere, waits for nobody.
  await expect(own.first()).toContainText(mine);
  await expect(card(page, words)).toHaveCount(0);
  await word.click();
  await expect(card(page, words)).toBeVisible();
});

test("a note of one's own from another device comes on top, and moves nothing for who reads further down", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  const friend = await friendOf(request, me);
  const write = (text: string) => post(request, friend, { text, visibility: "VISIBILITY_FRIENDS" });
  for (let i = 0; i < 14; i++) await write(`e2e まえ${i} ${tag()}`);
  await page.goto("/notes");
  const read = card(page, "e2e まえ5 ");
  await page.getByTestId("timeline").hover();
  await expect(async () => {
    await page.mouse.wheel(0, 300);
    await expect(read).toBeInViewport({ ratio: 1, timeout: 500 });
  }).toPass();
  await atRest(read);
  const before = (await read.boundingBox())!;

  const mine = `e2e じぶんの ${tag()}`;
  await post(request, me, { text: mine });
  // The notification has the timeline look.
  await post(request, friend, { text: `@${me.handle} e2e いまの` });
  const word = page.getByTestId("timeline-new");
  await expect(word).toBeInViewport({ ratio: 1 });
  await atRest(word);
  expect((await read.boundingBox())!.y).toBeCloseTo(before.y, 0);
  await expect(card(page, mine)).not.toBeInViewport();

  await word.click();
  await expect(card(page, "e2e いまの")).toBeInViewport({ ratio: 1 });
  await expect(card(page, mine)).toBeInViewport();
});

/** Whether the global timeline holds `noteId`, reading it from the newest note back. */
async function inGlobalTimeline(
  request: APIRequestContext,
  as: Account,
  noteId: string,
): Promise<boolean> {
  let cursor = "";
  for (let pages = 0; pages < 20; pages++) {
    const { entries = [], page } = await rpc<{
      entries?: { note?: { id: string } }[];
      page?: { nextCursor?: string };
    }>(request, `${NOTES}/GetGlobalTimeline`, { page: { cursor, limit: 50 } }, as);
    if (entries.some((entry) => entry.note?.id === noteId)) return true;
    cursor = page?.nextCursor ?? "";
    if (!cursor) return false;
  }
  return false;
}

// #1171: the card reads its note again once its topic is in effect. When that read starts after
// the tap and before the like is written, it brings the note back unliked; the like's answer has
// the last word. Made to happen here: the topic waits for the tap, the like for the read.
test("a like stays on when the card reads its note again in between", async ({
  page,
  server,
  me,
  request,
}) => {
  await agree(request, me);
  const friend = await friendOf(request, me);
  const note = await post(request, friend, { text: `e2e 読み直し ${tag()}` });
  let openRealtime = () => {};
  const realtime = new Promise<void>((resolve) => (openRealtime = resolve));
  await server.route("**/*.RealtimeService/GetEndpoints", async (route) => {
    await realtime;
    await route.continue();
  });
  let readDone = () => {};
  const read = new Promise<void>((resolve) => (readDone = resolve));
  await server.route(`**/*.NoteService/LikeNote`, async (route) => {
    await read;
    await route.continue();
  });

  await page.goto(`/notes/${note.id}`);
  const like = action(cardById(page, note.id), "いいね");
  const likeSent = page.waitForRequest(/NoteService\/LikeNote/);
  await like.click();
  await likeSent;
  const reread = page.waitForResponse(/NoteService\/BatchGetNotes/);
  openRealtime();
  await reread;
  readDone();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await expect(like).toHaveText("1");
});

test("a block takes that person out of the numbers of a note on the timeline, and moves nothing", async ({
  page,
  me,
  request,
}) => {
  const friend = await friendOf(request, me);
  const other = await createAccount(request, "other");
  await agree(request, other);
  const note = await post(request, friend, { text: `かぞえるノート ${tag()}` });
  await post(request, friend, { text: `うえのノート ${tag()}` });
  await post(request, other, { text: "ブロックされるへんじ", replyToId: note.id });
  await rpc(request, `${NOTES}/LikeNote`, { noteId: note.id }, other);

  const connected = await pushes(page);
  await page.goto("/notes");
  const shown = cardById(page, note.id);
  const like = action(shown, "いいね");
  const reply = action(shown, "返信する");
  await expect(like).toHaveText("1");
  await expect(reply).toHaveText("1");
  await expect.poll(connected, { timeout: 20_000 }).toBeGreaterThan(0);
  const before = await shown.boundingBox();

  // From another device: this one hears of it.
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: other.userId }, me);
  await expect(like).toHaveText("");
  await expect(reply).toHaveText("");
  expect(await shown.boundingBox()).toEqual(before);
});

test("likes, renotes, quotes and replies move the counters, live for everyone looking", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  const friend = await friendOf(request, me);
  const other = await friendOf(request, me, "other");
  const text = `e2e カウンター ${tag()}`;
  const note = await post(request, friend, { text });

  await page.goto(`/notes/${note.id}`);
  const focus = cardById(page, note.id);
  await expect(focus).toContainText(text);

  // Like: at once, with the count.
  const like = action(focus, "いいね");
  await like.click();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await expect(like).toHaveText("1");

  // Someone else likes it: the number moves without a reload.
  await expect(async () => {
    await rpc(request, `${NOTES}/UnlikeNote`, { noteId: note.id }, other);
    await rpc(request, `${NOTES}/LikeNote`, { noteId: note.id }, other);
    await expect(like).toHaveText("2", { timeout: 4_000 });
  }).toPass({ timeout: 30_000 });
  await page.getByRole("button", { name: /2\s*いいね/ }).click();
  await expect(page.getByTestId("likers").getByText(`@${other.handle}`)).toBeVisible();
  await page.keyboard.press("Escape");

  // Renote, and take it back.
  const renote = action(focus, "リノート");
  await renote.click();
  await page.getByRole("menuitem", { name: "リノートする" }).click();
  await expect(page.getByText("リノートしたよ！")).toBeVisible();
  await expect(renote).toHaveAttribute("aria-pressed", "true");
  await expect(renote).toHaveText("1");
  await renote.click();
  await page.getByRole("menuitem", { name: "リノートを取り消す" }).click();
  await expect(renote).toHaveAttribute("aria-pressed", "false");

  // Quote: the composer shows the note being quoted; the quote is then listed on the note's page.
  const quote = `e2e 引用するよ ${tag()}`;
  await renote.click();
  await page.getByRole("menuitem", { name: "引用する" }).click();
  await expect(composer(page)).toContainText(text);
  await composer(page).getByRole("textbox").fill(quote);
  await page.getByRole("dialog").getByRole("button", { name: "ノートする" }).click();
  await expect(page.getByText("ノートしたよ！", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "引用 1" }).click();
  const quoted = page.getByTestId("quotes").locator('[data-testid="note"]', { hasText: quote });
  await expect(quoted.getByTestId("quote")).toContainText(text);

  // Reply from the box under the note.
  const reply = `e2e 返信だよ ${tag()}`;
  await page.getByTestId("reply-box").getByRole("textbox").fill(reply);
  await page.getByRole("button", { name: "返信を送る" }).click();
  await expect(page.getByText("返信したよ！")).toBeVisible();
  await page.getByRole("tab", { name: "返信 1" }).click();
  await expect(
    page.getByTestId("replies").locator('[data-testid="note"]', { hasText: reply }),
  ).toBeVisible();
  await expect(action(focus, "返信する")).toHaveText("1");

  const counters = (
    await rpc<{ note: { counters: Record<string, string> } }>(
      request,
      `${NOTES}/GetNote`,
      { noteId: note.id },
      me,
    )
  ).note.counters;
  expect(counters).toMatchObject({ likeCount: "2", quoteCount: "1", replyCount: "1" });
});

test("a note is deleted from its menu", async ({ page, me, request }) => {
  await agree(request, me);
  const text = `e2e けすノート ${tag()}`;
  const note = await post(request, me, { text });

  await page.goto("/notes?tab=home");
  await expect(card(page, text)).toBeVisible();
  await card(page, text).getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "削除する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();

  await expect(page.getByText("ノートを削除したよ")).toBeVisible();
  await expect(card(page, text)).toHaveCount(0);
  await expect(rpc(request, `${NOTES}/GetNote`, { noteId: note.id }, me)).rejects.toThrow(
    /NOTE_NOT_FOUND/,
  );

  // Its own page says that it is gone.
  await page.goto(`/notes/${note.id}`);
  await expect(page.getByTestId("gone")).toBeVisible();
});

test("a hashtag opens its page", async ({ page, me, request }) => {
  const friend = await friendOf(request, me);
  const hashtag = `e2eタグ${tag()}`;
  const text = `e2e ハッシュタグつき ${tag()}`;
  await post(request, friend, { text: `${text} #${hashtag}` });

  await page.goto("/notes?tab=home");
  await card(page, text)
    .getByRole("link", { name: `#${hashtag}` })
    .click();
  await expect(page).toHaveURL(new RegExp(`/tag/${encodeURIComponent(hashtag)}$`));
  await expect(page.getByRole("heading", { name: `#${hashtag}` })).toBeVisible();
  // Said once: the header says what kind of page it is.
  await expect(page.getByRole("heading", { name: "ハッシュタグ", exact: true })).toBeVisible();
  await expect(page.getByText("1件のノート")).toBeVisible();
  await expect(card(page, text)).toBeVisible();

  // The address the server uses for hashtags (search results) leads to the same page.
  await page.goto(`/notes/tags/${encodeURIComponent(hashtag)}`);
  await expect(page).toHaveURL(new RegExp(`/tag/${encodeURIComponent(hashtag)}$`));
  await expect(card(page, text)).toBeVisible();
});

test("a note carries a picture, which opens full screen", async ({
  page,
  me,
  request,
}, testInfo) => {
  await agree(request, me);
  await page.goto("/notes?tab=home");
  await openComposer(page);

  await page.getByTestId("note-files").setInputFiles(picture("sora.png", [79, 195, 255]));
  await keepAsIs(page);
  await expect(page.locator('[data-testid="upload"][data-status="ready"]')).toBeVisible({
    timeout: 60_000,
  });
  const text = `e2e 写真つき ${tag()}`;
  await composer(page).getByRole("textbox", { name: "今何してる？" }).fill(text);
  await page.getByRole("dialog").getByRole("button", { name: "ノートする" }).click();
  await expect(page.getByText("ノートしたよ！", { exact: true })).toBeVisible();

  const posted = card(page, text);
  const open = posted.getByRole("button", { name: /写真を開く/ });
  await expect(open.locator("img")).toBeVisible();
  await open.click();
  await expect(page.getByTestId("media-viewer").locator("img")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("media-viewer")).toHaveCount(0);
  // Back closes the viewer and stays on the page; on a phone, so does dragging it down.
  const viewer = page.getByTestId("media-viewer");
  const url = page.url();
  await open.click();
  await expect(viewer.getByRole("button", { name: "閉じる" })).toBeVisible();
  await page.goBack();
  await expect(viewer).toHaveCount(0);
  expect(page.url()).toBe(url);
  if (testInfo.project.name === "phone" && has(page, "finger")) {
    await open.click();
    await expect(viewer.getByRole("button", { name: "閉じる" })).toBeVisible();
    await pullDown(page, viewer);
  }
});

test("a draft kept on the server is gone on with, with all it had, and is no draft once posted", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  const text = `e2e つづき ${tag()}`;
  await page.goto("/notes?tab=home");
  await openComposer(page);
  await page.getByTestId("note-files").setInputFiles(picture("tsuzuki.png", [120, 90, 255]));
  await keepAsIs(page);
  const upload = page.getByTestId("upload");
  await expect(upload).toHaveAttribute("data-status", "ready", { timeout: 60_000 });
  const words = composer(page).getByRole("textbox", { name: "今何してる？" });
  const dialog = page.getByRole("dialog");
  await words.fill(text);
  await composer(page).getByRole("button", { name: "アンケート" }).click();
  await page.getByLabel("選択肢1").fill("海");
  await page.getByLabel("選択肢2").fill("山");
  await dialog.getByRole("button", { name: "下書き", exact: true }).click();
  await expect(dialog).toHaveCount(0);

  await page.goto("/notes/drafts");
  const draft = page.getByTestId("draft");
  await expect(draft).toContainText("アンケート");
  await draft.getByRole("button", { name: text }).click();
  await expect(words).toHaveValue(text);
  await expect(upload).toHaveAttribute("data-status", "ready");
  await expect(page.getByLabel("選択肢2")).toHaveValue("山");
  // Nothing was changed: it closes without a question, and stays as it was.
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await draft.getByRole("button", { name: text }).click();

  // Kept again in its own place, not as a second one.
  await words.fill(`${text} その2`);
  await dialog.getByRole("button", { name: "下書き", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(draft).toHaveCount(1);
  await expect(draft).toContainText("その2");

  await draft.getByRole("button", { name: `${text} その2` }).click();
  await dialog.getByRole("button", { name: "ノートする" }).click();
  await expect(page.getByText("ノートしたよ！", { exact: true })).toBeVisible();
  await expect(draft).toHaveCount(0);
  await page.goto("/notes?tab=home");
  const posted = card(page, text);
  await expect(posted.getByRole("button", { name: /写真を開く/ })).toBeVisible();
  await expect(posted).toContainText("山");
});

test("a picture whose upload fails stays in the note until it is sent again or taken out", async ({
  page,
  server,
  me,
  request,
}) => {
  await agree(request, me);
  await page.goto("/notes?tab=home");
  await openComposer(page);
  const dialog = page.getByRole("dialog");
  await composer(page)
    .getByRole("textbox", { name: "今何してる？" })
    .fill(`e2e 届かない写真 ${tag()}`);

  // The object store cannot be reached: the page's own server and the API can.
  const isUpload = (route: Route) => route.request().method() === "PUT";
  await server.route("**", (route) => (isUpload(route) ? route.abort() : route.fallback()));
  await page.getByTestId("note-files").setInputFiles(picture("todokanai.png", [255, 120, 80]));
  await keepAsIs(page);
  const upload = page.getByTestId("upload");
  await expect(upload).toHaveAttribute("data-status", "failed");
  const post = dialog.getByRole("button", { name: "ノートする" });
  await expect(post).toBeDisabled();
  // Still not: the reason passes, the picture stays.
  const again = upload.getByRole("button", { name: /アップロードできなかったよ/ });
  await again.click();
  await expect(upload).toHaveAttribute("data-status", "failed");

  await upload.getByRole("button", { name: "はずす" }).click();
  await expect(upload).toHaveCount(0);
  await expect(post).toBeEnabled();
  await page.getByTestId("note-files").setInputFiles(picture("todoku.png", [80, 200, 120]));
  await keepAsIs(page);
  await expect(upload).toHaveAttribute("data-status", "failed");
  await server.unroute("**");
  await again.click();
  await expect(upload).toHaveAttribute("data-status", "ready", { timeout: 60_000 });
  await post.click();
  await expect(page.getByText("ノートしたよ！", { exact: true })).toBeVisible();
});

test("the composer completes hashtags and keeps an unfinished note as a draft", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  const friend = await friendOf(request, me);
  // A prefix of its own, so no other run's hashtag is offered first.
  const prefix = `e2e${tag()}`;
  const hashtag = `${prefix}ほかん`;
  await post(request, friend, { text: `#${hashtag}` });

  await page.goto("/notes?tab=home");
  // The keyboard shortcut works once the page is up.
  await expect(page.getByTestId("notes-scroller")).toBeVisible();
  await page.keyboard.press("n");
  const field = composer(page).getByRole("textbox", { name: "今何してる？" });
  await field.pressSequentially(`たべた #${prefix}`);
  const option = page.getByRole("option", { name: new RegExp(`#${hashtag}`) });
  await expect(option).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(field).toHaveValue(`たべた #${hashtag} `);

  // Closing keeps the text; it is back the next time, and can be thrown away.
  await page.getByRole("dialog").getByRole("button", { name: "閉じる", exact: true }).click();
  await expect(page.getByText("下書きに保存したよ")).toBeVisible();
  await openComposer(page);
  await expect(composer(page).getByRole("textbox", { name: "今何してる？" })).toHaveValue(
    `たべた #${hashtag} `,
  );
  await page.getByRole("button", { name: "すてる" }).click();
  await expect(composer(page).getByRole("textbox", { name: "今何してる？" })).toHaveValue("");
});

test("a note is pinned to the profile and its audience changed", async ({ page, me, request }) => {
  await agree(request, me);
  const pinned = `e2e 固定するノート ${tag()}`;
  await post(request, me, { text: pinned });
  await post(request, me, { text: `e2e あとのノート ${tag()}` });

  await page.goto(`/u/${me.handle}`);
  await card(page, pinned).getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "プロフィールに固定" }).click();
  await expect(page.getByText("プロフィールに固定したよ！")).toBeVisible();
  // The pinned note leads the profile, marked as such.
  await expect(page.getByTestId("note").first()).toContainText(pinned);
  await expect(page.getByTestId("note").first()).toContainText("固定されたノート");

  await card(page, pinned).getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "見られる人を変える" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: /^ともだち/ }).click();
  await dialog.getByRole("button", { name: "変更する" }).click();
  await expect(page.getByText("見られる人を変えたよ")).toBeVisible();
  await expect(card(page, pinned).getByRole("img", { name: "ともだち" })).toBeVisible();
});

test("mentions have a tab of their own", async ({ page, me, request }) => {
  const friend = await friendOf(request, me);
  const text = `e2e メンションだよ ${tag()}`;
  await post(request, friend, { text: `@${me.handle} ${text}` });
  await post(request, friend, { text: `e2e かんけいないノート ${tag()}` });

  await page.goto("/notes?tab=mentions");
  await expect(card(page, text)).toBeVisible();
  await expect(card(page, "e2e かんけいないノート")).toHaveCount(0);
});

test("the log lists what I did; an entry can be deleted and a kind hidden from others", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  await post(request, me, { text: `e2e ログにのるノート ${tag()}` });

  // The log is written from events, a moment after the fact.
  await expect(async () => {
    const log = await rpc<{ activities?: { kind: string }[] }>(
      request,
      `${ACTIVITY}/ListMyActivity`,
      {},
      me,
    );
    expect(log.activities?.some((activity) => activity.kind === "note.posted")).toBe(true);
  }).toPass({ timeout: 20_000 });

  await page.goto("/activity");
  const entry = page.locator('[data-testid="activity"]', { hasText: "ノートを投稿したよ" });
  await expect(entry).toBeVisible();

  // Hide notes from other people: the entry is marked.
  await page.getByRole("button", { name: "ふりかえりのメニュー" }).click();
  await page.getByRole("menuitem", { name: "見せる種類をえらぶ" }).click();
  const preferences = page.getByRole("dialog");
  await preferences.getByRole("switch").first().waitFor();
  await preferences.locator("label", { hasText: "note.posted" }).getByRole("switch").click();
  await expect(async () => {
    const kinds = (
      await rpc<{ kinds: { kind: string; visibleToOthers?: boolean }[] }>(
        request,
        `${ACTIVITY}/GetActivityPreferences`,
        {},
        me,
      )
    ).kinds;
    expect(kinds.find((kind) => kind.kind === "note.posted")?.visibleToOthers ?? false).toBe(false);
  }).toPass({ timeout: 10_000 });
  await page.keyboard.press("Escape");
  await expect(entry.getByTitle("非公開にした種類")).toBeVisible();

  // Delete the entry.
  await entry.getByRole("button", { name: "このログを消す" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "消す", exact: true }).click();
  await expect(page.getByText("ログを消したよ")).toBeVisible();
  await expect(entry).toHaveCount(0);
});

test("a note deleted by keyboard leaves the focus at the one in its place", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  const texts = [`e2e のこるノート ${tag()}`, `e2e 消すノート ${tag()}`];
  for (const text of texts) await post(request, me, { text });
  await page.goto("/notes?tab=home");
  const more = card(page, texts[1]!).getByRole("button", { name: /のノートのメニュー$/ });
  await more.focus();
  await page.keyboard.press("Enter");
  const entry = page.getByRole("menuitem", { name: "削除する" });
  await expect(entry).toBeVisible();
  await entry.focus();
  await page.keyboard.press("Enter");
  const confirm = page.getByRole("dialog").getByRole("button", { name: /^削除/ });
  await confirm.focus();
  await page.keyboard.press("Enter");
  await expect(card(page, texts[1]!)).toHaveCount(0);
  await expect(card(page, texts[0]!).getByRole("link").first()).toBeFocused();
});

test("the first note takes the focus of the button it was written with, and gives it back once deleted", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  await page.goto("/notes?tab=home");
  const write = page.getByRole("main").getByRole("button", { name: "ノートを書く" });
  await write.press("Enter");
  const text = `e2e ひとつめ ${tag()}`;
  const words = composer(page).getByRole("textbox", { name: "今何してる？" });
  await words.fill(text);
  await words.press("Control+Enter");
  await expect(write).toHaveCount(0);
  await expect(card(page, text).getByRole("link").first()).toBeFocused();

  await card(page, text)
    .getByRole("button", { name: /のノートのメニュー$/ })
    .press("Enter");
  await page.getByRole("menuitem", { name: "削除する" }).press("Enter");
  await page.getByRole("dialog").getByRole("button", { name: /^削除/ }).press("Enter");
  await expect(card(page, text)).toHaveCount(0);
  await expect(write).toBeFocused();
});

test("a note's poll opens in view under tools that keep their place, and is posted from a choice", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  await page.goto("/notes?tab=home");
  await openComposer(page);
  const text = `e2e どっち ${tag()}`;
  await composer(page).getByRole("textbox", { name: "今何してる？" }).fill(text);
  const dialog = page.getByRole("dialog");
  await expect.poll(() => dialog.evaluate((element) => element.getAnimations().length)).toBe(0);
  const tool = composer(page).getByRole("button", { name: "アンケート", exact: true });
  const before = await tool.boundingBox();
  await tool.click();
  const first = page.getByLabel("選択肢1");
  await expect(first).toBeInViewport({ ratio: 1 });
  await expect(tool).toBeInViewport({ ratio: 1 });
  expect(await tool.boundingBox()).toEqual(before);

  await first.fill("海");
  const second = page.getByLabel("選択肢2");
  await second.fill("山");
  await second.press("Control+Enter");
  await expect(dialog).toHaveCount(0);
  await expect(card(page, text).getByTestId("poll")).toContainText("山");
});

test("the recap turns the month into cards", async ({ page, me, request }) => {
  await agree(request, me);
  await post(request, me, { text: `e2e まとめにのるノート ${tag()}` });
  await expect(async () => {
    const log = await rpc<{ activities?: unknown[] }>(
      request,
      `${ACTIVITY}/ListMyActivity`,
      {},
      me,
    );
    expect(log.activities?.length ?? 0).toBeGreaterThan(1);
  }).toPass({ timeout: 20_000 });

  await page.goto("/recap");
  const recap = page.getByTestId("recap");
  await expect(recap).toBeVisible();
  await expect(recap.getByText("件のログ", { exact: true })).toBeVisible();
  // The last card offers the recap to share.
  await recap
    .getByRole("button", { name: /^カード \d+\/\d+$/ })
    .last()
    .click();
  await expect(recap.getByRole("button", { name: "画像で保存" })).toBeVisible();

  // A year instead of a month.
  await page.getByRole("radio", { name: "年" }).click();
  await expect(page).toHaveURL(/p=\d{4}$/);
  await expect(page.getByTestId("recap")).toBeVisible();
});

test("a locked account's public note reaches its followers, not strangers", async ({
  page,
  me,
  request,
  browser,
}) => {
  await agree(request, me);
  const follower = await createAccount(request, "follower");
  await rpc(request, "tokuly.social.v1.FollowService/Follow", { userId: me.userId }, follower);
  await rpc(
    request,
    "tokuly.social.v1.FollowService/UpdateFollowSettings",
    { settings: { locked: true } },
    me,
  );
  const text = `e2e 鍵アカのノート ${tag()}`;
  const note = await post(request, me, { text });

  // Followers read it; a stranger finds nothing.
  const stranger = await createAccount(request, "stranger");
  const strangerPage = await (await browser.newContext()).newPage();
  await dismissDevServerOverlay(strangerPage);
  await signInAs(strangerPage, stranger);
  await strangerPage.goto(`/notes/${note.id}`);
  await expect(strangerPage.getByTestId("gone")).toBeVisible({
    timeout: 30_000,
  });
  await strangerPage.context().close();

  const followerPage = await (await browser.newContext()).newPage();
  await dismissDevServerOverlay(followerPage);
  await signInAs(followerPage, follower);
  await followerPage.goto(`/notes/${note.id}`);
  await expect(card(followerPage, text).first()).toBeVisible({ timeout: 30_000 });
  // Nobody else may pass it on: renote and quote are off.
  // It cannot be renoted, and the button says so.
  await card(followerPage, text).first().getByRole("button", { name: "リノート" }).click();
  await expect(
    followerPage.getByText("みんなに公開されたノートだけリノートできるよ"),
  ).toBeVisible();
  await followerPage.context().close();

  await page.goto(`/notes/${note.id}`);
  await expect(card(page, text).first()).toBeVisible();
});

test("a note is shared with followers, a circle or named people from the composer", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  const friend = await friendOf(request, me, "addressee");
  const circle = await rpc<{ circle: { id: string } }>(
    request,
    "tokuly.social.v1.CircleService/CreateCircle",
    { name: "部活" },
    me,
  );
  await rpc(
    request,
    "tokuly.social.v1.CircleService/AddCircleMembers",
    { circleId: circle.circle.id, userIds: [friend.userId] },
    me,
  );

  const write = async (text: string, choose: (dialog: Locator) => Promise<void>) => {
    await page.goto("/notes?tab=home");
    await openComposer(page);
    const composer = page.getByRole("dialog");
    await composer.getByRole("textbox").fill(text);
    await composer.getByRole("button", { name: "見られる人" }).click();
    const audience = page.getByRole("dialog", { name: "見られる人" });
    await choose(audience);
    await audience.getByRole("button", { name: "これでOK" }).click();
    await composer.getByRole("button", { name: "ノートする", exact: true }).click();
    await expect(page.getByText("ノートしたよ！")).toBeVisible();
  };

  const forFollowers = `e2e フォロワー限定 ${tag()}`;
  await write(forFollowers, (dialog) => dialog.getByRole("radio", { name: /^フォロワー/ }).click());
  const club = `e2e 部活だけ ${tag()}`;
  await write(club, (dialog) => dialog.getByRole("radio", { name: /^シェア先/ }).click());
  const secret = `e2e ひみつの宛先 ${tag()}`;
  await write(secret, async (dialog) => {
    await dialog.getByRole("radio", { name: /^えらんだともだち/ }).click();
    await dialog.getByRole("button", { name: new RegExp(friend.handle) }).click();
  });

  await page.goto(`/u/${me.handle}`);
  await expect(card(page, forFollowers).getByRole("img", { name: "フォロワー" })).toBeVisible();
  await expect(card(page, club).getByRole("img", { name: "シェア先" })).toBeVisible();
  await expect(card(page, secret).getByRole("img", { name: "えらんだともだち" })).toBeVisible();

  // The friend received the direct note in their mentions.
  const mentions = await rpc<{ entries: { note: { text: string } }[] }>(
    request,
    `${NOTES}/GetMentionsTimeline`,
    { page: { limit: 10 } },
    friend,
  );
  expect(mentions.entries.map((entry) => entry.note.text)).toContain(secret);
});

test("the following tab shows notes of accounts I follow", async ({ page, me, request }) => {
  const followed = await createAccount(request, "followed");
  await agree(request, followed);
  await rpc(request, "tokuly.social.v1.FollowService/Follow", { userId: followed.userId }, me);
  const text = `e2e フォロー中の人のノート ${tag()}`;
  await post(request, followed, { text, visibility: "VISIBILITY_FOLLOWERS" });
  await page.goto("/notes?tab=following");
  await expect(card(page, text)).toBeVisible();
});

test("markup is rendered, and a poll is voted in and shows its result", async ({
  page,
  me,
  request,
  browser,
}) => {
  await agree(request, me);
  const word = tag();
  await page.goto("/notes?tab=home");
  await openComposer(page);
  await composer(page)
    .getByRole("textbox", { name: "今何してる？" })
    .fill(`**太字${word}** と \`code\``);
  await composer(page).getByRole("button", { name: "アンケート" }).click();
  await composer(page).getByRole("textbox", { name: "選択肢1" }).fill("いぬ");
  await composer(page).getByRole("textbox", { name: "選択肢2" }).fill("ねこ");
  await page.getByRole("dialog").getByRole("button", { name: "ノートする", exact: true }).click();
  await expect(page.getByText("ノートしたよ！", { exact: true })).toBeVisible();
  const posted = card(page, `太字${word}`).first();
  await expect(posted.locator("strong", { hasText: `太字${word}` })).toBeVisible();
  await expect(posted.locator("code", { hasText: "code" })).toBeVisible();
  await expect(posted.getByTestId("poll")).toBeVisible();

  const friend = await friendOf(request, me, "voter");
  const other = await (await browser.newContext()).newPage();
  await dismissDevServerOverlay(other);
  await signInAs(other, friend);
  await other.goto("/notes?tab=home");
  const theirs = card(other, `太字${word}`).first();
  await theirs.getByTestId("poll").getByRole("button", { name: "ねこ" }).press("Enter");
  await expect(other.getByText("投票したよ！", { exact: true })).toBeVisible();
  await expect(theirs.getByTestId("poll")).toContainText("100%");
  await expect(theirs.getByTestId("poll")).toContainText("1人が投票");
  // The vote is final: the choice is a button no more, and the keyboard goes on from it.
  await expect(theirs.getByTestId("poll").locator(":focus")).toContainText("ねこ");
  await other.context().close();
});

test("a content warning folds the note behind its line", async ({ page, me, request }) => {
  await agree(request, me);
  const text = `e2e ネタバレの中身 ${tag()}`;
  await post(request, me, { text, contentWarningText: "映画の結末" });
  await page.goto(`/u/${me.handle}`);
  const folded = page.getByTestId("note").filter({ hasText: "映画の結末" }).first();
  await expect(folded).toBeVisible();
  await expect(folded).not.toContainText(text);
  await folded.getByRole("button", { name: "見る" }).click();
  await expect(page.getByTestId("note").filter({ hasText: text }).first()).toBeVisible();
});

test("a note is edited from its menu and keeps its history", async ({ page, me, request }) => {
  await agree(request, me);
  const first = `e2e 最初の版 ${tag()}`;
  await post(request, me, { text: first });
  await page.goto(`/u/${me.handle}`);
  await card(page, first).getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "編集する" }).click();
  const dialog = page.getByRole("dialog");
  const second = `${first} (直した)`;
  await dialog.getByRole("textbox").fill(second);
  await dialog.getByRole("button", { name: "保存する" }).click();
  await expect(page.getByText("編集したよ！")).toBeVisible();
  const edited = card(page, "(直した)");
  await expect(edited).toContainText("編集済み");
  await edited.getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "編集履歴" }).click();
  await expect(page.getByTestId("note-history")).toContainText(first);
});

test("a scheduled note waits in the drafts and can be posted now", async ({
  page,
  me,
  request,
}) => {
  await agree(request, me);
  const text = `e2e 予約のノート ${tag()}`;
  await page.goto("/notes?tab=home");
  await openComposer(page);
  await composer(page).getByRole("textbox", { name: "今何してる？" }).fill(text);
  await composer(page).getByRole("button", { name: "予約投稿" }).click();
  const tomorrow = new Date(Date.now() + 86_400_000 - new Date().getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
  await composer(page).locator('input[type="datetime-local"]').fill(tomorrow);
  await page.getByRole("dialog").getByRole("button", { name: "予約する" }).click();
  await expect(page.getByText("予約したよ！")).toBeVisible();

  await page.goto("/notes/drafts");
  await page.getByRole("radio", { name: "予約" }).click();
  const row = page.getByTestId("draft").filter({ hasText: text });
  await expect(row).toContainText("投稿予定");
  await row.getByRole("button", { name: "投稿する" }).click();
  await expect(page.getByText("ノートしたよ！", { exact: true })).toBeVisible();
  await page.goto(`/u/${me.handle}`);
  await expect(card(page, text)).toBeVisible();
});

test("a muted word keeps notes out of the home timeline", async ({ page, me, request }) => {
  const friend = await friendOf(request, me);
  const muted = `ネタ${tag()}`;
  await post(request, friend, { text: `e2e ${muted} を含むノート` });
  const kept = `e2e ふつうのノート ${tag()}`;
  await post(request, friend, { text: kept });

  await page.goto("/settings/notes");
  await page.getByRole("textbox", { name: "言葉を追加" }).fill(muted);
  await page.getByRole("button", { name: "追加" }).click();
  await expect(page.getByTestId("muted-words")).toContainText(muted);

  await page.goto("/notes?tab=home");
  await expect(card(page, kept)).toBeVisible();
  await expect(card(page, muted)).toHaveCount(0);
});
