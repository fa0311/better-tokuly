import fs from "node:fs";
import path from "node:path";
import type { APIRequestContext, Browser, Locator, Page } from "@playwright/test";
import { addMediaSheet } from "./media";
import { expectReadOverWhite } from "./readable";
import {
  type Account,
  test as baseTest,
  befriend,
  createAccount,
  expect,
  pressInToast,
  rpc,
  signInAs,
} from "./support";
import {
  makeShort as makeShortOf,
  makeTestVideo,
  makeVideoChannel,
  type Short,
  type VideoChannel,
} from "./videos";

const CHANNELS = "tokuly.video.v1.ChannelService";
const SHORTS = "tokuly.shorts.v1.ShortService";

// ───────────────────────────── Arranging state ─────────────────────────────

/** Length of the test video in seconds: long enough to count as watched, short enough to loop within a test. */
const VIDEO_SECONDS = 4;

/** The test video of this worker: see the `testVideo` fixture. */
let videoFile = "";

/** Every worker makes one small vertical test video before its first test (`makeTestVideo`). */
const test = baseTest.extend<object, { testVideo: string }>({
  testVideo: [
    // biome-ignore lint/correctness/noEmptyPattern: Playwright reads a fixture's dependencies from this pattern.
    async ({}, use) => {
      videoFile = makeTestVideo("short", {
        width: 180,
        height: 320,
        seconds: VIDEO_SECONDS,
      });
      await use(videoFile);
      fs.rmSync(videoFile, { force: true });
    },
    { scope: "worker", auto: true, timeout: 120_000 },
  ],
});

// These tests upload shorts and wait for the server to process them, and several watch for a while.
test.describe.configure({ timeout: 150_000 });

type Channel = VideoChannel;

