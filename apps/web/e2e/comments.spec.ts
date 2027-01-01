import fs from "node:fs";
import zlib from "node:zlib";
import type { APIRequestContext, Browser, Locator, Page } from "@playwright/test";
import { holdAnswers, refuseLater } from "./answers";
import { keepAsIs } from "./media";
import { lateSubscription, pushes } from "./races";
import {
  type Account,
  test as baseTest,
  createAccount,
  expect,
  expectSamePlaces,
  pressUnderToast,
  rpc,
  signInAs,
} from "./support";
import { makeShort, makeTestVideo, makeVideo } from "./videos";

/**
 * Presses Ctrl+Enter in `field` as a Japanese input method passes it on mid-conversion
 * (keyCode 229): the key belongs to the input method, nothing is sent.
 */
async function imeControlEnter(field: Locator): Promise<void> {
  await field.evaluate((element) => {
    const enter = new KeyboardEvent("keydown", {
      key: "Enter",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(enter, "keyCode", { value: 229 });
    element.dispatchEvent(enter);
  });
}

const CHANNELS = "tokuly.video.v1.ChannelService";
const VIDEOS = "tokuly.video.v1.VideoService";
const COMMENTS = "tokuly.engagement.v1.CommentService";
const REACTIONS = "tokuly.engagement.v1.ReactionService";
const MODERATION = "tokuly.engagement.v1.CommentModerationService";

// ───────────────────────────── Arranging state ─────────────────────────────

/** Length of the test video in seconds. */
const VIDEO_SECONDS = 24;

/** The test video of this worker: see the `testVideo` fixture. */
let videoFile = "";

/**
 * Every worker makes one test video before its first test (`makeTestVideo`).
 */
const test = baseTest.extend<object, { testVideo: string }>({
  testVideo: [
    // biome-ignore lint/correctness/noEmptyPattern: Playwright reads a fixture's dependencies from this pattern.
    async ({}, use) => {
      videoFile = makeTestVideo("comments", {
        width: 320,
        height: 180,
        seconds: VIDEO_SECONDS,
      });
      await use(videoFile);
      fs.rmSync(videoFile, { force: true });
    },
    { scope: "worker", auto: true, timeout: 180_000 },
  ],
});

// Each test uploads a video to comment on and waits for the server to process it.
test.describe.configure({ timeout: 150_000 });

function suffix(): string {
  return `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
}

interface Creator {
  owner: Account;
  channel: { id: string; handle: string; name: string };
  video: { id: string; shortId: string; title: string };
}

/** A creator with a channel and one published video for people to comment on. */
async function makeCreator(request: APIRequestContext): Promise<Creator> {
  const owner = await createAccount(request, "creator");
  const { channel } = await rpc<{ channel: { summary: Creator["channel"] } }>(
    request,
    `${CHANNELS}/CreateChannel`,
    { handle: `ch_${suffix()}`, name: `コメント部${suffix()}` },
    owner,
  );
  const video = await makeVideo(request, owner, videoFile, `コメントの動画 ${suffix()}`);
  return { owner, channel: channel.summary, video };
}

/** Writes a comment through the API, as `author`. */
async function writeComment(
  request: APIRequestContext,
  author: Account,
  videoId: string,
  text: string,
  fields: Record<string, unknown> = {},
): Promise<{ id: string; status: string }> {
  const { comment } = await rpc<{ comment: { id: string; status: string } }>(
    request,
    `${COMMENTS}/CreateComment`,
    { subject: { type: "SUBJECT_TYPE_VIDEO", id: videoId }, text, ...fields },
    author,
  );
  return comment;
}

/** A second browser signed in as `account`, with the same shape as the test's own. */
async function secondBrowser(
  browser: Browser,
  page: Page,
  baseURL: string | undefined,
  account: Account,
): Promise<Page> {
  const context = await browser.newContext({
    baseURL,
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
    viewport: page.viewportSize(),
    hasTouch: (page.viewportSize()?.width ?? 1000) < 600,
  });
  const other = await context.newPage();
  await signInAs(other, account);
  return other;
}

/** A small solid PNG picture. */
function picture(): { name: string; mimeType: string; buffer: Buffer } {
  const size = 64;
  const row = size * 4 + 1;
  const raw = Buffer.alloc(row * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) raw.set([124, 92, 255, 255], y * row + 1 + x * 4);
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
  return {
    name: "picture.png",
    mimeType: "image/png",
    buffer: Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(raw)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  };
}

// ───────────────────────────── The thread, from outside ─────────────────────────────

const thread = (page: Page): Locator => page.getByTestId("comment-thread");
const commentWith = (page: Page, text: string): Locator =>
  thread(page).getByTestId("comment").filter({ hasText: text });

/**
 * Counts what the server says of `subject`'s own topic, first that it is followed. The connection's first frame
 * says less: a comment written between the two comes with the next read of the thread, as if it had been there.
 */
const followed = (page: Page, { type, id }: { type: number; id: string }) =>
  pushes(page, `subject:${type}:${id}`);
/** `SubjectType` on the wire. */
const [VIDEO, SHORT] = [5, 6];

/** Opens the watch page and stops the video, so nothing moves while the thread is used. */
async function openThread(page: Page, shortId: string): Promise<void> {
  await page.goto(`/watch/${shortId}`);
  await expect(thread(page).getByTestId("comment-count")).toBeVisible({ timeout: 30_000 });
}

async function post(page: Page, text: string): Promise<void> {
  await thread(page).getByLabel("コメントを書く…").fill(text);
  await thread(page).getByRole("button", { name: "コメント", exact: true }).click();
}

// ───────────────────────────── Tests ─────────────────────────────

test("a viewer comments; the owner replies, pins and hearts it; the viewer deletes it — all live", async ({
  page,
  me: _me,
  request,
  browser,
  baseURL,
}) => {
  const { owner, video } = await makeCreator(request);
  const text = `最高でした！ ${suffix()}`;
  await openThread(page, video.shortId);
  await expect(thread(page).getByText("まだコメントがないよ")).toBeVisible();

  const ownerPage = await secondBrowser(browser, page, baseURL, owner);
  await openThread(ownerPage, video.shortId);

  // The comment shows at once for its author and arrives live for the owner.
  await post(page, text);
  await expect(commentWith(page, text)).toBeVisible();
  await expect(thread(page).getByTestId("comment-count")).toHaveText("1件");
  await expect(commentWith(ownerPage, text)).toBeVisible();

  // The owner answers (as the channel the video is on, which earns the creator badge).
  await commentWith(ownerPage, text).getByRole("button", { name: "返信する" }).click();
  await thread(ownerPage).getByLabel("返信を書く…").fill("見てくれてありがとう！");
  await thread(ownerPage).getByRole("button", { name: "返信", exact: true }).last().click();
  const reply = thread(ownerPage)
    .getByTestId("comment")
    .filter({ hasText: "見てくれてありがとう！" })
    .last();
  await expect(reply).toBeVisible();
  await expect(reply.getByText("投稿者", { exact: true })).toBeVisible();

  // The viewer sees the reply count grow and opens the reply.
  await commentWith(page, text).getByRole("button", { name: "返信 1件" }).click();
  await expect(thread(page).getByText("見てくれてありがとう！")).toBeVisible();
  await expect(thread(page).getByTestId("comment-count")).toHaveText("2件");

  // Pin and heart, as the owner; both show for the viewer without a reload.
  await commentWith(ownerPage, text)
    .first()
    .getByRole("button", { name: "その他" })
    .first()
    .click();
  await ownerPage.getByRole("menuitem", { name: "ピン留めする" }).click();
  await expect(ownerPage.getByText("コメントをピン留めしたよ！")).toBeVisible();
  await expect(commentWith(page, text).first().getByText("ピン留めされたコメント")).toBeVisible();
  await commentWith(ownerPage, text)
    .first()
    .getByRole("button", { name: "ハートをつける" })
    .first()
    .click();
  await expect(
    commentWith(page, text).first().getByRole("img", { name: "投稿者がハートをつけたよ" }),
  ).toBeVisible();

  // The viewer likes the reply and deletes their own comment; the thread is empty again for both.
  await thread(page)
    .getByTestId("comment")
    .filter({ hasText: "見てくれてありがとう！" })
    .last()
    .getByRole("button", { name: "いいね" })
    .click();
  await expect(
    thread(page)
      .getByTestId("comment")
      .filter({ hasText: "見てくれてありがとう！" })
      .last()
      .getByRole("button", { name: "いいね" }),
  ).toHaveAttribute("aria-pressed", "true");
  await commentWith(page, text).first().getByRole("button", { name: "その他" }).first().click();
  await page.getByRole("menuitem", { name: "削除する" }).click();
  await expect(page.getByRole("dialog")).toContainText("ついている返信 1件もいっしょに消えるよ");
  await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await expect(commentWith(page, text)).toHaveCount(0);
  await expect(thread(page).getByTestId("comment-count")).toHaveText("0件");
  await expect(commentWith(ownerPage, text)).toHaveCount(0);
  await ownerPage.context().close();
});

test("people in a block each see the number of the comments they are shown, also as more arrive", async ({
  page,
  me,
  request,
}) => {
  const { video } = await makeCreator(request);
  const [blocked, other] = await Promise.all([
    createAccount(request, "blocked"),
    createAccount(request, "other"),
  ]);
  await writeComment(request, blocked, video.id, "みえないコメント");
  const seen = await writeComment(request, other, video.id, "みえるコメント");
  await writeComment(request, blocked, video.id, "みえない返信", { parentId: seen.id });
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: blocked.userId }, me);

  const connected = await followed(page, { type: VIDEO, id: video.id });
  await openThread(page, video.shortId);
  const count = thread(page).getByTestId("comment-count");
  await expect(commentWith(page, "みえるコメント")).toBeVisible();
  await expect(count).toHaveText("1件");
  await expect(thread(page).getByTestId("comment")).toHaveCount(1);
  await expect(thread(page).getByRole("button", { name: /^返信 \d+件?$/ })).toHaveCount(0);
  await expect.poll(connected, { timeout: 20_000 }).toBeGreaterThan(0);

  // One of theirs changes nothing here; the next one of somebody else counts one more.
  await commentWith(page, "みえるコメント").scrollIntoViewIfNeeded();
  await writeComment(request, blocked, video.id, "これもみえない");
  await writeComment(request, other, video.id, "もうひとつのコメント");
  await expect(count).toHaveText("2件");
  const arrived = thread(page).getByTestId("comments-arrived");
  await expect(arrived).toHaveText("新しいコメント 1件");
  await arrived.click();
  await expect(arrived).toHaveCount(0);
  await expect(commentWith(page, "もうひとつのコメント")).toBeVisible();
  await expect(thread(page).getByTestId("comment")).toHaveCount(2);
});

test("somebody else's comment and reply wait beside what is read, and move none of it", async ({
  page,
  me,
  request,
}) => {
  const { video } = await makeCreator(request);
  const fan = await createAccount(request, "fan");
  // A narrow phone, and numbers of two digits: the line under a comment is nearly full.
  await page.setViewportSize({ width: 360, height: 740 });
  const quiet = await writeComment(request, fan, video.id, "まだ返信がない");
  const asked = await writeComment(request, fan, video.id, "どこで撮ったの？");
  for (let i = 0; i < 9; i++)
    await writeComment(request, fan, video.id, `へえ ${i}`, { parentId: asked.id });
  await writeComment(request, fan, video.id, "うみだよ", { parentId: asked.id });
  await signInAs(page, me);
  const connected = await followed(page, { type: VIDEO, id: video.id });
  await openThread(page, video.shortId);
  const row = (text: string) => commentWith(page, text).last();
  const toggle = (text: string) => row(text).getByRole("button", { name: /^返信 \d+件$/ });
  await toggle("どこで撮ったの？").click();
  await expect(row("うみだよ")).toBeVisible();
  await expect.poll(connected, { timeout: 20_000 }).toBeGreaterThan(0);
  await row("まだ返信がない").scrollIntoViewIfNeeded();
  const field = thread(page).getByLabel("コメントを書く…");
  await field.fill("かきかけ");
  const places = async () => {
    const parts = [
      field,
      row("うみだよ"),
      row("まだ返信がない"),
      row("まだ返信がない").getByRole("button", { name: "返信する" }),
    ];
    const boxes = await Promise.all(parts.map((part) => part.boundingBox()));
    return boxes.map((box) => box && [Math.round(box.x), Math.round(box.y)]);
  };
  const before = await places();

  // A comment, a reply under the open one, and the first reply to one that had none.
  await writeComment(request, fan, video.id, "あたらしいよ");
  await writeComment(request, fan, video.id, "やまもだよ", { parentId: asked.id });
  await writeComment(request, fan, video.id, "はじめての返信", { parentId: quiet.id });
  const arrived = thread(page).getByTestId("comments-arrived");
  await expect(arrived).toHaveText("新しいコメント 1件");
  const more = thread(page).getByRole("button", { name: "新しい返信 1件" });
  await expect(more).toHaveText("+1");
  await expect(toggle("まだ返信がない")).toHaveText("返信 1件");
  await expect(commentWith(page, "あたらしいよ")).toHaveCount(0);
  await expect(commentWith(page, "やまもだよ")).toHaveCount(0);
  expect(await places()).toEqual(before);

  // One's own shows at once, and lets nothing else in.
  await post(page, "わたしのコメント");
  await expect(commentWith(page, "わたしのコメント")).toBeVisible();
  await expect(arrived).toHaveText("新しいコメント 1件");

  await more.click();
  await expect(row("やまもだよ")).toBeVisible();
  await expect(more).toHaveCount(0);
  await arrived.click();
  await expect(commentWith(page, "あたらしいよ")).toBeVisible();
  await expect(arrived).toHaveCount(0);
});

test("somebody else's pin, the creator's heart and the first like move nothing that is read; one's own pin moves it", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const { owner, video } = await makeCreator(request);
  const fan = await createAccount(request, "fan");
  await page.setViewportSize({ width: 360, height: 740 });
  const written: Record<string, string> = {};
  for (const text of ["さんばんめ", "にばんめ", "いちばんめ"])
    written[text] = (await writeComment(request, fan, video.id, text)).id;
  await writeComment(request, fan, video.id, "うみだよ", { parentId: written.にばんめ });
  await signInAs(page, me);
  const connected = await followed(page, { type: VIDEO, id: video.id });
  await openThread(page, video.shortId);
  const row = (text: string) => commentWith(page, text).last();
  await expect(row("さんばんめ")).toBeVisible();
  await expect.poll(connected, { timeout: 20_000 }).toBeGreaterThan(0);
  // In the middle, clear of the bar at the foot: pressing the like scrolls nothing.
  await row("にばんめ").evaluate((part) => part.scrollIntoView({ block: "center" }));
  const places = async () => {
    const parts = [
      row("いちばんめ"),
      row("にばんめ"),
      row("さんばんめ"),
      ...["いいね", "よくないね", "返信する", "返信 1件"].map((name) =>
        row("にばんめ").getByRole("button", { name, exact: true }),
      ),
    ];
    const boxes = await Promise.all(parts.map((part) => part.boundingBox()));
    return boxes.map((box) => box && [box.x, box.y, box.width].map(Math.round));
  };
  const before = await places();
  const mark = row("にばんめ").getByText("ピン留めされたコメント");
  const pin = (method: string) =>
    rpc(request, `${COMMENTS}/${method}`, { commentId: written.にばんめ }, owner);
  await pin("PinComment");
  await expect(mark).toBeVisible();
  expect(await places()).toEqual(before);
  await pin("UnpinComment");
  await expect(mark).toHaveCount(0);
  expect(await places()).toEqual(before);
  const heart = row("にばんめ").getByRole("img", { name: "投稿者がハートをつけたよ" });
  for (const hearted of [true, false]) {
    await rpc(
      request,
      `${COMMENTS}/SetCommentHeart`,
      { commentId: written.にばんめ, hearted },
      owner,
    );
    await expect(heart).toHaveCount(hearted ? 1 : 0);
    expect(await places()).toEqual(before);
  }
  const like = row("にばんめ").getByRole("button", { name: "いいね" });
  await like.click();
  await expect(like).toHaveText("1");
  expect(await places()).toEqual(before);

  // Whoever gives the pin sees the comment go on top, and back to its place without it.
  const ownerPage = await secondBrowser(browser, page, baseURL, owner);
  await openThread(ownerPage, video.shortId);
  const first = thread(ownerPage).getByTestId("comment").first();
  const read = await first.getAttribute("data-comment-id");
  const choose = async (entry: string) => {
    await commentWith(ownerPage, "さんばんめ").getByRole("button", { name: "その他" }).click();
    await ownerPage.getByRole("menuitem", { name: entry }).click();
  };
  await choose("ピン留めする");
  await expect(first).toHaveAttribute("data-comment-id", written.さんばんめ ?? "");
  await choose("ピン留めをはずす");
  await expect(first).toHaveAttribute("data-comment-id", read ?? "");
});

for (const where of ["page", "sheet"] as const) {
  test(`what is read in a ${where} stays where it is when a comment above it gets longer or goes`, async ({
    page,
    me,
    request,
  }) => {
    const { owner, video } = await makeCreator(request);
    const fan = await createAccount(request, "fan");
    const short = where === "sheet";
    const { id, shortId } = short
      ? await makeShort(request, owner, videoFile, `みじかい ${suffix()}`)
      : video;
    const subject = { type: short ? "SUBJECT_TYPE_SHORT" : "SUBJECT_TYPE_VIDEO", id };
    const say = async (text: string, parentId = "") =>
      (await writeComment(request, fan, id, text, { subject, parentId })).id;
    for (let i = 0; i < 7; i++) await say(`したのほう ${i}`);
    const read = await say("よんでるところ");
    for (let i = 0; i < 4; i++) await say(`あいだ ${i}`);
    const doomed = await say("きえるコメント");
    const grows = await say("のびるコメント");
    const open = await say("ひらいたコメント");
    const answers = [await say("へんじ 1", open), await say("へんじ 2", open)];
    const edit = (commentId: string) =>
      rpc(
        request,
        `${COMMENTS}/UpdateComment`,
        { commentId, text: "あ\nい\nう\nえ\nながくなった" },
        fan,
      );
    const remove = (commentId: string) =>
      rpc(request, `${COMMENTS}/DeleteComment`, { commentId }, fan);

    await signInAs(page, me);
    const connected = await followed(page, { type: short ? SHORT : VIDEO, id });
    await page.goto(short ? `/shorts/${shortId}` : `/watch/${shortId}`);
    if (short) await page.getByTestId("short-comments").first().click();
    const row = (commentId: string) => page.locator(`[data-comment-id="${commentId}"]`);
    await row(open).getByRole("button", { name: "返信 2件" }).click();
    await expect(row(answers[1] ?? "")).toBeVisible();
    await expect.poll(connected, { timeout: 20_000 }).toBeGreaterThan(0);
    // Chrome holds the place by itself; not every browser does.
    await page.addStyleTag({ content: "* { overflow-anchor: none !important; }" });
    await row(read).evaluate((element) => element.scrollIntoView({ block: "center" }));
    const place = async () => (await row(read).boundingBox())?.y ?? Number.NaN;
    const before = await place();
    const stays = async (after: string) => {
      // Two frames later: what the browser does after a change is done.
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      );
      expect(Math.abs((await place()) - before), after).toBeLessThanOrEqual(2);
    };

    await edit(grows);
    await expect(row(grows)).toContainText("ながくなった");
    await stays("a longer comment");
    await edit(answers[0] ?? "");
    await expect(row(answers[0] ?? "")).toContainText("ながくなった");
    await stays("a longer reply");
    await remove(answers[0] ?? "");
    await expect(row(answers[0] ?? "")).toHaveCount(0);
    await stays("a removed reply");
    await remove(doomed);
    await expect(row(doomed)).toHaveCount(0);
    await stays("a removed comment");
    await remove(open);
    await expect(row(open)).toHaveCount(0);
    await stays("a removed comment with its replies");

    // What waits shows on top once it is asked for, also with the start of the list half out of view.
    await say("いまきた");
    const arrived = page.getByTestId("comments-arrived");
    await expect(arrived).toHaveCount(1);
    await row(grows).evaluate((element) => {
      element.scrollIntoView({ block: "start" });
    });
    await arrived.evaluate((button: HTMLElement) => button.click());
    await expect(commentWith(page, "いまきた")).toBeInViewport({ ratio: 0.9 });
  });
}

test("one's own like shows at the tap, and goes back with a word when it is refused", async ({
  page,
  me,
  request,
  server,
}) => {
  const { video } = await makeCreator(request);
  const fan = await createAccount(request, "fan");
  const { id } = await writeComment(request, fan, video.id, "いいねして");
  await signInAs(page, me);
  await openThread(page, video.shortId);
  const like = thread(page)
    .locator(`[data-comment-id="${id}"]`)
    .getByRole("button", { name: "いいね" });
  const refuse = await refuseLater(server, `${REACTIONS}/SetReaction`);
  await like.click();
  await expect(like).toHaveText("1");
  await expect(like).toHaveAttribute("aria-pressed", "true");
  refuse();
  await expect(like).toHaveText("");
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-sonner-toast][data-type=error]")).toBeVisible();
});

test("somebody else's like changes the number of a comment and of a reply where they stand", async ({
  page,
  me,
  request,
}) => {
  const { video } = await makeCreator(request);
  const fan = await createAccount(request, "fan");
  const written = await writeComment(request, fan, video.id, "いいねして");
  const reply = await writeComment(request, fan, video.id, "こっちも", { parentId: written.id });
  await writeComment(request, fan, video.id, "うえのひと");
  await signInAs(page, me);
  // The server says that a topic is followed: a like from then on is told.
  const followed = await Promise.all(
    [written, reply].map(({ id }) => pushes(page, `subject:10:${id}`)),
  );
  await openThread(page, video.shortId);
  const rowOf = (id: string) => thread(page).locator(`[data-comment-id="${id}"]`);
  await rowOf(written.id).getByRole("button", { name: "返信 1件" }).click();
  await expect(rowOf(reply.id)).toBeVisible();
  for (const count of followed) await expect.poll(count, { timeout: 20_000 }).toBeGreaterThan(0);
  const places = () =>
    thread(page)
      .getByRole("button")
      .evaluateAll((all) =>
        all.flatMap((each) => {
          const { x, y, width } = each.getBoundingClientRect();
          return [x, y, width];
        }),
      );
  const before = await places();
  const lists: string[] = [];
  page.on("request", (sent) => {
    if (/CommentService\/(List|Get)/.test(sent.url())) lists.push(sent.url());
  });
  const likeOf = (id: string) => rowOf(id).getByRole("button", { name: "いいね" }).first();
  for (const { id } of [written, reply]) {
    await expect(likeOf(id)).toHaveText("");
    const subject = { type: "SUBJECT_TYPE_COMMENT", id };
    await rpc(
      request,
      `${REACTIONS}/SetReaction`,
      { subject, reaction: { kind: "REACTION_KIND_LIKE" } },
      fan,
    );
    await expect(likeOf(id)).toHaveText("1");
  }
  expectSamePlaces(await places(), before);
  expect(lists).toEqual([]);
});

test("a like given between the thread's read and the moment the comment is followed is shown", async ({
  page,
  me,
  request,
}) => {
  const { video } = await makeCreator(request);
  const fan = await createAccount(request, "fan");
  const { id } = await writeComment(request, fan, video.id, "きくまえのいいね");
  const line = await lateSubscription(page, id);
  await signInAs(page, me);
  // The connection is up before the thread is opened: its Welcome, which has every thread read again, is past.
  const welcomed = await pushes(page);
  await page.goto("/settings");
  await expect.poll(welcomed, { timeout: 20_000 }).toBeGreaterThan(0);
  await page.evaluate((to) => {
    history.pushState({}, "", to);
    dispatchEvent(new PopStateEvent("popstate"));
  }, `/watch/${video.shortId}`);
  await expect(thread(page).getByTestId("comment-count")).toBeVisible({ timeout: 20_000 });
  const like = thread(page)
    .locator(`[data-comment-id="${id}"]`)
    .getByRole("button", { name: "いいね" })
    .first();
  await expect(like).toHaveText("");
  await expect.poll(line.asked).toBe(true);
  await rpc(
    request,
    `${REACTIONS}/SetReaction`,
    { subject: { type: "SUBJECT_TYPE_COMMENT", id }, reaction: { kind: "REACTION_KIND_LIKE" } },
    fan,
  );
  // Longer than the server keeps the numbers of a burst together: they were pushed, to nobody here.
  await page.waitForTimeout(2_000);
  await expect(like).toHaveText("");
  line.release();
  await expect(like).toHaveText("1");
});

test("in a thread of more rows than are followed, the first keeps the number it was read with, and one's own like counts both", async ({
  page,
  me,
  request,
}) => {
  const title = `長いスレッド ${suffix()}`;
  const { playlist } = await rpc<{ playlist: { id: string; shortId: string } }>(
    request,
    "tokuly.video.v1.PlaylistService/CreatePlaylist",
    { title, visibility: "VISIBILITY_PUBLIC" },
    me,
  );
  const subject = { type: "SUBJECT_TYPE_PLAYLIST", id: playlist.id };
  // 44 rows are followed at most (`CardTopics`).
  const fans = await Promise.all(["a", "b", "c", "d"].map((name) => createAccount(request, name)));
  const written = await Promise.all(
    fans.map(async (fan) => {
      const ids: string[] = [];
      for (let n = 0; n < 12; n += 1) {
        const { comment } = await rpc<{ comment: { id: string } }>(
          request,
          `${COMMENTS}/CreateComment`,
          { subject, text: `Row ${n}` },
          fan,
        );
        ids.push(comment.id);
      }
      return ids;
    }),
  );
  const ids = written.flat();
  const toldOf = new Map(
    await Promise.all(ids.map(async (id) => [id, await pushes(page, `subject:10:${id}`)] as const)),
  );
  await page.goto(`/playlist/${playlist.shortId}`);
  const rows = page.locator("[data-comment-id]");
  await expect(rows.first()).toBeVisible({ timeout: 20_000 });
  await expect(async () => {
    await rows.last().scrollIntoViewIfNeeded();
    expect(await rows.count()).toBe(ids.length);
  }).toPass({ timeout: 30_000 });
  const idAt = async (row: Locator) => (await row.getAttribute("data-comment-id")) ?? "";
  const [first, last] = [await idAt(rows.first()), await idAt(rows.last())];
  await expect.poll(() => toldOf.get(last)?.(), { timeout: 20_000 }).toBeGreaterThan(0);
  const likeOf = (id: string) =>
    page.locator(`[data-comment-id="${id}"]`).getByRole("button", { name: "いいね" });
  /** Where each row stands from the first one. */
  const places = () =>
    rows.evaluateAll((all) => {
      const from = all[0]?.getBoundingClientRect().top ?? 0;
      return all.map((each) => each.getBoundingClientRect().top - from);
    });
  const before = await places();
  // The last is told of its like after the first would have been.
  for (const id of [first, last])
    await rpc(
      request,
      `${REACTIONS}/SetReaction`,
      {
        subject: { type: "SUBJECT_TYPE_COMMENT", id },
        reaction: { kind: "REACTION_KIND_LIKE" },
      },
      fans[0],
    );
  await expect(likeOf(last)).toHaveText("1");
  await expect(likeOf(first)).toHaveText("");
  await likeOf(first).click();
  await expect(likeOf(first)).toHaveText("2");
  expectSamePlaces(await places(), before);
});

test("a comment or reply removed while the thread is read stays removed", async ({
  page,
  me: _me,
  request,
  server,
}) => {
  const { owner, video } = await makeCreator(request);
  const fan = await createAccount(request, "fan");
  const troll = await createAccount(request, "troll");
  const kept = await writeComment(request, fan, video.id, `ずっと残る ${suffix()}`);
  await writeComment(request, fan, video.id, `残る返信 ${suffix()}`, { parentId: kept.id });
  const reply = await writeComment(request, fan, video.id, `消える返信 ${suffix()}`, {
    parentId: kept.id,
  });
  const doomed = await writeComment(request, fan, video.id, `あとで消える ${suffix()}`);
  const marker = await writeComment(request, fan, video.id, `目印 ${suffix()}`);
  await writeComment(request, troll, video.id, `荒らしです ${suffix()}`);
  const remove = (commentId: string) =>
    rpc(request, `${COMMENTS}/DeleteComment`, { commentId }, fan);
  await signInAs(page, owner);
  await openThread(page, video.shortId);
  await expect(commentWith(page, "荒らしです")).toBeVisible();

  // The replies are being read when the reply is deleted; that answer was made before.
  const replies = await holdAnswers(server, `${COMMENTS}/ListReplies`);
  await commentWith(page, "ずっと残る").getByRole("button", { name: "返信 2件" }).click();
  await expect.poll(replies.held).toBeGreaterThan(0);
  await remove(reply.id);
  // Pushes arrive in order: once the next removal shows, the reply's has arrived too.
  await remove(marker.id);
  await expect(commentWith(page, "目印")).toHaveCount(0);
  await replies.release();
  await expect(commentWith(page, "残る返信").last()).toBeVisible();
  await expect(commentWith(page, "消える返信")).toHaveCount(0);

  // Blocking the troll reads the thread again; a comment deleted meanwhile stays out of it.
  const comments = await holdAnswers(server, `${COMMENTS}/ListComments`);
  await commentWith(page, "荒らしです").getByRole("button", { name: "その他" }).first().click();
  await page.getByRole("menuitem", { name: "コメントをブロック" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "コメントをブロック" }).click();
  await expect.poll(comments.held).toBeGreaterThan(0);
  await remove(doomed.id);
  await expect(commentWith(page, "あとで消える")).toHaveCount(0);
  await comments.release();
  await expect(commentWith(page, "荒らしです")).toHaveCount(0);
  await expect(commentWith(page, "あとで消える")).toHaveCount(0);
  await expect(commentWith(page, "ずっと残る")).toBeVisible();
});

test("a comment or reply deleted under its open menu leaves the menu there, saying so", async ({
  page,
  me,
  request,
}) => {
  const { video } = await makeCreator(request);
  const fan = await createAccount(request, "fan");
  const root = await writeComment(request, fan, video.id, `もとのコメント ${suffix()}`);
  const reply = await writeComment(request, fan, video.id, `きえる返信 ${suffix()}`, {
    parentId: root.id,
  });
  await signInAs(page, me);
  await openThread(page, video.shortId);
  await commentWith(page, "もとのコメント").getByRole("button", { name: "返信 1件" }).click();
  const entries = page.getByRole("menuitem");
  for (const { id, text } of [
    { id: reply.id, text: "きえる返信" },
    { id: root.id, text: "もとのコメント" },
  ]) {
    await commentWith(page, text).last().getByRole("button", { name: "その他" }).click();
    await expect(entries.filter({ hasText: "通報する" })).toBeEnabled();
    const count = await entries.count();
    await rpc(request, `${COMMENTS}/DeleteComment`, { commentId: id }, fan);
    const word = page.getByText("このメッセージはもうないよ");
    await expect(word).toBeInViewport({ ratio: 1 });
    // Of one line, for which the menu keeps room wherever it stands: a second one was out of the screen.
    expect((await word.boundingBox())?.height).toBeLessThan(40);
    await expect(commentWith(page, text)).toHaveCount(0);
    await expect(entries).toHaveCount(count);
    for (const entry of await entries.all()) await expect(entry).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
  }
});

test("a held comment that was approved or deleted stays in its place, and the next does not come under the finger", async ({
  page,
  request,
}) => {
  const { owner, video } = await makeCreator(request);
  const settings = { holdAll: true };
  await rpc(request, `${MODERATION}/UpdateModerationSettings`, { settings }, owner);
  const viewer = await createAccount(request, "viewer");
  for (const words of ["1つめ", "2つめ", "3つめ"])
    await writeComment(request, viewer, video.id, words);
  await signInAs(page, owner);
  await page.goto("/settings/comments");
  const rows = page.getByTestId("comment-row");
  await expect(rows).toHaveCount(3);
  await rows.first().scrollIntoViewIfNeeded();
  const tops = () =>
    rows.evaluateAll((all) => all.map((row) => Math.round(row.getBoundingClientRect().top)));
  const before = await tops();
  await rows.first().getByRole("button", { name: "承認する" }).click();
  await expect(rows.first().getByTestId("decided")).toHaveText("コメントを承認したよ！");
  // What was said of the first may lie over it: looking for a way round, a click would scroll the page.
  await pressUnderToast(rows.nth(1).getByRole("button", { name: "削除" }));
  await page.getByRole("dialog").getByRole("button", { name: "削除" }).click();
  await expect(rows.nth(1).getByTestId("decided")).toHaveText("コメントを削除したよ");
  expect(await tops()).toEqual(before);
  // Looked at again, the queue has what still waits.
  await page.getByRole("tab", { name: "ルール" }).click();
  await page.getByRole("tab", { name: /確認待ち/ }).click();
  await expect(rows).toHaveCount(1);
});

test("by the keyboard alone: a received comment's menu blocks who wrote it, and leaves the focus in the list", async ({
  page,
  request,
}) => {
  const { owner, video } = await makeCreator(request);
  const [troll, viewer] = [
    await createAccount(request, "troll"),
    await createAccount(request, "viewer"),
  ];
  await writeComment(request, viewer, video.id, "のこるコメント");
  await writeComment(request, troll, video.id, "いやなコメント");
  await signInAs(page, owner);
  await page.goto("/settings/comments?tab=received");
  const rows = page.getByTestId("comment-row");
  await expect(rows).toHaveCount(2);
  const row = rows.filter({ hasText: "いやなコメント" });
  const more = row.getByRole("button", { name: "trollのメニュー" });
  await more.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("menuitem")).toHaveText([
    "この人のコメントだけ見る",
    "通報する",
    "コメントをブロック",
  ]);
  // Left, it is back at the ⋯.
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(more).toBeFocused();
  await page.keyboard.press("Enter");
  await menu.getByRole("menuitem", { name: "コメントをブロック" }).focus();
  await page.keyboard.press("Enter");
  const question = page.getByRole("dialog", { name: "trollさんのコメントをブロックする？" });
  await question.getByRole("button", { name: "コメントをブロック" }).focus();
  await page.keyboard.press("Enter");
  await expect(question).toHaveCount(0);
  await expect(row.getByTestId("decided")).toContainText("troll");
  await expect(rows).toHaveCount(2);
  await expect(rows.locator(":focus")).toHaveCount(1);
});

test("comments held for review wait in the owner's queue until approved", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const { owner, video } = await makeCreator(request);
  const viewer = await createAccount(request, "viewer");
  const text = `承認まちのコメント ${suffix()}`;

  // The owner (this browser) turns on "review every comment" in the comment manager.
  await signInAs(page, owner);
  await page.goto("/settings/comments?tab=rules");
  await page.getByRole("switch", { name: /すべてのコメントを確認する/ }).click();
  await expect(async () => {
    const { settings } = await rpc<{ settings: { holdAll?: boolean } }>(
      request,
      `${MODERATION}/GetModerationSettings`,
      {},
      owner,
    );
    expect(settings.holdAll).toBe(true);
  }).toPass({ timeout: 15_000 });

  // A viewer comments: they are told it waits, and nobody else sees it.
  const viewerPage = await secondBrowser(browser, page, baseURL, viewer);
  await openThread(viewerPage, video.shortId);
  await post(viewerPage, text);
  await expect(
    viewerPage.getByText("コメントを送ったよ！投稿者が確認したら表示されるよ"),
  ).toBeVisible();
  await expect(commentWith(viewerPage, text).getByText("確認待ち", { exact: true })).toBeVisible();
  // Their own list has it, and the number is that list's; for everybody else there is none.
  await expect(thread(viewerPage).getByTestId("comment-count")).toHaveText("1件");
  const comments = await rpc<{ comments?: unknown[]; totalCount?: string | number }>(
    request,
    `${COMMENTS}/ListComments`,
    { subject: { type: "SUBJECT_TYPE_VIDEO", id: video.id } },
    me,
  );
  expect(comments.comments ?? []).toHaveLength(0);
  expect(Number(comments.totalCount ?? 0)).toBe(0);

  // It is in the owner's queue, with the reason; approving publishes it.
  await page.goto("/settings/comments");
  const row = page.getByTestId("comment-row").filter({ hasText: text });
  await expect(row).toBeVisible();
  await expect(row).toContainText("すべてのコメントを確認する設定");
  await expect(row).toContainText(video.title);
  await expect(page.getByRole("tab", { name: /確認待ち/ })).toContainText("1");
  await row.getByRole("button", { name: "承認する" }).click();
  await expect(row.getByTestId("decided")).toHaveText("コメントを承認したよ！");

  // The viewer sees their comment go public without reloading.
  await expect(commentWith(viewerPage, text).getByText("確認待ち", { exact: true })).toHaveCount(0);
  await expect(thread(viewerPage).getByTestId("comment-count")).toHaveText("1件");
  // It is listed under "received", published; hiding it takes it out of public view again.
  await page.getByRole("tab", { name: "届いたコメント" }).click();
  const received = page.getByTestId("comment-row").filter({ hasText: text });
  await received.getByRole("button", { name: "非表示にする" }).click();
  await expect(received.getByText("非表示", { exact: true })).toBeVisible();
  await expect(commentWith(viewerPage, text).getByText("非表示", { exact: true })).toBeVisible();
  await viewerPage.context().close();
});

test("blocked words send a comment to review; a blocked commenter can be unblocked", async ({
  page,
  me: _me,
  request,
}) => {
  const { owner, video } = await makeCreator(request);
  const troll = await createAccount(request, "troll");
  await signInAs(page, owner);

  // Add a blocked word in the rules.
  await page.goto("/settings/comments?tab=rules");
  await page.getByLabel(/言葉を入力/).fill("ネタバレ");
  await page.getByRole("button", { name: "追加" }).click();
  await expect(page.getByRole("list", { name: "ブロックする言葉" })).toContainText("ネタバレ");
  await expect(async () => {
    const { settings } = await rpc<{ settings: { blockedWords?: string[] } }>(
      request,
      `${MODERATION}/GetModerationSettings`,
      {},
      owner,
    );
    expect(settings.blockedWords).toEqual(["ネタバレ"]);
  }).toPass({ timeout: 15_000 });

  // A comment with the word is held; one without is published.
  const held = await writeComment(request, troll, video.id, `ネタバレするね ${suffix()}`);
  expect(held.status).toBe("COMMENT_STATUS_HELD");
  expect(
    (await writeComment(request, troll, video.id, `ふつうのコメント ${suffix()}`)).status,
  ).toBe("COMMENT_STATUS_PUBLISHED");

  // The queue shows why; the owner blocks its author from there.
  await page.getByRole("tab", { name: /確認待ち/ }).click();
  const row = page.getByTestId("comment-row").filter({ hasText: "ネタバレするね" });
  await expect(row).toContainText("ブロックした言葉が入っているよ");
  await row.getByRole("button", { name: "trollのメニュー" }).click();
  await page.getByRole("menuitem", { name: "コメントをブロック" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "コメントをブロック" }).click();
  await expect(row.getByTestId("decided")).toHaveText("trollさんのコメントをブロックしたよ");

  // They are listed as blocked, and can be let back in.
  await page.getByRole("tab", { name: "ブロック中" }).click();
  await expect(page.getByText(`@${troll.handle}`)).toBeVisible();
  await page.getByRole("button", { name: "解除する" }).click();
  await expect(page.getByText("trollさんのブロックを解除したよ")).toBeVisible();
  await expect(page.getByText("ブロックしている人はいないよ")).toBeVisible();

  // Removing the word.
  await page.getByRole("tab", { name: "ルール" }).click();
  await page.getByRole("button", { name: "「ネタバレ」を外す" }).click();
  await expect(page.getByText("まだ登録していないよ")).toBeVisible();
});

test("mentions are suggested while typing and become links; a comment can be edited", async ({
  page,
  me: _me,
  request,
}) => {
  const { video } = await makeCreator(request);
  const friend = await createAccount(request, "mention");
  await openThread(page, video.shortId);

  const field = thread(page).getByLabel("コメントを書く…");
  await field.click();
  await field.pressSequentially(`すごい！ @${friend.handle.slice(0, 9)}`);
  const option = page.getByRole("option").filter({ hasText: `@${friend.handle}` });
  await expect(option).toBeVisible();
  await option.click();
  await expect(field).toHaveValue(`すごい！ @${friend.handle} `);
  await field.pressSequentially("も見て");
  await thread(page).getByRole("button", { name: "コメント", exact: true }).click();

  const comment = commentWith(page, "すごい！");
  await expect(comment.getByRole("link", { name: `@${friend.handle}` })).toHaveAttribute(
    "href",
    `/u/${friend.handle}`,
  );

  // Edit it: the text changes and says so. (While editing, the old words are not on screen to find the comment by.)
  await comment.getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "編集する" }).click();
  const editing = thread(page).getByTestId("comment").first();
  // Escape that takes back a Japanese conversion (keyCode 229, as the input method sends it)
  // leaves the edit open; it belongs to the input method.
  await editing.getByLabel("編集する").evaluate((field) => {
    const takeBack = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(takeBack, "keyCode", { value: 229 });
    field.dispatchEvent(takeBack);
  });
  await expect(editing.getByLabel("編集する")).toBeVisible();
  // Emptied, there is nothing to save.
  await editing.getByLabel("編集する").fill("   ");
  await expect(editing.getByRole("button", { name: "保存する" })).toBeDisabled();
  await editing.getByLabel("編集する").fill("やっぱりこっち！");
  // Ctrl+Enter while a conversion is under way saves nothing: the text is not settled yet.
  await imeControlEnter(editing.getByLabel("編集する"));
  await expect(editing.getByLabel("編集する")).toBeVisible();
  await expect(editing.getByText("編集済み")).toHaveCount(0);
  await editing.getByRole("button", { name: "保存する" }).click();
  await expect(commentWith(page, "やっぱりこっち！")).toContainText("編集済み");
  await expect(commentWith(page, "すごい！")).toHaveCount(0);
});

test("over a keyboard a comment's last line and its buttons are in view, however long it gets", async ({
  page,
  me: _me,
  request,
}) => {
  test.skip(page.viewportSize()!.width >= 768, "a wide screen has no keyboard on it");
  const { video } = await makeCreator(request);
  await page.setViewportSize({ width: 412, height: 786 });
  await openThread(page, video.shortId);
  const composer = page.getByTestId("comment-composer").first();
  const words = composer.getByRole("textbox");
  const send = composer.getByRole("button", { name: "コメント", exact: true });
  const scrolled = () => page.getByTestId("watch-page").evaluate((element) => element.scrollTop);
  await words.click();
  // What a Japanese keyboard leaves of the page, then with its row of suggestions (docs/develop/ui.md).
  await page.setViewportSize({ width: 412, height: 474 });
  await page.keyboard.type("か");
  await expect(send).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 412, height: 429 });
  await expect(send).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  // It gets higher with no jump: the page moves by the line that came, if at all.
  let top = await scrolled();
  for (let line = 0; line < 9; line++) {
    await page.keyboard.press("Enter");
    await page.keyboard.type("か");
    const now = await scrolled();
    expect(Math.abs(now - top)).toBeLessThanOrEqual(26);
    top = now;
  }
  await expect(send).toBeInViewport({ ratio: 1 });
  // Nor are the lines typed last behind the player, which sticks to the top.
  const player = (await page.getByTestId("video-player").boundingBox())!;
  const field = (await words.boundingBox())!;
  expect(field.y + field.height).toBeGreaterThan(player.y + player.height + 72);
});

test("1000 emoji fit in a comment, as the server counts them; one more does not", async ({
  page,
  request,
  me: _me,
}) => {
  const { video } = await makeCreator(request);
  await openThread(page, video.shortId);
  const field = thread(page).getByLabel("コメントを書く…");
  // The field is drawn before it is shown, and takes no focus until then.
  await field.click();
  // Pasted: the field keeps all of them (each emoji is two UTF-16 units).
  await page.keyboard.insertText("😺".repeat(1000));
  await expect(thread(page).getByTestId("composer-left")).toHaveText("0");
  const send = thread(page).getByRole("button", { name: "コメント", exact: true });
  await expect(send).toBeEnabled();
  await page.keyboard.insertText("😺");
  await expect(thread(page).getByTestId("composer-left")).toHaveText("-1");
  await expect(send).toBeDisabled();
});

test("a comment can carry a picture and a moment of the video", async ({
  page,
  me: _me,
  request,
}) => {
  const { video } = await makeCreator(request);
  await openThread(page, video.shortId);
  // Stop the video somewhere after the start, so "now" is a known moment.
  await expect
    .poll(
      () => page.locator("video").evaluate((element: HTMLVideoElement) => element.currentTime),
      { timeout: 30_000 },
    )
    .toBeGreaterThan(2);
  await page.keyboard.press("5");
  await page.keyboard.press("k");
  await expect(page.getByTestId("video-player")).toHaveAttribute("data-state", "paused");

  const field = thread(page).getByLabel("コメントを書く…");
  await field.fill("ここ好き");
  await thread(page).getByRole("button", { name: "追加する" }).click();
  await page.getByRole("menuitem", { name: "いまの再生位置をつける" }).click();
  await page.getByTestId("comment-image").setInputFiles(picture());
  await keepAsIs(page);
  await expect(thread(page).getByRole("button", { name: "画像を外す" })).toBeVisible();
  // The post button waits for the upload.
  await expect(thread(page).getByRole("button", { name: "コメント", exact: true })).toBeEnabled({
    timeout: 30_000,
  });
  await thread(page).getByRole("button", { name: "コメント", exact: true }).click();

  const comment = commentWith(page, "ここ好き");
  await expect(comment.getByRole("button", { name: "画像を大きく見る" })).toBeVisible();
  // The moment is a button that takes the player there.
  await page.keyboard.press("0");
  await expect
    .poll(() => page.locator("video").evaluate((element: HTMLVideoElement) => element.currentTime))
    .toBeLessThan(2);
  await comment.getByRole("button", { name: /0:1\d にジャンプ/ }).click();
  await expect
    .poll(() => page.locator("video").evaluate((element: HTMLVideoElement) => element.currentTime))
    .toBeGreaterThanOrEqual(10);

  // The picture opens larger.
  await comment.getByRole("button", { name: "画像を大きく見る" }).click();
  await expect(page.getByRole("dialog").getByRole("img")).toBeVisible();
});

test("my comments lead back to where they were written, highlighted; newest-first sorting", async ({
  page,
  me,
  request,
}) => {
  const { video } = await makeCreator(request);
  const other = await createAccount(request, "other");
  const first = `さいしょのコメント ${suffix()}`;
  const second = `あとのコメント ${suffix()}`;
  await writeComment(request, other, video.id, first);
  const mine = await writeComment(request, me, video.id, second);

  // Newest first puts the later comment on top.
  await openThread(page, video.shortId);
  await thread(page).getByRole("radio", { name: "新しい順" }).click();
  await expect(thread(page).getByTestId("comment").first()).toContainText(second);
  await expect(thread(page).getByTestId("comment").nth(1)).toContainText(first);

  // "My comments" lists what this person wrote, with what it is on.
  await page.goto("/settings/comments?tab=mine");
  const row = page.getByTestId("comment-row").filter({ hasText: second });
  await expect(row).toContainText(video.title);
  await expect(page.getByTestId("comment-row").filter({ hasText: first })).toHaveCount(0);

  // The row opens the video at that comment.
  await row.getByRole("link").click();
  await expect(page).toHaveURL(new RegExp(`/watch/${video.shortId}\\?comment=${mine.id}`));
  await expect(page.locator(`[data-comment-id="${mine.id}"]`)).toHaveClass(/ring-brand/);
});

test("with comments turned off, viewers are told and cannot write", async ({
  page,
  me: _me,
  request,
}) => {
  const { owner, video } = await makeCreator(request);
  await writeComment(request, owner, video.id, "オフにする前のコメント");
  await rpc(request, `${VIDEOS}/UpdateVideo`, { videoId: video.id, commentsEnabled: false }, owner);

  await openThread(page, video.shortId);
  await expect(thread(page).getByText("コメントはオフになっているよ")).toBeVisible();
  await expect(thread(page).getByLabel("コメントを書く…")).toHaveCount(0);
  await expect(thread(page).getByTestId("comment")).toHaveCount(0);
});
