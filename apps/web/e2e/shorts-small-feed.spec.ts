import fs from "node:fs";
import { create, fromBinary, fromJson, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Page } from "@playwright/test";
import { shorts } from "@tokuly/api";
import type { Server } from "./server";
import { type Account, expect, rpc, test } from "./support";
import { makeShort, makeTestVideo, makeVideoChannel, type Short } from "./videos";

/**
 * A for-you feed of few shorts brings them round and round, and the feed lets its first pages go while
 * the viewer swipes on. The short on screen is not touched by that: its slide is the same one, so it
 * neither starts over nor closes what was opened from it, and the feed does not slip by one.
 */

test.describe.configure({ timeout: 180_000 });

/** Shorts of this feed on a page: few, so that a page is let go every other swipe. */
const PAGE = 2;
/** Swipes: well past the pages a feed holds. */
const SWIPES = 16;
/** How long a page takes to come (ms): it lands while the short that asked for it is on screen. */
const ANSWER = 400;

async function threeShorts(request: APIRequestContext, me: Account): Promise<Short[]> {
  await makeVideoChannel(request, me, "ちゃんねる");
  const file = makeTestVideo(`few-${process.pid}`, { width: 180, height: 320, seconds: 6 });
  const made: Short[] = [];
  for (const caption of ["いち", "に", "さん"])
    made.push(await makeShort(request, me, file, caption));
  fs.rmSync(file, { force: true });
  return made;
}

/** Answers the for-you feed with `few`, over and over, `PAGE` at a time. */
async function feedOf(server: Server, request: APIRequestContext, me: Account, few: Short[]) {
  const whole = await Promise.all(
    few.map(async ({ id }) => {
      const { short } = await rpc<{ short: never }>(
        request,
        "tokuly.shorts.v1.ShortService/GetShort",
        { shortId: id },
        me,
      );
      return fromJson(shorts.ShortSchema, short, { ignoreUnknownFields: true });
    }),
  );
  await server.route("**/GetForYouFeed*", async (route) => {
    const asked = fromBinary(
      shorts.GetForYouFeedRequestSchema,
      route.request().postDataBuffer() ?? Buffer.alloc(0),
    );
    const from = Number(asked.page?.cursor || 0);
    const items = Array.from({ length: PAGE }, (_, index) => ({
      short: whole[(from + index) % whole.length],
      repeat: from + index >= whole.length,
    }));
    const feed = create(shorts.GetForYouFeedResponseSchema, {
      items,
      page: { nextCursor: String(from + PAGE), hasMore: true },
    });
    await new Promise((resolve) => setTimeout(resolve, ANSWER));
    return route.fulfill({
      contentType: "application/proto",
      body: Buffer.from(toBinary(shorts.GetForYouFeedResponseSchema, feed)),
    });
  });
}

/** Swipes on `SWIPES` times: which short each stop shows, and the stops whose slide was made anew. */
async function swipeOn(page: Page): Promise<{ seen: string[]; again: number[] }> {
  const current = page.locator('[data-testid="short-slide"]:not([data-state="idle"])');
  const seen: string[] = [];
  const again: number[] = [];
  await expect(current).toHaveAttribute("data-state", "playing", { timeout: 30_000 });
  for (let stop = 0; stop <= SWIPES; stop++) {
    if (stop > 0) {
      const from = await page
        .getByTestId("short-pager")
        .evaluate((pager) => Math.round(pager.scrollTop / pager.clientHeight));
      // What a swipe does to the scroller; its snapping does the rest.
      await page
        .getByTestId("short-pager")
        .evaluate((pager) => pager.scrollBy({ top: pager.clientHeight, behavior: "smooth" }));
      const slide = page.locator(`[data-index="${from + 1}"] [data-testid="short-slide"]`);
      await expect(slide).toHaveAttribute("data-state", /playing|loading/);
    }
    // Marked before the page this stop asks for is there; it comes, and the first one goes. By the
    // stop: a slide of the same short from an earlier one may be what takes its place.
    await current.evaluate((slide, at) => slide.setAttribute("data-marked", at), String(stop));
    seen.push((await current.getAttribute("data-short-id")) ?? "");
    await page.waitForTimeout(ANSWER + 500);
    const mark = await current.getAttribute("data-marked");
    if (mark !== String(stop) || (await current.getAttribute("data-short-id")) !== seen.at(-1))
      again.push(stop);
  }
  return { seen, again };
}

/** `count` shorts of the feed, from its start. */
const round = (few: Short[], count: number, from = 0) =>
  Array.from({ length: count }, (_, index) => few[(from + index) % few.length]?.shortId ?? "");

test("a feed that lets its first pages go leaves the short on screen alone", async ({
  page,
  server,
  me,
  request,
}) => {
  const few = await threeShorts(request, me);
  await feedOf(server, request, me, few);
  await page.goto("/shorts");
  expect(await swipeOn(page)).toEqual({ seen: round(few, SWIPES + 1), again: [] });
});

test("so does the feed behind a short opened by its link", async ({
  page,
  server,
  me,
  request,
}) => {
  const few = await threeShorts(request, me);
  await feedOf(server, request, me, few);
  const [first, opened, third] = few as [Short, Short, Short];
  await page.goto(`/shorts/${opened.shortId}`);
  // It leads the feed, whose own first showing of it is left out.
  expect(await swipeOn(page)).toEqual({
    seen: [opened.shortId, first.shortId, third.shortId, ...round(few, SWIPES - 2)],
    again: [],
  });
});