function suffix(): string {
  return `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
}

const makeChannel = (request: APIRequestContext, owner: Account, name: string) =>
  makeVideoChannel(request, owner, name, "sh");

/** The worker's test video as a short of `owner` (`makeShort` of e2e/videos.ts). */
const makeShort = (
  request: APIRequestContext,
  owner: Account,
  caption: string,
  fields: Record<string, unknown> = {},
) => makeShortOf(request, owner, videoFile, caption, fields);

/** A creator with a channel, and a viewer who is their friend and subscribes to the channel. */
async function makeCreator(
  request: APIRequestContext,
  viewer?: Account,
): Promise<{ owner: Account; channel: Channel }> {
  const owner = await createAccount(request, "creator");
  const channel = await makeChannel(request, owner, `ダンス部${suffix()}`);
  if (viewer) {
    await befriend(request, owner, viewer);
    await rpc(request, `${CHANNELS}/Subscribe`, { channelId: channel.id }, viewer);
  }
  return { owner, channel };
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

// ───────────────────────────── The feed, from outside ─────────────────────────────

const isPhone = (page: Page): boolean => (page.viewportSize()?.width ?? 1000) < 600;

/** The slide of a short, wherever it is in the feed. */
const slideOf = (page: Page, short: Short): Locator =>
  page.locator(`[data-testid="short-slide"][data-short-id="${short.shortId}"]`);

/** The slide whose short is on screen. */
const currentSlide = (page: Page): Locator =>
  page.locator('[data-testid="short-slide"]:not([data-state="idle"])');

async function expectPlaying(page: Page, short: Short): Promise<void> {
  // The for-you feed brings a short round again where there are few: the visit on screen is the one.
  const slide = slideOf(page, short).and(currentSlide(page));
  await expect(slide).toHaveAttribute("data-state", "playing", { timeout: 30_000 });
  await expect
    .poll(
      () => slide.locator("video").evaluate((element: HTMLVideoElement) => element.currentTime),
      { timeout: 30_000 },
    )
    .toBeGreaterThan(0.2);
}

/** How many `<video>` elements the feed holds, and how many of them are playing. */
async function videos(page: Page): Promise<{ alive: number; playing: number }> {
  return page.evaluate(() => {
    const all = [...document.querySelectorAll("video")];
    return { alive: all.length, playing: all.filter((video) => !video.paused).length };
  });
}

/** Goes to the next short the way the device does: a swipe on a phone, the arrow key on a desktop. */
async function next(page: Page): Promise<void> {
  if (isPhone(page)) {
    // What a swipe does to the scroller; the snap points do the rest. The next short plays from halfway on, and a
    // height added to that is a turn cut short: it begins from a feed at rest.
    const pager = page.getByTestId("short-pager");
    const atRest = () =>
      pager.evaluate(async (element) => {
        const from = element.scrollTop;
        // The last pixel of a turn takes some frames, and a browser may drop what is asked for meanwhile.
        await new Promise((resolve) => setTimeout(resolve, 100));
        const { top } = element.getBoundingClientRect();
        const slides = [...element.querySelectorAll("[data-index]")];
        return (
          element.scrollTop === from &&
          slides.some((slide) => Math.abs(slide.getBoundingClientRect().top - top) < 1)
        );
      });
    await expect.poll(atRest).toBe(true);
    await pager.evaluate((element) =>
      element.scrollBy({ top: element.clientHeight, behavior: "smooth" }),
    );
  } else {
    await page.keyboard.press("ArrowDown");
  }
}

// ───────────────────────────── Tests ─────────────────────────────

test("a creator posts a vertical video with a caption; a subscribed friend finds it in their following feed", async ({
  page,
  me,
  request,
  browser,
  baseURL,
  testVideo,
}) => {
  const friend = await createAccount(request, "friend");
  const channel = await makeChannel(request, me, `ゆるダンス${suffix()}`);
  await befriend(request, me, friend);
  await rpc(request, `${CHANNELS}/Subscribe`, { channelId: channel.id }, friend);
  const tag = `bunkasai${suffix()}`;
  const caption = `文化祭のダンス！ ${suffix()}`;

  await page.goto("/shorts/new");
  await page.getByTestId("short-file").setInputFiles(testVideo);
  await expect(page.getByTestId("short-preview")).toBeVisible();
  await expect(page.getByTestId("trim-summary")).toContainText("まるごと使うよ");
  // The keyboard goes on at the video, which took the place of the button that chose it, and back.
  const chosen = page.getByRole("region", { name: path.basename(testVideo) });
  await expect(chosen).toBeFocused();
  await chosen.getByRole("button").press("Enter");
  await expect(page.getByRole("button", { name: /^たて動画をえらぶ/ }).last()).toBeFocused();
  await page.getByTestId("short-file").setInputFiles(testVideo);
  await expect(chosen).toBeFocused();

  // The caption: text, a hashtag, and a track by name.
  await page.getByRole("textbox", { name: "キャプション" }).fill(`${caption} #${tag}`);
  await page.getByRole("radio", { name: "曲名を書く" }).click();
  await page.getByLabel("曲名").fill("青春アンセム");
  await page.getByLabel("アーティスト").fill("Tokuly Band");

  // The cover is picked on the filmstrip.
  await page.getByRole("radio", { name: "動画からえらぶ" }).click();
  await expect(page.getByTestId("cover-filmstrip")).toBeVisible({ timeout: 20_000 });
  await page.getByTestId("cover-filmstrip").getByRole("button").nth(3).click();

  await page.getByRole("button", { name: "投稿する" }).click();

  // The studio list follows the processing by itself: the short goes live without a reload.
  await expect(page).toHaveURL(/\/shorts\/studio$/, { timeout: 60_000 });
  const row = page.getByTestId("my-short").filter({ hasText: caption });
  await expect(row.getByTestId("my-short-status")).toHaveText("公開中", { timeout: 90_000 });
  await expect(row).toContainText("公開中ともだち");

  // The friend subscribes to the channel: the short is in their following feed and plays.
  const friendPage = await secondBrowser(browser, page, baseURL, friend);
  await friendPage.goto("/shorts?tab=following");
  const slide = currentSlide(friendPage);
  await expect(slide.getByTestId("short-caption")).toContainText(caption);
  await expect(slide).toHaveAttribute("data-state", "playing", { timeout: 30_000 });
  await expect(slide.getByTestId("short-sound")).toContainText("青春アンセム · Tokuly Band");
  await expect(slide.getByRole("link", { name: `#${tag}` })).toBeVisible();
  await friendPage.context().close();
});

test("a short whose first play() was ended by its source being set plays all the same", async ({
  page,
  me,
  request,
}) => {
  const { owner } = await makeCreator(request, me);
  const short = await makeShort(request, owner, `はじまる ${suffix()}`);
  // What the browser does when the source is set in the moment play() was called: the call ends
  // with an AbortError and the video stays paused. By itself that happens only now and then.
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    const ended = new WeakSet<HTMLMediaElement>();
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      const playing = play.call(this);
      if (this.readyState < HTMLMediaElement.HAVE_FUTURE_DATA && !ended.has(this)) {
        ended.add(this);
        this.pause();
      }
      return playing;
    };
  });
  await page.goto("/shorts?tab=following");
  await expectPlaying(page, short);
});

test("a short whose clock is at its end before a picture was shown goes round all the same", async ({
  page,
  me,
  request,
}) => {
  const { owner } = await makeCreator(request, me);
  const short = await makeShort(request, owner, `おくれる ${suffix()}`);
  // On a busy machine the sound's clock runs on while no picture is decoded yet: the short is over
  // before it was seen. The stream has to be ended then, or `ended` never comes and it loads for ever.
  await page.addInitScript((end) => {
    const late = setInterval(() => {
      const video = document.querySelector<HTMLVideoElement>("[data-testid=short-slide] video");
      if (!video?.buffered.length || video.buffered.end(0) < end) return;
      clearInterval(late);
      video.currentTime = end;
    }, 5);
  }, VIDEO_SECONDS);
  await page.goto("/shorts?tab=following");
  await expectPlaying(page, short);
});

