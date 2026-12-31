import fs from "node:fs";
import { create, fromJson, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { shorts } from "@tokuly/api";
import { createCommunity, createThread, firstChannelId, join, unique } from "./communities";
import { postVlog } from "./moments";
import { type Account, befriend, createAccount, expect, rpc, test } from "./support";
import { makeShort, makeTestVideo, makeVideo, makeVideoChannel } from "./videos";

/**
 * An address the server publishes for a comment (`?comment=<id>`, a community's `?reply=<id>`) opens
 * the thing with that comment in view, and nothing moves once it is shown.
 */

const COMMENTS = "tokuly.engagement.v1.CommentService";

// The videos are processed first.
test.describe.configure({ timeout: 180_000 });

/** Writes a comment on something, as `author`. */
async function comment(
  request: APIRequestContext,
  author: Account,
  subject: { type: string; id: string },
  text: string,
  parentId?: string,
): Promise<string> {
  const answer = await rpc<{ comment: { id: string } }>(
    request,
    `${COMMENTS}/CreateComment`,
    { subject: { type: `SUBJECT_TYPE_${subject.type}`, id: subject.id }, text, parentId },
    author,
  );
  return answer.comment.id;
}

/** Waits until the person is told of that comment. */
async function told(request: APIRequestContext, person: Account, id: string): Promise<void> {
  await expect
    .poll(
      async () => {
        const { notifications = [] } = await rpc<{ notifications?: { path: string }[] }>(
          request,
          "tokuly.notify.v1.InboxService/ListNotifications",
          {},
          person,
        );
        return notifications.some((each) => each.path.includes(id));
      },
      { timeout: 20_000 },
    )
    .toBe(true);
}

/**
 * Opens the notification of the comment `id` from the inbox: `linked` comes in view, and stays where it was first
 * seen while the rest of the page loads.
 */
async function opensInView(page: Page, id: string, linked: Locator): Promise<void> {
  await page.goto("/notifications");
  await page.getByRole("main").locator(`a[href*="${id}"]`).first().click({ timeout: 20_000 });
  // The page is drawn before it is shown (`Held`): what is not to be seen yet may still take its place.
  await expect(linked).toBeVisible({ timeout: 20_000 });
  await expect(linked).toBeInViewport({ ratio: 1, timeout: 20_000 });
  // A sheet slides in with it; from there on nothing moves.
  await linked.evaluate((element) =>
    Promise.all(
      document
        .getAnimations()
        .filter((each) => (each.effect as KeyframeEffect | null)?.target?.contains(element))
        .map((each) => each.finished.catch(() => undefined)),
    ),
  );
  const seen = await linked.boundingBox();
  const moves: unknown[] = [];
  for (let turn = 0; turn < 20; turn++) {
    await page.waitForTimeout(100);
    const now = await linked.boundingBox();
    if (now?.y !== seen?.y) moves.push(now);
  }
  expect(moves, `moved from ${JSON.stringify(seen)}`).toEqual([]);
}

const linkedComment = (page: Page, id: string) => page.locator(`[data-comment-id="${id}"]`);

test("a notification of a comment on a video, a short and a vlog opens with it in view", async ({
  page,
  me,
  request,
}, info) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await makeVideoChannel(request, me, "ちゃんねる");
  const file = makeTestVideo(`linked-${info.workerIndex}`, { width: 320, height: 180, seconds: 3 });
  const tall = makeTestVideo(`linked-tall-${info.workerIndex}`, {
    width: 180,
    height: 320,
    seconds: 3,
  });
  const [video, short, vlog] = await Promise.all([
    makeVideo(request, me, file, `どうが ${unique()}`),
    makeShort(request, me, tall, `ショート ${unique()}`),
    postVlog(request, me, { caption: "おひる" }),
  ]);
  fs.rmSync(file, { force: true });
  fs.rmSync(tall, { force: true });

  const subjects = [
    { type: "VIDEO", id: video.id },
    { type: "SHORT", id: short.id },
    { type: "VLOG", id: vlog },
  ];
  for (const subject of subjects) {
    const id = await comment(request, friend, subject, `みたよ ${unique()}`);
    // Newer ones stand above it, more than a screen of them.
    for (let index = 1; index <= 12; index++)
      await comment(request, friend, subject, `つぎ ${index}`);
    await told(request, me, id);
    await opensInView(page, id, linkedComment(page, id));

    // An answer deep under a comment comes in view as well.
    const root = await comment(request, me, subject, `しつもん ${unique()}`);
    const answer = await comment(request, friend, subject, `こたえ ${unique()}`, root);
    for (let index = 1; index <= 8; index++)
      await comment(request, friend, subject, `ほかの ${index}`, root);
    await told(request, me, answer);
    await opensInView(page, answer, linkedComment(page, answer));
  }
});

