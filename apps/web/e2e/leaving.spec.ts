import type { Locator, Page } from "@playwright/test";
import { createCommunity, createThread, firstChannelId } from "./communities";
import { likedNote } from "./notes";
import { underWorker } from "./server";
import { expect, rpc, test } from "./support";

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

test("a note that was liked stays liked", async ({ page, request, me }) => {
  const { path, liked } = await likedNote(request, me);
  await page.goto(path);
  await pressAndLeave(page.getByRole("button", { name: "いいね" }).first());
  await page.waitForURL("about:blank");
  await expect.poll(liked).toBe(true);
});

/** Lets time pass for the page; the server's stands still, so its token is good there all the while. */
async function pageClock(page: Page) {
  await page.clock.install();
  return (seconds: number) => page.clock.fastForward(seconds * 1000);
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

for (const how of ["left", "left for a page slow to come", "closed"] as const)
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
    await underWorker(page).route(/AuthService\/RefreshToken$/, () => {});
    const asked = page.waitForRequest(/AuthService\/RefreshToken$/);
    await pass(16 * 60);
    await asked;
    if (how === "left") {
      await pressAndLeave(like);
      await page.waitForURL("about:blank");
    } else if (how === "left for a page slow to come") {
      // The page runs on meanwhile; what it asks for may have been ended already.
      await page.route("**/slow-page", async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1_000));
        await route.fulfill({ contentType: "text/html", body: "here" });
      });
      await like.evaluate((element: HTMLElement) => {
        element.click();
        location.assign("/slow-page");
      });
      await page.waitForURL("**/slow-page");
    } else {
      // Another page keeps the browser open.
      await context.newPage();
      await like.click();
      await page.close();
    }
    await expect.poll(liked).toBe(true);
  });