test("swiping goes to the next short; only the one on screen plays and at most two videos are alive", async ({
  page,
  me,
  request,
}) => {
  const { owner } = await makeCreator(request, me);
  // Newest first: the feed shows `third`, `second`, `first`.
  const first = await makeShort(request, owner, `1本目 ${suffix()}`);
  const second = await makeShort(request, owner, `2本目 ${suffix()}`);
  const third = await makeShort(request, owner, `3本目 ${suffix()}`);

  await page.goto("/shorts?tab=following");
  await expectPlaying(page, third);
  expect(await videos(page)).toEqual({ alive: 2, playing: 1 });
  // The feed is a page of みる: the tab bar stays, and the short ends above it.
  await expect(page.getByRole("navigation", { name: "main" }).locator("visible=true")).toHaveCount(
    1,
  );
  if (isPhone(page)) {
    const bar = await page
      .getByRole("navigation", { name: "main" })
      .locator(":scope > div")
      .boundingBox();
    const slide = await slideOf(page, third).boundingBox();
    expect(slide && bar && slide.y + slide.height).toBeLessThanOrEqual((bar?.y ?? 0) + 1);
  }

  await next(page);
  await expectPlaying(page, second);
  await expect(slideOf(page, third)).toHaveAttribute("data-state", "idle");
  // The one left behind gave its video back; the next one is loading ahead.
  await expect(slideOf(page, third).locator("video")).toHaveCount(0);
  await expect(slideOf(page, first).locator("video")).toHaveCount(1);
  expect(await videos(page)).toEqual({ alive: 2, playing: 1 });

  await next(page);
  await expectPlaying(page, first);
  await expect.poll(() => videos(page)).toEqual({ alive: 1, playing: 1 });

  // A tap pauses, another one plays.
  const surface = slideOf(page, first).locator("[data-surface]");
  await surface.click();
  await expect(slideOf(page, first)).toHaveAttribute("data-state", "paused");
  await surface.click();
  await expect(slideOf(page, first)).toHaveAttribute("data-state", "playing");

  // After the last one, the feed says that this was all that is new.
  await next(page);
  await expect(page.getByText("新しいショートは全部見たよ！ ✨")).toBeVisible();
  await expect.poll(async () => (await videos(page)).playing).toBe(0);

  // The sound switch is remembered.
  await page.getByTestId("short-mute").click();
  await expect(page.getByTestId("short-mute")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.getByTestId("short-mute")).toHaveAttribute("aria-pressed", "true");
});

test("on a desktop the keyboard and the mouse drive the feed", async ({ page, me, request }) => {
  test.skip(isPhone(page), "keys belong to a desktop");
  const { owner } = await makeCreator(request, me);
  const first = await makeShort(request, owner, `キー1 ${suffix()}`);
  const second = await makeShort(request, owner, `キー2 ${suffix()}`);

  await page.goto("/shorts?tab=following");
  await expectPlaying(page, second);
  await page.keyboard.press("j");
  await expectPlaying(page, first);
  await page.keyboard.press("ArrowUp");
  await expectPlaying(page, second);
  await page.keyboard.press("Space");
  await expect(slideOf(page, second)).toHaveAttribute("data-state", "paused");
  await page.keyboard.press("Space");
  await expect(slideOf(page, second)).toHaveAttribute("data-state", "playing");
  await page.keyboard.press("m");
  await expect(page.getByTestId("short-mute")).toHaveAttribute("aria-pressed", "true");
  // The buttons next to the stage do the same for a mouse.
  await page.getByRole("button", { name: "次のショート" }).click();
  await expectPlaying(page, first);

  // A mouse drags the feed along, and letting go lands on the short it was dragged towards.
  const pager = page.getByTestId("short-pager");
  const box = await pager.boundingBox();
  if (!box) throw new Error("no feed");
  const x = box.x + box.width / 2;
  const drag = async (from: number, to: number) => {
    await page.mouse.move(x, box.y + box.height * from);
    await page.mouse.down();
    for (let step = 1; step <= 8; step++) {
      await page.mouse.move(x, box.y + box.height * (from + ((to - from) * step) / 8));
      await page.waitForTimeout(16);
    }
    await page.mouse.up();
  };
  await drag(0.3, 0.7);
  await expectPlaying(page, second);
  // The drag was not a tap: the short it left was not paused on the way.
  await expect(slideOf(page, second)).toHaveAttribute("data-state", "playing");
  // A drag too short to turn the page lets the short come back.
  await drag(0.5, 0.45);
  await expectPlaying(page, second);
});