test("a sheet opened by a link stays closed once it is closed, and opens again by its button", async ({
  page,
  server,
  me,
  request,
}, info) => {
  await makeVideoChannel(request, me, "ちゃんねる");
  const tall = makeTestVideo(`linked-close-${info.workerIndex}`, {
    width: 180,
    height: 320,
    seconds: 3,
  });
  const short = await makeShort(request, me, tall, `ショート ${unique()}`);
  fs.rmSync(tall, { force: true });
  const id = await comment(request, me, { type: "SHORT", id: short.id }, "メモ");

  // A feed with few shorts brings the same one round again, page after page, until the first pages are
  // let go: then several slides of it are there at once.
  const again = await rpc<{ short: never }>(
    request,
    "tokuly.shorts.v1.ShortService/GetShort",
    { shortId: short.id },
    me,
  );
  let pages = 0;
  await server.route("**/GetForYouFeed*", (route) => {
    const feed = create(shorts.GetForYouFeedResponseSchema, {
      items: [
        {
          short: fromJson(shorts.ShortSchema, again.short, { ignoreUnknownFields: true }),
          repeat: true,
        },
      ],
      page: { nextCursor: `again-${pages++}`, hasMore: true },
    });
    return route.fulfill({
      contentType: "application/proto",
      body: Buffer.from(toBinary(shorts.GetForYouFeedResponseSchema, feed)),
    });
  });
  const slides = page.locator(`[data-testid="short-slide"][data-short-id="${short.shortId}"]`);

  await page.goto(`/shorts/${short.shortId}?comment=${id}`);
  const sheet = page.getByRole("dialog");
  await expect(sheet.locator(`[data-comment-id="${id}"]`)).toBeInViewport();
  await expect.poll(() => slides.count()).toBeGreaterThan(1);
  await expect(sheet).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await page.waitForTimeout(500);
  await expect(sheet).toHaveCount(0);
  await page
    .getByRole("button", { name: /^コメント/ })
    .first()
    .click();
  await expect(sheet.locator(`[data-comment-id="${id}"]`)).toBeVisible();
});

test("a notification of a reply in a community thread opens with it in view", async ({
  page,
  me,
  request,
}) => {
  const member = await createAccount(request, "member");
  const community = await createCommunity(request, me);
  await join(request, community, me, member);
  const channelId = await firstChannelId(request, community, me);
  const thread = await createThread(request, channelId, me, `ながいスレッド ${unique()}`);
  const reply = async (author: Account, body: string) =>
    (
      await rpc<{ reply: { id: string } }>(
        request,
        "tokuly.community.v1.CommunityBoardService/CreateReply",
        { threadId: thread.id, body },
        author,
      )
    ).reply.id;
  // Past the first page (30), and with more below it.
  for (let index = 1; index <= 34; index++) await reply(me, `メモ ${index}`);
  const answer = `とどいたよ ${unique()}`;
  const id = await reply(member, answer);
  for (let index = 1; index <= 12; index++) await reply(me, `つづき ${index}`);
  await told(request, me, id);
  await opensInView(page, id, page.getByTestId("community-reply").filter({ hasText: answer }));
});

test("a link to a comment on a playlist opens with it in view", async ({ page, me, request }) => {
  await makeVideoChannel(request, me, "ちゃんねる");
  const { playlist } = await rpc<{ playlist: { id: string; shortId: string } }>(
    request,
    "tokuly.video.v1.PlaylistService/CreatePlaylist",
    { title: `リスト ${unique()}`, visibility: "VISIBILITY_PUBLIC" },
    me,
  );
  const subject = { type: "PLAYLIST", id: playlist.id };
  const friend = await createAccount(request, "friend");
  const id = await comment(request, friend, subject, `すき ${unique()}`);
  for (let index = 1; index <= 12; index++)
    await comment(request, friend, subject, `つぎ ${index}`);
  await told(request, me, id);
  await opensInView(page, id, linkedComment(page, id));
});
