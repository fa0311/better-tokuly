import { fromBinary, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { identity } from "@tokuly/api";
import { createCommunity, createThread, firstChannelId } from "./communities";
import { type Account, expect, rpc, test } from "./support";

const NOTES = "tokuly.notes.v1.NoteService";

// What a person changed is shown at once, and the server has it also when they left the page before
// it answered.

/** Presses it and leaves the page for another in one go, before anything could be answered. */
const pressAndLeave = (control: Locator) =>
  control.evaluate((element: HTMLElement) => {
    element.click();
    location.replace("about:blank");
  });

test("a switch that was flipped stays flipped", async ({ page, request, me }) => {
  await page.goto("/news/interests");
  const training = page.getByRole("switch", { name: /おすすめの改善に協力する/ });
  await expect(training).not.toBeChecked();
  await pressAndLeave(training);
  await page.waitForURL("about:blank");
  await expect
    .poll(async () => {
      const { consent } = await rpc<{ consent: { enabled?: boolean } }>(
        request,
        "tokuly.feed.v1.NewsService/GetNewsTrainingConsent",
        {},
        me,
      );
      return consent.enabled;
    })
    .toBe(true);
});

test("a thread that was followed stays followed", async ({ page, request, me }) => {
  const community = await createCommunity(request, me);
  const channelId = await firstChannelId(request, community, me);
  const thread = await createThread(request, channelId, me, "文化祭の出し物");
  await page.goto(`/g/${community.handle}/t/${thread.shortId}`);
  // Its author follows it from the start.
  await pressAndLeave(page.getByRole("button", { name: "フォロー中" }));
  await page.waitForURL("about:blank");
  await expect
    .poll(async () => {
      const read = await rpc<{ thread: { viewer?: { following?: boolean } } }>(
        request,
        "tokuly.community.v1.CommunityBoardService/GetThread",
        { threadId: thread.id },
        me,
      );
      return read.thread.viewer?.following ?? false;
    })
    .toBe(false);
});

/** A note of `me` and whether they like it, as the server has it. */
async function likedNote(request: APIRequestContext, me: Account) {
  const { version } = await rpc<{ version: string }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text: "きょうの夕焼けすごい", visibility: "VISIBILITY_FRIENDS" },
    me,
  );
  const liked = async () => {
    const read = await rpc<{ note: { viewer?: { liked?: boolean } } }>(
      request,
      `${NOTES}/GetNote`,
      { noteId: note.id },
      me,
    );
    return read.note.viewer?.liked ?? false;
  };
  return { path: `/notes/${note.id}`, liked };
}

test("a note that was liked stays liked", async ({ page, request, me }) => {
  const { path, liked } = await likedNote(request, me);
  await page.goto(path);
  await pressAndLeave(page.getByRole("button", { name: "いいね" }).first());
  await page.waitForURL("about:blank");
  await expect.poll(liked).toBe(true);
});

/**
 * Lets time pass for the page. The server's stands still, so each token the page is given is said to
 * end as much later: `pass` has moved the page's clock by then.
 */
async function pageClock(page: Page) {
  let passedMs = 0;
  await page.clock.install();
  await page.route(/AuthService\/RefreshToken$/, async (route) => {
    const response = await route.fetch();
    const answer = fromBinary(identity.AuthResponseSchema, await response.body());
    if (!answer.accessTokenExpiresAt) return route.fulfill({ response });
    answer.accessTokenExpiresAt.seconds += BigInt(passedMs / 1000);
    const body = Buffer.from(toBinary(identity.AuthResponseSchema, answer));
    await route.fulfill({ response, body });
  });
  return (seconds: number) => {
    passedMs += seconds * 1000;
    return page.clock.fastForward(seconds * 1000);
  };
}

test("a like on a page that lay open longer than its token lives stays too", async ({
  page,
  request,
  me,
}) => {
  const { path, liked } = await likedNote(request, me);
  const pass = await pageClock(page);
  await page.goto(path);
  const like = page.getByRole("button", { name: "いいね" }).first();
  await expect(like).toBeVisible();
  // A token lives for 15 minutes. Nobody touches the page; its last minute begins, and passes.
  const renewed = page.waitForResponse(/RefreshToken$/);
  await pass(14.5 * 60);
  await renewed;
  await pass(60);
  await pressAndLeave(like);
  await page.waitForURL("about:blank");
  await expect.poll(liked).toBe(true);
});

for (const how of ["left", "closed"] as const)
  test(`a like that still waits for the next token as its page is ${how} is sent without it`, async ({
    page,
    context,
    request,
    me,
  }) => {
    const { path, liked } = await likedNote(request, me);
    const pass = await pageClock(page);
    await page.goto(path);
    const like = page.getByRole("button", { name: "いいね" }).first();
    await expect(like).toBeVisible();
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    // The page's own renewal is not answered while the page lives.
    await page.route(/AuthService\/RefreshToken$/, () => {});
    const asked = page.waitForRequest(/AuthService\/RefreshToken$/);
    await pass(16 * 60);
    await asked;
    if (how === "left") {
      await pressAndLeave(like);
      await page.waitForURL("about:blank");
    } else {
      // Another page keeps the browser open.
      await context.newPage();
      await like.click();
      await page.close();
    }
    await expect.poll(liked).toBe(true);
  });