test("every press of an arrow key turns a page, also while the feed still turns", async ({
  page,
  me,
  request,
}) => {
  test.skip(isPhone(page), "keys belong to a desktop");
  const { owner } = await makeCreator(request, me);
  const shorts: Short[] = [];
  for (let index = 6; index > 0; index--)
    shorts.unshift(await makeShort(request, owner, `はやく${index} ${suffix()}`));
  const [first, , third, , , sixth] = shorts;
  if (!first || !third || !sixth) throw new Error("no shorts");

  await page.goto("/shorts?tab=following");
  await expectPlaying(page, first);
  for (let press = 0; press < 5; press++) await page.keyboard.press("ArrowDown", { delay: 80 });
  await expectPlaying(page, sixth);
  // In the order they were made: four up and one down.
  for (const key of ["ArrowUp", "ArrowUp", "ArrowUp", "ArrowUp", "ArrowDown"])
    await page.keyboard.press(key, { delay: 80 });
  await expectPlaying(page, third);
});

test("a viewer likes with a double tap, saves and comments while the short keeps playing", async ({
  page,
  me: _me,
  request,
}) => {
  const { owner } = await makeCreator(request);
  const short = await makeShort(request, owner, `いいねしてね ${suffix()}`);
  const text = `かわいい！ ${suffix()}`;

  await page.goto(`/shorts/${short.shortId}`);
  await expectPlaying(page, short);
  const slide = slideOf(page, short);

  // A double tap likes, with a heart where the finger was; a second double tap does not take it back.
  const like = slide.getByTestId("short-like");
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await slide.locator("[data-surface]").dblclick({ position: { x: 120, y: 260 } });
  await expect(slide.getByTestId("like-burst")).toBeVisible();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await expect(like).toContainText("1");
  await slide.locator("[data-surface]").dblclick({ position: { x: 120, y: 260 } });
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await expect(slide).toHaveAttribute("data-state", "playing");

  // Saved: the count moves and the short is on the saved page, and once with everything else saved.
  const save = slide.getByTestId("short-save");
  await save.click();
  await expect(page.getByText("保存したよ！")).toBeVisible();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await expect(save).toContainText("1");

  // Comments open as a sheet over the short, which keeps playing.
  await slide.getByTestId("short-comments").click();
  const sheet = page.getByRole("dialog", { name: "コメント" });
  const box = sheet.getByLabel("コメントを書く…");
  await expect(sheet.getByText("まだコメントがないよ")).toBeVisible();
  await expect.poll(() => sheet.evaluate((element) => element.getAnimations().length)).toBe(0);
  const top = (await box.boundingBox())?.y;
  await box.fill(text);
  await sheet.getByRole("button", { name: "コメント", exact: true }).click();
  const comment = sheet.getByTestId("comment").filter({ hasText: text });
  await expect(comment).toBeVisible();
  // The first comment takes the place of "none yet", and the box typed in stays where it was.
  expect((await box.boundingBox())?.y).toBe(top);

  // A reply opens in view, and sent or given up it gives the focus back to the button it came from.
  const reply = comment.getByRole("button", { name: "返信する" }).first();
  await reply.press("Enter");
  const answer = sheet.getByLabel("返信を書く…");
  await expect(answer).toBeFocused();
  await expect(answer).toBeInViewport({ ratio: 1 });
  await answer.fill("わかる！");
  await answer.press("Control+Enter");
  await expect(answer).toHaveCount(0);
  await expect(reply).toBeFocused();
  await expect(slide).toHaveAttribute("data-state", "playing");
  await sheet.getByRole("button", { name: "閉じる", exact: true }).click();
  // The comment and its reply.
  await expect(slide.getByTestId("short-comments")).toContainText("2");

  await page.goto("/bookmarks?kind=short");
  await expect(page.getByTestId("bookmark")).toHaveCount(1);
  await page.goto("/shorts/saved");
  await expect(page.getByTestId("short-tile")).toHaveCount(1);
  // Likes reach the liked list a moment later.
  await page.getByRole("tab", { name: "いいね" }).click();
  await expect(async () => {
    await page.reload();
    await expect(page.getByTestId("short-tile")).toHaveCount(1, { timeout: 8_000 });
  }).toPass({ timeout: 60_000 });
});

test("on a phone on its side, and in every other window, no button of a short lies under another", async ({
  page,
  me,
  request,
}) => {
  const { owner } = await makeCreator(request, me);
  const caption = `よこむき ${suffix()} ${"ながいせつめい ".repeat(12)}`;
  const short = await makeShort(request, owner, caption);
  for (const path of ["/shorts", `/shorts/${short.shortId}`]) {
    await page.goto(path);
    for (const [width, height] of [
      [568, 320],
      [844, 390],
      [320, 568],
      [390, 844],
      [1280, 800],
    ] as const) {
      await page.setViewportSize({ width, height });
      const slide = currentSlide(page);
      await expect(slide.getByTestId("short-like")).toBeVisible();
      const stage = page.getByTestId("short-stage");
      // Each is what a press in its middle meets, whole on the stage.
      const covered = () =>
        stage.evaluate((element) => {
          const frame = element.getBoundingClientRect();
          const on = (box: DOMRect) => box.bottom > frame.top && box.top < frame.bottom;
          const buttons = [...element.querySelectorAll<HTMLElement>("button, [role=tab], a[href]")]
            .filter((button) => !button.matches("[data-surface]") && !button.closest("p"))
            .filter(
              (button) =>
                button.closest('[data-testid="content-actions"]') ||
                button.closest("[data-stage-bar]"),
            )
            .map((button) => ({ button, box: button.getBoundingClientRect() }))
            .filter(({ box }) => on(box));
          return buttons
            .filter(({ button, box }) => {
              const met = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
              const inside =
                box.left >= frame.left &&
                box.right <= frame.right &&
                box.top >= frame.top &&
                box.bottom <= frame.bottom;
              return !inside || !(button.contains(met) || met?.contains(button));
            })
            .map(({ button }) => button.getAttribute("aria-label") ?? button.textContent);
        });
      await expect.poll(covered, `${path} at ${width}×${height}`).toEqual([]);
      // The words have all the room beside them: the actions keep none they do not fill.
      const unused = await slide.getByTestId("content-actions").evaluate((actions) => {
        const boxes = [...actions.querySelectorAll("button")].map((it) =>
          it.getBoundingClientRect(),
        );
        const free = Number.parseFloat(getComputedStyle(actions).paddingInlineStart);
        return (
          Math.min(...boxes.map(({ left }) => left)) - actions.getBoundingClientRect().left - free
        );
      });
      expect(unused, `${path} at ${width}×${height}`).toBeLessThan(8);
    }
    await page.setViewportSize({ width: 568, height: 320 });
    await currentSlide(page).getByTestId("short-comments").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByTestId("short-mute").click();
  }
});

test("“not interested” takes a short out of the feed, and undo brings it back", async ({
  page,
  me,
  request,
}) => {
  const { owner } = await makeCreator(request, me);
  const older = await makeShort(request, owner, `のこる ${suffix()}`);
  const newer = await makeShort(request, owner, `きえる ${suffix()}`);

  await page.goto("/shorts?tab=following");
  await expectPlaying(page, newer);
  await slideOf(page, newer).getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "興味なし" }).click();
  await expect(page.getByText("おすすめに出にくくするね")).toBeVisible();
  await expect(slideOf(page, newer)).toHaveCount(0);
  await expectPlaying(page, older);

  // Taken back at once.
  await pressInToast(page.getByRole("button", { name: "元にもどす" }));
  await expect(slideOf(page, newer)).toHaveCount(1);

  // And for good this time: it stays away after a reload, also among what was seen before.
  await slideOf(page, newer).getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "興味なし" }).click();
  await expect(slideOf(page, newer)).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("新しいショートは全部見たよ！ ✨")).toBeVisible();
  await page.getByRole("button", { name: "見たショートももう一度" }).click();
  await expectPlaying(page, older);
  await expect(slideOf(page, newer)).toHaveCount(0);
});

test("a hashtag page lists the short, and a short opened from it swipes on through the tag", async ({
  page,
  me: _me,
  request,
}) => {
  const { owner } = await makeCreator(request);
  const tag = `neko${suffix()}`;
  const first = await makeShort(request, owner, `ねこ1 #${tag}`);
  const second = await makeShort(request, owner, `ねこ2 #${tag}`);

  await page.goto(`/shorts/tags/${tag}`);
  await expect(page.getByRole("heading", { name: `#${tag}` })).toBeVisible();
  // The tag has its line: on a phone the choice of order goes below it, not beside it.
  const heading = await page.getByRole("heading", { name: `#${tag}` }).boundingBox();
  expect(heading?.height).toBeLessThan(40);
  // The header says what kind of page it is, the page which tag.
  await expect(page.getByRole("heading", { name: "ハッシュタグ" })).toBeVisible();
  await expect(page.getByTestId("hashtag-counts")).toContainText("ショート 2本");
  await page.getByRole("radio", { name: "新着" }).click();
  const tiles = page.getByTestId("short-tile");
  await expect(tiles).toHaveCount(2);

  await expectReadOverWhite(page, tiles.first());

  // The older one is second in "recent": it opens where it stands, with the newer one before it.
  await tiles.nth(1).click();
  await expect(page).toHaveURL(new RegExp(`/shorts/${first.shortId}\\?list=tag&key=${tag}`));
  await expectPlaying(page, first);
  const title = page.getByRole("heading", { name: `#${tag}` });
  await expectReadOverWhite(page, title);
  await expect(slideOf(page, second)).toHaveCount(1);
  // The words under it, and the counts beside its buttons.
  await expectReadOverWhite(page, slideOf(page, first));

  // The hashtag in the caption leads back to the page.
  await slideOf(page, first)
    .getByRole("link", { name: `#${tag}` })
    .click();
  await expect(page).toHaveURL(new RegExp(`/shorts/tags/${tag}$`));
});

test("a short opened by its link starts on that short", async ({ page, me: _me, request }) => {
  const { owner, channel } = await makeCreator(request);
  await makeShort(request, owner, `まえ ${suffix()}`);
  const wanted = await makeShort(request, owner, `これ！ ${suffix()}`);
  await makeShort(request, owner, `あと ${suffix()}`);

  await page.goto(`/shorts/${wanted.shortId}`);
  await expectPlaying(page, wanted);
  await expect(page.getByTestId("short-slide").first()).toHaveAttribute(
    "data-short-id",
    wanted.shortId,
  );
  await expect(
    currentSlide(page).getByRole("link", { name: channel.name, exact: true }),
  ).toBeVisible();

  // A short that does not exist says so and offers the feed.
  await page.goto("/shorts/zzzzzzzzzzz");
  await expect(page.getByTestId("gone")).toBeVisible();
  await expect(page.getByRole("link", { name: "おすすめを見る" })).toBeVisible();
});

test("a sound page lists the shorts set to it and starts a new one with the sound", async ({
  page,
  me,
  request,
  testVideo,
}) => {
  const { owner } = await makeCreator(request);
  const title = `放課後ソング${suffix()}`;
  const short = await makeShort(request, owner, `音源つき ${suffix()}`, {
    sound: { external: { title, artist: "ゆるバンド" } },
  });
  await makeChannel(request, me, `わたしのch${suffix()}`);

  await page.goto(`/shorts/${short.shortId}`);
  await expectPlaying(page, short);
  await slideOf(page, short).getByTestId("short-sound").click();
  await expect(page).toHaveURL(new RegExp(`/sound/${short.sound?.id}$`));
  await expect(page.getByTestId("sound-title")).toHaveText(title);
  await expect(page.getByText("1本のショートで使われてるよ")).toBeVisible();
  await expect(page.getByTestId("short-tile")).toHaveCount(1);

  await page.getByRole("link", { name: "この音源を使う" }).click();
  await expect(page).toHaveURL(/\/shorts\/new\?sound=/);
  await page.getByTestId("short-file").setInputFiles(testVideo);
  await expect(page.getByTestId("picked-sound")).toContainText(`${title} · ゆるバンド`);
});

test("back closes the add-media sheet over a short being made, without asking to leave", async ({
  page,
  me,
  request,
  testVideo,
}) => {
  await makeChannel(request, me, `わたしのch${suffix()}`);
  await page.goto("/shorts/new");
  await page.getByTestId("short-file").setInputFiles(testVideo);
  await expect(page.getByTestId("short-preview")).toBeVisible();
  // Leaving now would ask first; closing what is open over the page does not.
  await page.getByText("画像をアップ", { exact: true }).click();
  await expect(addMediaSheet(page)).toBeVisible();
  await page.goBack();
  await expect(addMediaSheet(page)).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/shorts\/new/);
  await expect(page.getByTestId("short-preview")).toBeVisible();
});

test("the creator edits, pins and deletes a short; it shows on the channel and the profile", async ({
  page,
  me,
  request,
}) => {
  const channel = await makeChannel(request, me, `マイch${suffix()}`);
  const caption = `さいしょ ${suffix()}`;
  const edited = `なおした ${suffix()}`;
  const short = await makeShort(request, me, caption);

  await page.goto("/shorts/studio");
  const row = page.getByTestId("my-short").filter({ hasText: caption });
  await expect(row.getByTestId("my-short-status")).toHaveText("公開中");
  await row.getByRole("button", { name: /のメニュー$/ }).click();
  await page.getByRole("menuitem", { name: "チャンネルに固定" }).click();
  await expect(page.getByText("チャンネルに固定したよ！ 📌")).toBeVisible();

  await row.getByRole("link", { name: "編集する" }).click();
  await expect(page.getByTestId("edit-status")).toHaveText("公開中だよ！");
  await page.getByRole("textbox", { name: "キャプション" }).fill(edited);
  // Back asks first: staying keeps what was typed.
  await page
    .getByRole("link", { name: "もどる" })
    .or(page.getByRole("button", { name: "もどる" }))
    .first()
    .click();
  const question = page.getByRole("dialog", { name: "保存していない変更があるよ" });
  await question.getByRole("button", { name: "つづける" }).click();
  await expect(question).toBeHidden();
  await expect(page.getByRole("textbox", { name: "キャプション" })).toHaveValue(edited);
  await page.getByRole("combobox", { name: "見られる人" }).click();
  await page.getByRole("option", { name: /リンク限定/ }).click();
  await page.getByRole("button", { name: "保存する" }).click();
  await expect(page.getByText("保存したよ！", { exact: true })).toBeVisible();

  // Unlisted shorts are not on the channel; public ones are, pinned first.
  await rpc(
    request,
    `${SHORTS}/UpdateShort`,
    { shortId: short.id, visibility: "VISIBILITY_PUBLIC" },
    me,
  );
  await page.goto(`/c/${channel.handle}/shorts`);
  const tile = page.getByTestId("short-tile");
  await expect(tile).toHaveCount(1);
  await expect(tile).toContainText(edited);
  await expect(tile).toContainText("固定");

  // My own profile shows my shorts.
  await page.goto(`/u/${me.handle}`);
  await page.getByRole("tab", { name: "ショート" }).click();
  await expect(page.getByTestId("profile-shorts").getByTestId("short-tile")).toHaveCount(1);

  await page.goto("/shorts/studio");
  await page
    .getByTestId("my-short")
    .getByRole("button", { name: /のメニュー$/ })
    .click();
  await page.getByRole("menuitem", { name: "削除する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await expect(page.getByText("ショートを削除したよ")).toBeVisible();
  await expect(page.getByTestId("my-short")).toHaveCount(0);
});

test("analytics show a view after someone watched, and no watch numbers before there is enough data", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  await makeChannel(request, me, `数字ch${suffix()}`);
  const short = await makeShort(request, me, `見てね ${suffix()}`);
  const viewer = await createAccount(request, "viewer");

  // Someone watches it through its link, then leaves: that stay is reported.
  const viewerPage = await secondBrowser(browser, page, baseURL, viewer);
  await viewerPage.goto(`/shorts/${short.shortId}`);
  await expectPlaying(viewerPage, short);
  await viewerPage.waitForTimeout(2_000);
  await viewerPage.goto("/shorts/saved");

  // Counts are live (the server writes them out every few seconds).
  await expect(async () => {
    // The old address leads to the page of all the numbers, the shorts' tab and the span chosen.
    await page.goto(`/shorts/studio/analytics?short=${short.shortId}&days=7`);
    await expect(page).toHaveURL(/\/studio\/analytics\?kind=shorts&short=[^&]+&span=7d/);
    await expect(page.getByTestId("analytics-views")).toHaveText("1", { timeout: 4_000 });
  }).toPass({ timeout: 60_000 });
  // Closed only now: the browser drops a report still on its way with its context.
  await viewerPage.context().close();
  await expect(page.getByTestId("analytics-sources")).toContainText("シェアされたリンク");
  // How people watched is withheld for small audiences and the running day: not a zero.
  await expect(page.getByTestId("analytics-not-enough")).toHaveText("データがまだ足りないよ");

  // The channel's numbers include it and list it among the most viewed.
  await page.getByRole("link", { name: "チャンネル全体" }).click();
  await expect(page.getByTestId("analytics-views")).toHaveText("1");
  await expect(page.getByRole("heading", { name: "よく見られたショート" })).toBeVisible();

  // The studio list shows the public view count. It is written on its own, not with the analytics:
  // either may be there first.
  await expect(async () => {
    await page.goto("/shorts/studio");
    await expect(page.getByTestId("my-short-views")).toHaveText("1", { timeout: 4_000 });
  }).toPass({ timeout: 60_000 });
});

test("after blocking a creator, their shorts are gone from the feed already loaded", async ({
  page,
  me,
  request,
}) => {
  const { owner } = await makeCreator(request, me);
  // The creator names themselves in the caption: the way from the feed to their profile.
  const short = await makeShort(request, owner, `ブロックされる @${owner.handle}`);

  await page.goto("/shorts?tab=following");
  await expectPlaying(page, short);

  // To their profile and block them, without leaving the app (the loaded feed stays in memory).
  await slideOf(page, short)
    .getByRole("link", { name: `@${owner.handle}` })
    .click();
  await expect(page).toHaveURL(new RegExp(`/u/${owner.handle}$`));
  await page.getByTestId("profile-more").click();
  await page.getByRole("menuitem", { name: "ブロック" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "ブロックする" }).click();
  await expect(page).toHaveURL(/\/map$/);

  // Back to the feed through the history: what was loaded of theirs is gone.
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(/\/shorts\?tab=following$/);
  await expect(page.getByText("新しいショートは全部見たよ！ ✨")).toBeVisible();
  await expect(slideOf(page, short)).toHaveCount(0);
});

test("friends-only and private shorts stay out of reach of others, by link and in feeds", async ({
  page,
  me,
  request,
}) => {
  const { owner, channel } = await makeCreator(request);
  // Subscribed, but not a friend.
  await rpc(request, `${CHANNELS}/Subscribe`, { channelId: channel.id }, me);
  const friendsOnly = await makeShort(request, owner, `ともだち限定 ${suffix()}`, {
    visibility: "VISIBILITY_FRIENDS",
  });
  const mine = await makeShort(request, owner, `自分だけ ${suffix()}`, {
    visibility: "VISIBILITY_PRIVATE",
  });

  for (const short of [friendsOnly, mine]) {
    await page.goto(`/shorts/${short.shortId}`);
    await expect(page.getByTestId("gone")).toBeVisible();
    await expect(slideOf(page, short)).toHaveCount(0);
  }

  // Not in the following feed of a subscriber who is not a friend…
  await page.goto("/shorts?tab=following");
  await expect(page.getByText("新しいショートは全部見たよ！ ✨")).toBeVisible();
  await page.getByRole("button", { name: "見たショートももう一度" }).click();
  await expect(page.getByText("まだショートがないよ")).toBeVisible();
  // …nor anywhere in their for-you feed.
  let cursor = "";
  for (let pageNumber = 0; pageNumber < 5; pageNumber++) {
    const feed = await rpc<{
      items?: { short?: { id: string } }[];
      page?: { nextCursor?: string };
    }>(
      request,
      "tokuly.shorts.v1.ShortFeedService/GetForYouFeed",
      { page: { limit: 30, cursor } },
      me,
    );
    const ids = (feed.items ?? []).map((item) => item.short?.id);
    expect(ids).not.toContain(friendsOnly.id);
    expect(ids).not.toContain(mine.id);
    cursor = feed.page?.nextCursor ?? "";
    if (!cursor) break;
  }

  // The creator's profile shows what is public, and opens it in the list of their shorts.
  const caption = `みんなに ${suffix()}`;
  const open = await makeShort(request, owner, caption);
  await page.goto(`/u/${owner.handle}?tab=shorts`);
  const tiles = page.getByTestId("profile-shorts").getByTestId("short-tile");
  await expect(tiles).toHaveCount(1);
  await expect(tiles).toContainText(caption);
  await tiles.click();
  await expect(page).toHaveURL(new RegExp(`/shorts/${open.shortId}\\?.*list=user`));
});

test("posting can be cancelled, and a failed upload or post is tried again without uploading twice", async ({
  page,
  me,
  request,
  testVideo,
  server,
}) => {
  await makeChannel(request, me, `やりなおしch${suffix()}`);
  const caption = `やりなおし ${suffix()}`;
  let creates = 0;
  page.on("request", (sent) => {
    if (sent.url().includes("MediaService/CreateUpload")) creates += 1;
  });

  await page.goto("/shorts/new");
  await page.getByTestId("short-file").setInputFiles(testVideo);
  await page.getByRole("textbox", { name: "キャプション" }).fill(caption);
  const post = page.getByRole("button", { name: "投稿する" });

  // 1. The upload hangs; cancelling stops it and nothing is posted.
  let stall = true;
  await server.route(
    (url) => !url.pathname.startsWith("/api/"),
    async (route) => {
      if (route.request().method() !== "PUT" || !stall) return route.fallback();
      await new Promise((resolve) => setTimeout(resolve, 8_000));
      await route.abort().catch(() => {});
    },
  );
  await post.click();
  await expect(page.getByTestId("post-status")).toContainText("アップロード中");
  await page.getByRole("button", { name: "やめる" }).click();
  await expect(page.getByText("投稿をやめたよ")).toBeVisible();
  await expect(post).toBeEnabled();

  // 2. The upload fails: it says so, and the next try uploads.
  stall = false;
  let failPut = true;
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await server.route(
    (url) => !url.pathname.startsWith("/api/"),
    (route) => {
      if (route.request().method() !== "PUT" || !failPut) return route.fallback();
      failPut = false;
      return route.abort();
    },
  );
  await post.click();
  await expect(page.getByText("もう一度「投稿する」を押すと、続きからやり直すよ")).toBeVisible();
  await expect(post).toBeEnabled();

  // 3. The upload goes through but creating the short fails once.
  let failCreate = true;
  await server.route("**/tokuly.shorts.v1.ShortService/CreateShort", (route) => {
    if (!failCreate) return route.fallback();
    failCreate = false;
    return route.abort();
  });
  await post.click();
  await expect(
    page.getByText("もう一度「投稿する」を押すと、続きからやり直すよ").last(),
  ).toBeVisible();
  await expect(post).toBeEnabled();
  const uploadsSoFar = creates;

  // 4. Tried again: posted, with the video that is up already.
  await post.click();
  await expect(page).toHaveURL(/\/shorts\/studio$/, { timeout: 60_000 });
  await expect(page.getByTestId("my-short").filter({ hasText: caption })).toHaveCount(1);
  expect(creates).toBe(uploadsSoFar);
  const { shorts: listed = [] } = await rpc<{ shorts?: unknown[] }>(
    request,
    `${SHORTS}/ListMyShorts`,
    {},
    me,
  );
  expect(listed).toHaveLength(1);
});
