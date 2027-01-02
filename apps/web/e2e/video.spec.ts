import fs from "node:fs";
import zlib from "node:zlib";
import type { APIRequestContext, Browser, Locator, Page } from "@playwright/test";
import { chromeArgs } from "./machine-gate";
import { cropToFrame } from "./media";
import { holdAnswers, onWebSocket, pushes, realtimeLine } from "./races";
import { expectReadOverWhite } from "./readable";
import { type Server, standIn } from "./server";
import {
  type Account,
  test as baseTest,
  befriend,
  createAccount,
  expect,
  pressInToast,
  pressUnderToast,
  rpc,
  signInAs,
  withDevices,
} from "./support";
import {
  makeTestVideo,
  makeVideoChannel,
  makeVideo as makeVideoOf,
  type Video,
  type VideoChannel,
} from "./videos";

const CHANNELS = "tokuly.video.v1.ChannelService";
const PLAYLISTS = "tokuly.video.v1.PlaylistService";
const PLAYBACK = "tokuly.video.v1.PlaybackService";

// ───────────────────────────── Arranging state ─────────────────────────────

/** Length of the test video in seconds. */
const VIDEO_SECONDS = 40;

/** The test video of this worker: see the `testVideo` fixture. */
let videoFile = "";

/** Every worker makes one test video before its first test (`makeTestVideo`). */
const test = baseTest.extend<object, { testVideo: string }>({
  testVideo: [
    // biome-ignore lint/correctness/noEmptyPattern: Playwright reads a fixture's dependencies from this pattern.
    async ({}, use) => {
      videoFile = makeTestVideo("video", {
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

// Nobody has touched a page that a test opens, and there Chrome starts nothing with sound; the calls of the test itself
// count as a touch when they come first. Here it always may, as in the browser of somebody who watches here often.
// Another engine does not know Chrome's arguments, and WebKit does not start with them.
test.use(
  withDevices({
    permissions: ["geolocation", "notifications"],
    args: chromeArgs("--autoplay-policy=no-user-gesture-required"),
  }),
);

// These tests upload videos and wait for the server to process them, and several watch for a while.
test.describe.configure({ timeout: 180_000 });

type Channel = VideoChannel;

function suffix(): string {
  return `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
}

const makeChannel = (request: APIRequestContext, owner: Account, name: string) =>
  makeVideoChannel(request, owner, name);

/** The worker's test video as a video of `owner` (`makeVideo` of e2e/videos.ts). */
const makeVideo = (
  request: APIRequestContext,
  owner: Account,
  title: string,
  options: Parameters<typeof makeVideoOf>[4] = {},
) => makeVideoOf(request, owner, videoFile, title, options);

/** A creator with a channel and one published video. */
async function makeCreator(
  request: APIRequestContext,
  title: string,
): Promise<{ owner: Account; channel: Channel; video: Video }> {
  const owner = await createAccount(request, "creator");
  const channel = await makeChannel(request, owner, `チャンネル${suffix()}`);
  const video = await makeVideo(request, owner, title);
  return { owner, channel, video };
}

/** A second browser signed in as `account`, with the same shape as the test's own. */
async function secondBrowser(
  browser: Browser,
  page: Page,
  baseURL: string | undefined,
  account?: Account,
): Promise<Page> {
  const context = await browser.newContext({
    baseURL,
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
    viewport: page.viewportSize(),
    hasTouch: (page.viewportSize()?.width ?? 1000) < 600,
  });
  const other = await context.newPage();
  if (account) await signInAs(other, account);
  return other;
}

/** A small solid PNG picture, for channel art and thumbnails. */
function picture(name: string): { name: string; mimeType: string; buffer: Buffer } {
  const [width, height] = [320, 180];
  const row = width * 4 + 1;
  const raw = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) raw.set([255, 92, 157, 255], y * row + 1 + x * 4);
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body) >>> 0, body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return {
    name,
    mimeType: "image/png",
    buffer: Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(raw)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  };
}

// ───────────────────────────── The player, from outside ─────────────────────────────

const player = (page: Page): Locator => page.getByTestId("video-player");

async function currentTime(page: Page): Promise<number> {
  return page.locator("video").evaluate((element: HTMLVideoElement) => element.currentTime);
}

async function expectPlaying(page: Page): Promise<void> {
  await expect(player(page)).toHaveAttribute("data-state", "playing", { timeout: 30_000 });
  await expect.poll(() => currentTime(page), { timeout: 30_000 }).toBeGreaterThan(0.5);
}

// ───────────────────────────── Tests ─────────────────────────────

test("a new creator makes a channel, uploads a video and publishes it; a subscribed friend finds it", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const handle = `yuru_${suffix()}`;
  const title = `はじめての動画 ${suffix()}`;

  // No channel yet: the studio explains the steps and leads to the channel form.
  await page.goto("/studio");
  await expect(page.getByRole("heading", { name: "クリエイターデビューしよう！" })).toBeVisible();
  // The toast of the mission that a first friend completes may lie over it.
  await pressUnderToast(page.getByRole("link", { name: "チャンネルを作る" }));
  await page.getByLabel("チャンネル名").fill("ゆるっとゲーム部");
  await page.getByLabel("ハンドル（@からはじまるID）").fill(handle);
  await expect(page.getByText("このハンドルは使えるよ！")).toBeVisible();
  await page.getByLabel("紹介文").fill("毎日ゆるっとゲームしてるよ！");
  await page.getByRole("button", { name: "チャンネルを作る" }).click();
  await expect(page.getByTestId("studio-channel")).toContainText(`@${handle}`);

  // The friend subscribes before anything is published.
  await rpc(request, `${CHANNELS}/Subscribe`, { channelId: handle }, friend);

  // Upload: picked, the file goes up at once, and the details are on the same page.
  await page.getByRole("link", { name: "動画をアップロード" }).first().click();
  await page.getByTestId("video-file").setInputFiles(videoFile);
  await expect(page.getByTestId("upload-note")).toContainText(/いま押しておけば|押すと公開するよ/);
  // The file's name says nothing: the title is asked for, and publishing waits for it.
  await expect(page.getByLabel("タイトル")).toHaveValue("");
  await expect(page.getByTestId("title-suggestion")).toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "見られる人" })).toContainText("みんな");
  await page.getByRole("button", { name: "公開する" }).click();
  await expect(page.getByText("タイトルを入力してね")).toBeVisible();
  await expect(page.getByLabel("タイトル")).toBeFocused();
  await page.getByLabel("タイトル").fill(title);
  // Pressed at any time: it goes out once it is ready.
  await page.getByRole("button", { name: "公開する" }).click();

  // The studio follows processing; the video is out for everyone by itself once it is done.
  await expect(page).toHaveURL(/\/studio\/videos\//);
  await expect(page.getByText("ほかの動画で使われているよ")).toHaveCount(0);
  await expect(page.getByTestId("processing-card")).toHaveCount(0, { timeout: 90_000 });
  await expect(player(page)).toBeVisible();
  await expect(page.getByTestId("video-status")).toContainText("公開中", { timeout: 30_000 });

  // It is on the channel page…
  await page.goto(`/c/${handle}`);
  await expect(page.getByTestId("channel-name")).toHaveText("ゆるっとゲーム部");
  await expect(page.getByTestId("video-card").filter({ hasText: title }).first()).toBeVisible();

  // …and in the friend's subscriptions feed.
  const friendPage = await secondBrowser(browser, page, baseURL, friend);
  await friendPage.goto("/watch?feed=subscriptions");
  await expect(friendPage.getByTestId("video-card").filter({ hasText: title })).toBeVisible({
    timeout: 30_000,
  });
  await friendPage.getByRole("link", { name: title }).click();
  await expect(friendPage.getByTestId("video-title")).toHaveText(title);
  await friendPage.context().close();
});

/** Holds the file's bytes on their way to the store until told to let them go. */
async function holdBytes(server: Server) {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await server.route(
    (url) => url.searchParams.has("X-Amz-Signature"),
    async (route) => {
      if (route.request().method() === "PUT") await released;
      await route.continue();
    },
  );
  return () => release();
}

test("a video published before it is up goes out by itself, with the page left meanwhile", async ({
  page,
  server,
  me,
  request,
}) => {
  const channel = `チャンネル${suffix()}`;
  await makeChannel(request, me, channel);
  const release = await holdBytes(server);
  await page.goto("/studio/upload");
  // A name a person wrote is offered, never put in.
  await page.getByTestId("video-file").setInputFiles({
    name: "文化祭のダンス.mp4",
    mimeType: "video/mp4",
    buffer: fs.readFileSync(videoFile),
  });
  await expect(page.getByLabel("タイトル")).toHaveValue("");
  const thumbnail = await page.getByTestId("thumbnail-preview").boundingBox();
  await page.getByTestId("title-suggestion").click();
  await expect(page.getByLabel("タイトル")).toHaveValue("文化祭のダンス");
  await expect(page.getByLabel("タイトル")).toBeFocused();
  await page.getByRole("button", { name: "公開する" }).click();
  await expect(page.getByTestId("upload-note")).toContainText("準備ができたら公開するよ");
  await expect(page.getByTestId("upload-status")).toContainText("アップロード中");
  // What says so took no room from what is around it.
  expect(await page.getByTestId("thumbnail-preview").boundingBox()).toEqual(thumbnail);

  await page
    .getByRole("link", { name: "もどる" })
    .or(page.getByRole("button", { name: "もどる" }))
    .first()
    .click();
  await expect(page.getByText("準備ができたら公開するね！")).toBeVisible();
  release();
  await expect(page.getByText(/動画を公開したよ|処理が終わったら自動で公開されるよ/)).toBeVisible({
    timeout: 60_000,
  });
  await page.goto("/studio/videos");
  const row = page.getByTestId("studio-video").filter({ hasText: "文化祭のダンス" });
  await expect(row).toContainText(/公開中|処理のあと公開/);
});

test("publishing a ready video says one thing until the studio has it", async ({
  page,
  server,
  me,
  request,
}) => {
  await makeChannel(request, me, `チャンネル${suffix()}`);
  let publish = () => {};
  const asked = new Promise<void>((resolve) => {
    publish = resolve;
  });
  await server.route("**/tokuly.video.v1.VideoService/PublishVideo", async (route) => {
    await asked;
    await route.continue();
  });
  await page.goto("/studio/upload");
  await page.getByTestId("video-file").setInputFiles(videoFile);
  await page.getByLabel("タイトル").fill("屋上からの夕焼け");
  const note = page.getByTestId("upload-note");
  await expect(note).toContainText("押すと公開するよ", { timeout: 90_000 });
  // Every state of the page from the press on, also those of one frame.
  await page.evaluate(() => {
    const seen = new Set<string>();
    Object.assign(window, { seen });
    const look = () => {
      const said = document.querySelector("[data-testid=upload-note]")?.textContent;
      if (said) seen.add(said);
      if (document.body.textContent?.includes("動画をえらぶ")) seen.add("asks for a video");
      requestAnimationFrame(look);
    };
    look();
  });
  await page.getByRole("button", { name: "公開する" }).click();
  await expect(page.getByTestId("upload-publish")).toHaveAttribute("aria-busy", "true");
  publish();
  await expect(page).toHaveURL(/\/studio\/videos\//);
  await expect(page.getByTestId("video-status")).toContainText("公開中", { timeout: 30_000 });
  const seen = await page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]);
  expect(seen).not.toContain("asks for a video");
  expect(seen.join()).not.toContain("準備ができたら");
});

test("an upload that was left is a draft, and is published from the studio", async ({
  page,
  server,
  me,
  request,
}) => {
  await makeChannel(request, me, `チャンネル${suffix()}`);
  const release = await holdBytes(server);
  await page.goto("/studio/upload");
  await page.getByTestId("video-file").setInputFiles(videoFile);
  await page
    .getByRole("link", { name: "もどる" })
    .or(page.getByRole("button", { name: "もどる" }))
    .first()
    .click();
  await expect(page.getByText("スタジオに下書きで入るよ")).toBeVisible();
  // The studio shows it too. Back on the page it is still going up; what is written goes with it.
  await page.getByRole("link", { name: "動画", exact: true }).click();
  await page.getByTestId("studio-uploading").getByRole("link").click();
  await expect(page.getByTestId("upload-status")).toContainText("アップロード中");
  const thumbnail = await page.getByTestId("thumbnail-preview").boundingBox();
  release();
  await expect(page.getByTestId("thumbnail-preview").getByRole("img")).toBeVisible({
    timeout: 90_000,
  });
  // Its picture came into the room that was kept.
  expect(await page.getByTestId("thumbnail-preview").boundingBox()).toEqual(thumbnail);
  const title = `下書きの動画 ${suffix()}`;
  await page.getByLabel("タイトル").fill(title);
  await page
    .getByRole("link", { name: "もどる" })
    .or(page.getByRole("button", { name: "もどる" }))
    .first()
    .click();
  // The message's own button: the card of a badge that comes up beside it has one of the same name.
  const left = page.getByRole("listitem").filter({ hasText: "スタジオに下書きで入れておいたよ" });
  await expect(left).toBeVisible();
  await pressInToast(left.getByRole("button", { name: "見る", exact: true }));
  await expect(page).toHaveURL(/\/studio\/videos\//);
  await expect(page.getByLabel("タイトル")).toHaveValue(title);
  await expect(page.getByTestId("video-status")).toContainText("下書き");
  await page.getByTestId("video-status").getByRole("button", { name: "公開する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "いますぐ公開" }).click();
  await expect(page.getByTestId("video-status")).toContainText("公開中", { timeout: 90_000 });
});

test("a video that goes live while its channel is read joins the list, ready", async ({
  page,
  me,
  request,
  server,
}) => {
  const channel = await makeChannel(request, me, `チャンネル${suffix()}`);
  const title = `できたて ${suffix()}`;
  const connected = await pushes(page);
  const aboutTheVideo = await pushes(page, title);
  const read = await holdAnswers(server, `${CHANNELS}/ListChannelVideos`);

  // Every read of the channel's videos is answered before the video is uploaded.
  await page.goto(`/c/${channel.handle}/videos`);
  await expect.poll(connected, { timeout: 20_000 }).toBeGreaterThan(0);
  await expect.poll(read.answered, { timeout: 20_000 }).toBe(true);
  // Published as it is processed, it goes live once processing is done: the owner is told over
  // realtime. Only now, so that the page is listening by then.
  await makeVideo(request, me, title, { processed: false });
  await expect.poll(aboutTheVideo, { timeout: 90_000 }).toBeGreaterThan(0);

  await read.release();
  const card = page.getByTestId("video-card").filter({ hasText: title }).first();
  await expect(card).toBeVisible();
  await page.waitForTimeout(500);
  await expect(card).not.toContainText("処理中…");
});

test("the handle of a new channel is checked while it is typed", async ({ page, me, request }) => {
  const taken = await makeChannel(request, me, "先にあったチャンネル");
  await page.goto("/studio/channels/new");
  await page.getByLabel("チャンネル名").fill("あとからのチャンネル");
  await page.getByLabel("ハンドル（@からはじまるID）").fill(taken.handle);
  await expect(page.getByText("このハンドルはもう使われているよ")).toBeVisible();
  // Pressed anyway, nothing is made, and the button waits for the handle to change.
  await page.getByRole("button", { name: "チャンネルを作る" }).click();
  await expect(page.getByRole("button", { name: "チャンネルを作る" })).toBeDisabled();
  await page.getByLabel("ハンドル（@からはじまるID）").fill("a!");
  await expect(page.getByText("3〜24文字の a-z、0-9、_、- で、最初は英数字にしてね")).toBeVisible();
});

test("a channel's link needs a name, as the server wants: the form says so before sending", async ({
  page,
  me: _me,
}) => {
  await page.goto("/studio/channels/new");
  await page.getByRole("button", { name: "リンクを追加" }).click();
  await page.getByLabel("URL", { exact: true }).fill("https://example.com/blog");
  await page.getByRole("button", { name: "チャンネルを作る" }).click();
  const refusal = page.getByText("リンクは5つまで、なまえと http(s) のURLを入れてね");
  await expect(refusal).toBeVisible();
  await page.getByLabel("なまえ", { exact: true }).fill("ブログ");
  await expect(refusal).toBeHidden();
});

test("a channel is edited — name, art, links — and deleted after typing its handle", async ({
  page,
  me,
  request,
}) => {
  const channel = await makeChannel(request, me, "編集まえのなまえ");
  await page.goto("/studio");
  await page.getByTestId("studio-channel").getByRole("link", { name: "編集する" }).click();
  await expect(page).toHaveURL(new RegExp(`/studio/channels/${channel.id}$`));

  await page.getByLabel("チャンネル名").fill("編集したなまえ");
  await page.getByLabel("アイコン", { exact: true }).setInputFiles(picture("icon.png"));
  await cropToFrame(page);
  await page.getByRole("button", { name: "リンクを追加" }).click();
  await page.getByLabel("なまえ", { exact: true }).fill("ブログ");
  await page.getByLabel("URL", { exact: true }).fill("https://example.com/blog");
  // Saving waits for the icon to finish uploading.
  await expect(page.getByRole("button", { name: "保存する" })).toBeEnabled({ timeout: 30_000 });
  await page.getByRole("button", { name: "保存する" }).click();
  await expect(page.getByText("チャンネルを保存したよ")).toBeVisible();
  await expect(page.getByTestId("studio-channel")).toContainText("編集したなまえ");

  // The public page shows the new name, the icon and the link.
  await page.goto(`/c/${channel.handle}/about`);
  await expect(page.getByTestId("channel-name")).toHaveText("編集したなまえ");
  await expect(page.getByRole("link", { name: /ブログ/ })).toHaveAttribute(
    "href",
    "https://example.com/blog",
  );
  const { channel: stored } = await rpc<{ channel: { summary: { icon?: { url: string } } } }>(
    request,
    `${CHANNELS}/GetChannel`,
    { channelId: channel.id },
    me,
  );
  expect(stored.summary.icon?.url).toBeTruthy();

  // Deleting asks for the handle; without it the button stays off.
  await page.goto(`/studio/channels/${channel.id}`);
  await page.getByRole("button", { name: "チャンネルを削除する" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "チャンネルを削除する" })).toBeDisabled();
  await dialog.getByRole("textbox").fill(channel.handle);
  await dialog.getByRole("button", { name: "チャンネルを削除する" }).click();
  await expect(page.getByText("チャンネルを削除したよ")).toBeVisible();
  await expect(page.getByRole("heading", { name: "クリエイターデビューしよう！" })).toBeVisible();
});

test("the player starts by itself, resumes after a reload, and obeys the keyboard, the menu, thumbs and ?t=", async ({
  page,
  me: _me,
  request,
}, testInfo) => {
  const { video } = await makeCreator(request, `再生テスト ${suffix()}`);

  await page.goto(`/watch/${video.shortId}`);
  await expect(page.getByTestId("video-title")).toHaveText(video.title);
  await expectPlaying(page);

  // Watch for a bit, then pause with the keyboard: the position is reported.
  await expect.poll(() => currentTime(page), { timeout: 30_000 }).toBeGreaterThan(6);
  await page.keyboard.press("k");
  await expect(player(page)).toHaveAttribute("data-state", "paused");
  const stoppedAt = await currentTime(page);
  // Its words are read over a white film: the time, and the one over the bar where the mouse is.
  const bar = page.getByTestId("player-controls");
  await bar.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await bar.locator("media-time-range").hover();
  // It fades in, where there is a mouse.
  if (await page.evaluate(() => matchMedia("(hover: hover)").matches))
    await expect(bar.locator("[part~=preview-box]")).toHaveCSS("opacity", "1");
  await expectReadOverWhite(page, bar);
  // Full screen says the title too. Firefox gives it to a window with the focus alone, which its first press brings.
  await page.getByTestId("video-title").click();
  await page.keyboard.press("f");
  await expect(player(page).getByText(video.title, { exact: true })).toBeVisible();
  await player(page).hover();
  await expect(bar.locator("[part~=preview-box]")).toHaveCSS("opacity", "0");
  await expectReadOverWhite(page, player(page));
  await page.keyboard.press("f");
  await expect(async () => {
    const { items } = await rpc<{
      items?: { video: { id: string; resumePositionSeconds?: number } }[];
    }>(request, `${PLAYBACK}/ListWatchHistory`, {}, _me);
    expect(
      items?.find((item) => item.video.id === video.id)?.video.resumePositionSeconds ?? 0,
    ).toBeGreaterThan(5);
  }).toPass({ timeout: 15_000 });

  // After a reload it picks up where it stopped.
  await page.reload();
  await expectPlaying(page);
  expect(await currentTime(page)).toBeGreaterThan(stoppedAt - 2);

  // Keyboard: j and l jump ten seconds, m mutes, digits jump to tenths.
  await page.keyboard.press("k");
  await expect(player(page)).toHaveAttribute("data-state", "paused");
  await page.keyboard.press("0");
  await expect.poll(() => currentTime(page)).toBeLessThan(1);
  await page.keyboard.press("l");
  await expect.poll(() => currentTime(page)).toBeGreaterThan(9);
  await page.keyboard.press("5");
  await expect.poll(() => currentTime(page)).toBeGreaterThan(19);
  await page.keyboard.press("j");
  await expect.poll(() => currentTime(page)).toBeLessThan(12);
  await page.keyboard.press("m");
  expect(await page.locator("video").evaluate((element: HTMLVideoElement) => element.muted)).toBe(
    true,
  );
  await page.keyboard.press("m");

  // The gear menu changes the speed.
  await player(page).getByRole("button", { name: "設定" }).click();
  const menu = page.getByTestId("player-settings");
  await menu.getByRole("menuitem", { name: /再生速度/ }).click();
  await page.getByRole("menuitemradio", { name: "1.5×" }).click();
  expect(
    await page.locator("video").evaluate((element: HTMLVideoElement) => element.playbackRate),
  ).toBe(1.5);
  await expect(menu).toHaveCount(0);

  if (testInfo.project.name === "phone") {
    // Thumbs: a double-tap on the right side of the picture jumps ten seconds ahead, on the left ten back.
    await page.keyboard.press("0");
    await expect.poll(() => currentTime(page)).toBeLessThan(1);
    const box = (await player(page).boundingBox()) as {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    const doubleTap = async (fraction: number) => {
      await page.touchscreen.tap(box.x + box.width * fraction, box.y + box.height * 0.4);
      await page.touchscreen.tap(box.x + box.width * fraction, box.y + box.height * 0.4);
    };
    await doubleTap(0.85);
    await expect.poll(() => currentTime(page)).toBeGreaterThan(9);
    await doubleTap(0.85);
    await expect.poll(() => currentTime(page)).toBeGreaterThan(19);
    // (Two taps only count as a double-tap when they come quickly: on a busy machine, try again.)
    await expect(async () => {
      await doubleTap(0.15);
      expect(await currentTime(page)).toBeLessThan(12);
    }).toPass({ timeout: 20_000 });
  } else {
    // Wide screens: theatre mode stretches the player across the page, and is remembered.
    await page.keyboard.press("t");
    await expect(player(page).getByRole("button", { name: "シアターモードを終了" })).toBeVisible();
    await page.reload();
    await expect(player(page).getByRole("button", { name: "シアターモードを終了" })).toBeVisible();
    await page.keyboard.press("t");
    await expect(
      player(page).getByRole("button", { name: "シアターモード", exact: true }),
    ).toBeVisible();
  }

  // A deep link starts at its moment, whatever was watched before.
  await page.goto(`/watch/${video.shortId}?t=30`);
  await expectPlaying(page);
  expect(await currentTime(page)).toBeGreaterThanOrEqual(30);
});

/** Holds the code that plays a stream until `release` is called; `asked` resolves once the page waits for it. */
async function holdPlayersCode(server: Server) {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  let ask = () => {};
  const asked = new Promise<void>((resolve) => {
    ask = resolve;
  });
  await server.route(/\/assets\/hls-[^/]*\.js/, async (route) => {
    const answer = await route.fetch();
    // Two files have that name: what the app says to the library, and the library, which is the large one.
    if ((await answer.body()).length > 100_000) {
      ask();
      await released;
    }
    await route.fulfill({ response: answer }).catch(() => {});
  });
  return { asked, release };
}

test.describe("the page is left while its player's code is on its way, and the person stays after all", () => {
  for (const [leave, title] of [
    ["asked", "asked whether to leave, they say no: the film plays"],
    ["mail", "what they pressed opens another app: the film plays"],
    ["empty", "the address they went to has no page: the film plays once they press something"],
  ] as const)
    test(title, async ({ page, server, me: _me, request, browserName }) => {
      test.skip(
        leave === "mail" && browserName === "webkit",
        "opening another app is no leave in WebKit, which ends the loads of the film itself there",
      );
      const { video } = await makeCreator(request, `とどまる ${suffix()}`);
      const code = await holdPlayersCode(server);
      const answered = new Promise<void>((resolve) => {
        void server.route("**/no-page-here", (route) =>
          route.fulfill({ status: 204 }).then(resolve),
        );
      });
      await page.goto(`/watch/${video.shortId}`, { waitUntil: "commit" });
      await code.asked;

      if (leave === "asked") {
        // A page that nobody has touched may not ask.
        await page.keyboard.press("Shift");
        const asked = page.waitForEvent("dialog");
        await page.evaluate(() => {
          window.addEventListener("beforeunload", (event) => event.preventDefault());
          setTimeout(() => window.location.assign("/me"));
        });
        await (await asked).dismiss();
      } else {
        // Firefox alone ends what a page loads before it knows whether another one comes.
        const ended =
          leave === "empty" &&
          browserName === "firefox" &&
          page.waitForEvent("requestfailed", (failed) => /\/assets\/hls-/.test(failed.url()));
        await page.evaluate(
          (address) =>
            new Promise((left) => {
              window.addEventListener("beforeunload", left, { once: true });
              window.location.assign(address);
            }),
          leave === "mail" ? "mailto:someone@example.com" : "/no-page-here",
        );
        if (leave === "empty") {
          await answered;
          await ended;
          await page.keyboard.press("Shift");
        }
      }
      code.release();
      await expectPlaying(page);
      await expect(page).toHaveURL(new RegExp(`/watch/${video.shortId}$`));
    });
});

/** Lets the first piece of a stream through and holds the others until `release` is called. */
async function holdStream(server: Server): Promise<() => void> {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await server.route(/\/media\/video\/.*\/seg_(?!00000)/, async (route) => {
    await released;
    await route.continue().catch(() => {});
  });
  return release;
}

test("a video narrowed while it is open: trying again plays it on for a friend, and says it is gone to anybody else", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const { owner, video } = await makeCreator(request, `とちゅうで友だちだけ ${suffix()}`);
  await befriend(request, owner, me);
  const stranger = await secondBrowser(
    browser,
    page,
    baseURL,
    await createAccount(request, "other"),
  );
  const releases = [];
  for (const viewer of [page, stranger]) {
    // In Firefox a page with a route reads again when its connection is up at last, in the midst of this.
    await onWebSocket(viewer);
    releases.push(await holdStream(await standIn(viewer)));
    await viewer.goto(`/watch/${video.shortId}`);
    await expect.poll(() => currentTime(viewer), { timeout: 30_000 }).toBeGreaterThan(1);
  }

  const address = async () => {
    const answer = await rpc<{ video: { playback: { hlsUrl: string } } }>(
      request,
      "tokuly.video.v1.VideoService/GetVideo",
      { videoId: video.id },
      owner,
    );
    return new URL(answer.video.playback.hlsUrl, page.url()).toString();
  };
  const before = await address();
  await rpc(
    request,
    "tokuly.video.v1.VideoService/UpdateVideo",
    { videoId: video.id, visibility: "VISIBILITY_FRIENDS" },
    owner,
  );
  // The files leave the address everyone had, and the open players run into it. (404 at the edge,
  // which `tools/ci/smoke.sh` checks; a development server without it passes on the store's 403.)
  await expect
    .poll(async () => [403, 404].includes((await request.get(before)).status()), {
      timeout: 60_000,
    })
    .toBe(true);
  expect(await address()).not.toBe(before);
  for (const release of releases) release();
  for (const viewer of [page, stranger])
    await expect(player(viewer)).toHaveAttribute("data-state", "failed", { timeout: 60_000 });

  const stoppedAt = await currentTime(page);
  await page.getByRole("button", { name: "もう一度ためす" }).click();
  await expectPlaying(page);
  await expect.poll(() => currentTime(page)).toBeGreaterThan(stoppedAt);

  await stranger.getByRole("button", { name: "もう一度ためす" }).click();
  await expect(stranger.getByTestId("gone")).toBeVisible();
  await expect(player(stranger)).toHaveCount(0);
  await stranger.context().close();
});

test("the gear is a menu: keys walk it and pick, and nothing of the player or the page moves", async ({
  page,
  request,
  me,
}) => {
  await makeChannel(request, me, `歯車${suffix()}`);
  const video = await makeVideo(request, me, `歯車 ${suffix()}`);
  await page.goto(`/watch/${video.shortId}`);
  await expectPlaying(page);
  await page.keyboard.press("k");
  await expect(player(page)).toHaveAttribute("data-state", "paused");
  const rate = () =>
    page.locator("video").evaluate((element: HTMLVideoElement) => element.playbackRate);
  /** Where the page and the controls of the player are laid out, and how wide the page is. */
  const laidOut = () =>
    page.evaluate(() => [
      `page ${document.documentElement.clientWidth}`,
      ...[
        ...document.querySelectorAll(
          "h1, [data-testid=video-player], [data-testid=video-player] > div :is(button, media-play-button, media-time-range, media-fullscreen-button)",
        ),
      ]
        .filter((element) => !element.closest("[role=menu], [role=dialog]"))
        .map((element) => {
          const box = element.getBoundingClientRect();
          return `${element.tagName} ${[box.x, box.y, box.width, box.height].map(Math.round)}`;
        }),
    ]);
  const gear = player(page).getByRole("button", { name: "設定" });
  await gear.focus();
  const at = await currentTime(page);
  const before = await laidOut();

  await page.keyboard.press("Enter");
  const speed = page.getByRole("menuitem", { name: /再生速度/ });
  await expect(speed).toBeVisible();
  await expect(speed).toHaveAttribute("aria-haspopup", "menu");
  // A phone's sheet has the focus itself, and the first arrow goes to its first entry.
  if (test.info().project.name === "phone") {
    await expect(page.getByTestId("player-settings")).toBeFocused();
    await page.keyboard.press("ArrowDown");
  }
  await expect(speed).toBeFocused();
  expect(await laidOut()).toEqual(before);
  await page.keyboard.press("Enter");
  const normal = page.getByRole("menuitemradio", { name: "標準" });
  await expect(normal).toHaveAttribute("aria-checked", "true");
  expect(await laidOut()).toEqual(before);

  // Escape leaves the choices, not the menu.
  await expect(page.getByRole("menuitemradio").and(page.locator(":focus"))).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(normal).toHaveCount(0);
  await expect(speed).toBeFocused();

  // The arrows only walk: a speed is taken by Enter or Space, which closes the menu.
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitemradio").and(page.locator(":focus"))).toHaveCount(1);
  await page.keyboard.press("End");
  await expect(page.getByRole("menuitemradio", { name: "2×", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("menuitemradio", { name: "1.75×" })).toBeFocused();
  expect(await rate()).toBe(1);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(gear).toBeFocused();
  expect(await rate()).toBe(1.75);

  // Pressing the picture closes the menu and does nothing else, and no key reached the player.
  await gear.click();
  await expect(speed).toBeVisible();
  // Every entry can be pressed: the bar of a phone's page does not lie over the last one.
  await page.getByRole("menuitem").last().click({ trial: true });
  await player(page).click({ position: { x: 40, y: 40 }, force: true });
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(player(page)).toHaveAttribute("data-state", "paused");
  expect(await currentTime(page)).toBe(at);
  await expect.poll(laidOut).toEqual(before);
});

test("chapters, a thumbnail and subtitles set in the studio show up for viewers", async ({
  page,
  me,
  request,
}) => {
  await makeChannel(request, me, `字幕チャンネル${suffix()}`);
  const video = await makeVideo(request, me, `字幕つき ${suffix()}`);

  await page.goto(`/studio/videos/${video.shortId}`);
  // Details: a tag and two chapters.
  await page.getByLabel("タグ").fill("ゲーム実況");
  await page.getByLabel("タグ").press("Enter");
  await page.getByRole("button", { name: "チャプターを追加" }).click();
  // A new row says nothing of its missing name until the field was left.
  const problems = page.getByTestId("chapter-row").getByRole("alert");
  await expect(page.getByLabel("チャプター1のなまえ")).toBeVisible();
  await expect(problems).toHaveCount(0);
  await page.getByLabel("チャプター1のなまえ").focus();
  await page.getByLabel("チャプター1の開始時間").focus();
  await expect(problems).toHaveText(["なまえを入力してね（100文字まで）"]);
  await page.getByLabel("チャプター1のなまえ").fill("オープニング");
  await expect(problems).toHaveCount(0);
  await page.getByRole("button", { name: "いまの再生位置に追加" }).click();
  // The second row landed at 0:00 too (the preview has not played): saving says so, and waits.
  await expect(page.getByLabel("チャプター2の開始時間")).toHaveValue("0:00");
  await expect(problems).toHaveCount(0);
  await page.getByRole("button", { name: "保存する" }).click();
  await expect(page.getByTestId("chapter-row").nth(1).getByRole("alert")).toBeVisible();
  await expect(page.getByLabel("チャプター2の開始時間")).toBeFocused();
  await page.getByLabel("チャプター2の開始時間").fill("0:20");
  await page.getByLabel("チャプター2のなまえ").fill("本編スタート");
  await page.getByRole("button", { name: "保存する" }).click();
  await expect(page.getByText("保存したよ！")).toBeVisible();

  // Thumbnail: a moment picked from the video, then an uploaded picture, then back to the automatic one.
  await page.getByRole("button", { name: "動画からえらぶ" }).click();
  const picker = page.getByRole("dialog");
  await expect
    .poll(
      () => picker.locator("video").evaluate((element: HTMLVideoElement) => element.readyState),
      { timeout: 30_000 },
    )
    .toBeGreaterThanOrEqual(2);
  await picker.getByRole("button", { name: "この場面を使う" }).click();
  await expect(page.getByText("サムネイルを変更したよ！")).toBeVisible({ timeout: 30_000 });
  await expect(picker).toHaveCount(0);
  await page.getByLabel("画像をアップロード").setInputFiles(picture("thumbnail.png"));
  await cropToFrame(page);
  await expect(page.getByText("サムネイルを変更したよ！").last()).toBeVisible({
    timeout: 30_000,
  });
  await page.getByRole("button", { name: "自動に戻す" }).click();
  await expect(page.getByText("サムネイルを自動に戻したよ")).toBeVisible();
  await expect(page.getByRole("button", { name: "自動に戻す" })).toBeDisabled();

  // Subtitles: add a Japanese track by typing it.
  await page.getByRole("tab", { name: "字幕" }).click();
  await page.getByRole("button", { name: "字幕を追加" }).click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("字幕の内容")
    .fill("WEBVTT\n\n00:00:00.000 --> 00:00:30.000\nこんにちは、字幕です\n");
  await dialog.getByRole("button", { name: "字幕を追加" }).click();
  await expect(page.getByText("字幕を追加したよ！")).toBeVisible();
  await expect(page.getByTestId("subtitle-track")).toContainText("日本語");
  await expect(page.getByTestId("subtitle-track")).toContainText("デフォルト");
  // What can be done with it is behind its ⋯: it stops being the default, and is it again.
  const track = page.getByTestId("subtitle-track");
  await track.getByRole("button").click();
  await page.getByRole("menuitem", { name: "デフォルトを外す" }).click();
  await expect(page.getByText("デフォルトを外したよ")).toBeVisible();
  await expect(track).not.toContainText("デフォルト");
  await track.getByRole("button").click();
  await page.getByRole("menuitem", { name: "デフォルトにする" }).click();
  await expect(track).toContainText("デフォルト");

  // On the watch page the default track is on, the tag is listed and the chapter is named.
  await page.goto(`/watch/${video.shortId}`);
  await expectPlaying(page);
  await expect(page.getByTestId("player-captions")).toHaveText("こんにちは、字幕です");
  await page.keyboard.press("c");
  await expect(page.getByTestId("player-captions")).toHaveCount(0);
  await page.getByRole("button", { name: "もっと見る" }).click();
  await expect(page.getByTestId("video-description")).toContainText("#ゲーム実況");
  await page
    .getByTestId("video-description")
    .getByRole("button", { name: /本編スタート/ })
    .click();
  await expect.poll(() => currentTime(page)).toBeGreaterThanOrEqual(20);
});

test("liking a video and saving it for later fill the built-in playlists", async ({
  page,
  me: _me,
  request,
}) => {
  const { video } = await makeCreator(request, `いいねテスト ${suffix()}`);
  await page.goto(`/watch/${video.shortId}`);
  // The shared action row: a heart for the like, saving offers watch later.
  const actions = page.getByTestId("content-actions").first();
  const like = actions.getByTestId("video-like");
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await like.click();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await expect(like).toHaveText("1");
  await actions.getByRole("button", { name: "保存する" }).click();
  await page.getByRole("menuitem", { name: "あとで見る" }).click();
  await expect(page.getByText("「あとで見る」に追加したよ！")).toBeVisible();

  // Both stay after a reload…
  await page.reload();
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await actions.getByRole("button", { name: "保存する" }).click();
  await expect(page.getByRole("menuitem", { name: "あとで見るに追加済み" })).toBeVisible();
  await page.keyboard.press("Escape");

  // …and the video is in "liked videos" and "watch later".
  await page.goto("/playlist/LL");
  await expect(page.getByTestId("playlist-title")).toHaveText("高評価した動画");
  await expect(page.getByTestId("video-card").filter({ hasText: video.title })).toBeVisible();
  await page.goto("/playlist/WL");
  await expect(page.getByTestId("video-card").filter({ hasText: video.title })).toBeVisible();

  // A dislike, in the more menu, takes the like back.
  await page.goto(`/watch/${video.shortId}`);
  await actions.getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "低評価" }).click();
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await expect(like).toHaveText("");
});

test("videos are saved to a new playlist, reordered and played through it", async ({
  page,
  me,
  request,
}) => {
  const creator = await makeCreator(request, `一本目 ${suffix()}`);
  const second = await makeVideo(request, creator.owner, `二本目 ${suffix()}`);
  const listName = `お気に入り ${suffix()}`;

  // Save the first video into a playlist made on the spot.
  await page.goto(`/watch/${creator.video.shortId}`);
  await page.getByTestId("content-actions").getByRole("button", { name: "保存する" }).click();
  await page.getByRole("menuitem", { name: "再生リストに保存" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "新しい再生リスト" }).click();
  await dialog.getByLabel("タイトル").fill(listName);
  await dialog.getByRole("button", { name: "作成する" }).click();
  await expect(page.getByText(`「${listName}」に追加したよ！`)).toBeVisible();

  // The second one goes in through the same dialog, from its card's menu.
  await page.goto(`/c/${creator.channel.handle}/videos`);
  await page.getByRole("button", { name: `${second.title}のメニュー` }).click();
  await page.getByRole("menuitem", { name: "再生リストに保存" }).click();
  await page
    .getByRole("dialog")
    .getByRole("checkbox", { name: new RegExp(listName) })
    .click();
  await expect(page.getByText(`「${listName}」に追加したよ！`)).toBeVisible();
  await page.keyboard.press("Escape");

  // The library lists it; its page shows both videos in the order they were added.
  await page.goto("/watch/playlists");
  await page.getByTestId("playlist-card").filter({ hasText: listName }).click();
  await expect(page.getByTestId("playlist-title")).toHaveText(listName);
  const cards = page.getByTestId("video-card");
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0)).toContainText(creator.video.title);

  // Move the first video down with the keyboard; the order is kept by the server.
  await page.getByRole("button", { name: `「${creator.video.title}」を並べかえる` }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(cards.nth(0)).toContainText(second.title);
  await expect(async () => {
    const { playlists } = await rpc<{ playlists: { id: string; title: string }[] }>(
      request,
      `${PLAYLISTS}/ListMyPlaylists`,
      {},
      me,
    );
    const list = playlists.find((playlist) => playlist.title === listName);
    const { items } = await rpc<{ items: { video: { id: string } }[] }>(
      request,
      `${PLAYLISTS}/ListPlaylistItems`,
      { playlistId: list?.id },
      me,
    );
    expect(items.map((item) => item.video.id)).toEqual([second.id, creator.video.id]);
  }).toPass({ timeout: 15_000 });

  // "Play all" starts the first video with the queue beside it.
  await page.getByRole("link", { name: "すべて再生" }).click();
  await expect(page.getByTestId("video-title")).toHaveText(second.title);
  await expect(page.getByTestId("playlist-queue")).toContainText("1 / 2");
  await expect(page.getByTestId("playlist-queue")).toContainText(creator.video.title);

  // A comment being written is not taken away: the next video waits for it, then starts by itself.
  await expect.poll(() => currentTime(page), { timeout: 30_000 }).toBeGreaterThan(0);
  const comment = page.getByRole("textbox", { name: "コメントを書く…" });
  await comment.fill("あとちょっとで書きおわる");
  await page.locator("video").evaluate((element: HTMLVideoElement) => {
    element.currentTime = element.duration;
  });
  const upNext = page.getByTestId("up-next");
  await expect(upNext).toContainText("次の動画");
  await page.waitForTimeout(2500);
  await expect(upNext).not.toContainText("秒後");
  await expect(comment).toHaveValue("あとちょっとで書きおわる");
  await comment.fill("");
  await comment.blur();
  // Nor while the comments are what is read: scrolled up under the player.
  const comments = page.locator("#video-comments");
  await comments.evaluate((part) => part.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(1500);
  await expect(upNext).not.toContainText("秒後");
  await page.getByTestId("watch-page").evaluate((element) => element.scrollTo(0, 0));
  await expect(upNext).toContainText("秒後");
  await expect(page.getByTestId("video-title")).toHaveText(creator.video.title, {
    timeout: 15_000,
  });

  // Renaming and deleting the playlist.
  await page.goto("/watch/playlists");
  await page.getByTestId("playlist-card").filter({ hasText: listName }).click();
  await page.getByRole("button", { name: `${listName}のメニュー` }).click();
  await page.getByRole("menuitem", { name: "編集する" }).click();
  await page.getByRole("dialog").getByLabel("タイトル").fill(`${listName} 改`);
  await page.getByRole("dialog").getByRole("button", { name: "保存する" }).click();
  await expect(page.getByTestId("playlist-title")).toHaveText(`${listName} 改`);
  await page.getByRole("button", { name: `${listName} 改のメニュー` }).click();
  await page.getByRole("menuitem", { name: "削除する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await expect(page).toHaveURL(/\/watch\/playlists$/);
  await expect(page.getByTestId("playlist-card").filter({ hasText: listName })).toHaveCount(0);
});

test("feeds: subscriptions filtered by genre, trending, and a recommendation turned away and brought back", async ({
  page,
  me,
  request,
}) => {
  const owner = await createAccount(request, "creator");
  const channel = await makeChannel(request, owner, `ジャンル${suffix()}`);
  const music = await makeVideo(request, owner, `音楽の動画 ${suffix()}`, {
    fields: { category: "VIDEO_CATEGORY_MUSIC" },
  });
  const gaming = await makeVideo(request, owner, `ゲームの動画 ${suffix()}`, {
    fields: { category: "VIDEO_CATEGORY_GAMING" },
  });
  await rpc(request, `${CHANNELS}/Subscribe`, { channelId: channel.id }, me);
  const card = (video: Video) => page.getByTestId("video-card").filter({ hasText: video.title });
  const genres = page.getByRole("radiogroup", { name: "ジャンル" });

  // The subscriptions feed has both videos; a genre chip narrows it down, and the address remembers it.
  await page.goto("/watch?feed=subscriptions");
  await expect(card(music)).toBeVisible();
  await expect(card(gaming)).toBeVisible();
  await genres.getByRole("radio", { name: /音楽/ }).click();
  await expect(page).toHaveURL(/category=3/);
  await expect(card(music)).toBeVisible();
  await expect(card(gaming)).toHaveCount(0);
  await genres.getByRole("radio", { name: /ペット/ }).click();
  await expect(page.getByText("このジャンルの動画は見つからなかったよ")).toBeVisible();
  await genres.getByRole("radio", { name: "すべて" }).click();
  await expect(card(gaming)).toBeVisible();

  // Trending opens (a video only trends once it has been watched, so the list may still be empty).
  await page.getByRole("tab", { name: "急上昇" }).click();
  await expect(page).toHaveURL(/feed=trending/);
  await expect(
    page.getByTestId("video-card").first().or(page.getByText("急上昇中の動画はまだないよ")),
  ).toBeVisible();

  // Home recommends the subscribed channel's videos. Turn one away, then take it back.
  await page.getByRole("tab", { name: "おすすめ" }).click();
  await expect(card(music)).toBeVisible();
  await card(music)
    .getByRole("button", { name: /のメニュー$/ })
    .click();
  await page.getByRole("menuitem", { name: "興味なし" }).click();
  await expect(page.getByTestId("video-dismissed")).toContainText("この動画はもうおすすめしないよ");
  // Its card is not seen any more, and keeps its room under the words.
  await expect(card(music)).toBeHidden();
  await page.getByTestId("video-dismissed").getByRole("button", { name: "元に戻す" }).click();
  await expect(card(music)).toBeVisible();

  // Turning a whole channel away takes all of its videos along; that can be undone as well.
  await card(gaming)
    .getByRole("button", { name: /のメニュー$/ })
    .click();
  await page.getByRole("menuitem", { name: "このチャンネルをおすすめしない" }).click();
  await expect(page.getByTestId("video-dismissed")).toContainText(
    `「${channel.name}」の動画はもうおすすめしないよ`,
  );
  await expect(card(music)).toHaveCount(0);
  await expect(card(gaming)).toBeHidden();
  await page.getByTestId("video-dismissed").getByRole("button", { name: "元に戻す" }).click();
  await expect(card(music)).toBeVisible();
  await expect(card(gaming)).toBeVisible();
});

/** Takes a video out of its list with the keyboard alone, through the menu of its card. */
async function takeOutByKeyboard(page: Page, title: string, action: string): Promise<void> {
  const more = page.getByRole("button", { name: `${title}のメニュー` });
  await more.focus();
  await page.keyboard.press("Enter");
  const entry = page.getByRole("menuitem", { name: action });
  await expect(entry).toBeVisible();
  await entry.focus();
  await page.keyboard.press("Enter");
  await expect(more).toHaveCount(0);
}

test("a video taken out of a playlist by keyboard leaves the focus at the one in its place", async ({
  page,
  me,
  request,
}) => {
  const creator = await makeCreator(request, `一本目 ${suffix()}`);
  const second = await makeVideo(request, creator.owner, `二本目 ${suffix()}`);
  const third = await makeVideo(request, creator.owner, `三本目 ${suffix()}`);
  const { playlist } = await rpc<{ playlist: { id: string } }>(
    request,
    `${PLAYLISTS}/CreatePlaylist`,
    { title: "順番に見る", visibility: "VISIBILITY_PRIVATE" },
    me,
  );
  // One's own list, whose rows can be moved, and "watch later", whose rows are numbered.
  for (const [playlistId, firstOf] of [
    [
      playlist.id,
      (title: string) => page.getByRole("button", { name: `「${title}」を並べかえる` }),
    ],
    ["WL", (title: string) => page.getByRole("link", { name: title, exact: true })],
  ] as const) {
    for (const { id } of [creator.video, second, third])
      await rpc(request, `${PLAYLISTS}/AddPlaylistItem`, { playlistId, videoId: id }, me);
    await page.goto(`/playlist/${playlistId}`);
    await expect(page.getByTestId("video-card")).toHaveCount(3);
    const titles = await page.getByTestId("video-card").getByRole("heading").allTextContents();
    await takeOutByKeyboard(page, titles[1]!, "再生リストから外す");
    await expect(firstOf(titles[2]!)).toBeFocused();
    // The last one of the list: the one before it.
    await takeOutByKeyboard(page, titles[2]!, "再生リストから外す");
    await expect(firstOf(titles[0]!)).toBeFocused();
  }
});

test("a video taken out of the history by keyboard leaves the focus at the one in its place", async ({
  page,
  me: _me,
  request,
}) => {
  const creator = await makeCreator(request, `一本目 ${suffix()}`);
  const second = await makeVideo(request, creator.owner, `二本目 ${suffix()}`);
  for (const { shortId } of [creator.video, second]) {
    await page.goto(`/watch/${shortId}`);
    await expectPlaying(page);
    await expect.poll(() => currentTime(page), { timeout: 30_000 }).toBeGreaterThan(3);
    await page.keyboard.press("k");
  }
  await page.goto("/watch/history");
  await expect(page.getByTestId("video-card")).toHaveCount(2);
  await takeOutByKeyboard(page, second.title, "履歴から削除");
  await expect(page.getByRole("link", { name: creator.video.title, exact: true })).toBeFocused();
});

test("watch history keeps what was watched; entries can be removed and recording paused", async ({
  page,
  me,
  request,
}) => {
  const { video } = await makeCreator(request, `履歴テスト ${suffix()}`);
  await page.goto(`/watch/${video.shortId}`);
  await expectPlaying(page);
  await expect.poll(() => currentTime(page), { timeout: 30_000 }).toBeGreaterThan(3);
  await page.keyboard.press("k");

  await page.goto("/watch/history");
  await expect(page.getByRole("heading", { name: "今日" })).toBeVisible();
  const entry = page.getByTestId("video-card").filter({ hasText: video.title });
  await expect(entry).toBeVisible();

  await entry.getByRole("button", { name: /のメニュー$/ }).click();
  await page.getByRole("menuitem", { name: "履歴から削除" }).click();
  await expect(entry).toHaveCount(0);
  await expect(page.getByText("まだ履歴がないよ")).toBeVisible();

  // Pausing is a setting of the account.
  await page.getByRole("switch").click();
  await expect(page.getByText("履歴の記録を止めたよ")).toBeVisible();
  await expect(async () => {
    expect(
      (await rpc<{ paused?: boolean }>(request, `${PLAYBACK}/GetWatchHistorySettings`, {}, me))
        .paused,
    ).toBe(true);
  }).toPass();
  await expect(page.getByText("履歴の記録を止めているよ")).toBeVisible();
});

test("a viewer subscribes on the channel page and chooses notifications; the owner sees them", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const { owner, channel, video } = await makeCreator(request, `チャンネル紹介 ${suffix()}`);
  await rpc(
    request,
    `${CHANNELS}/UpdateChannel`,
    {
      channelId: channel.id,
      description: "登録してね！",
      links: { links: [{ title: "ブログ", url: "https://example.com/blog" }] },
    },
    owner,
  );

  await page.goto(`/c/${channel.handle}`);
  await expect(page.getByTestId("channel-name")).toHaveText(channel.name);
  await expect(page.getByTestId("subscriber-count")).toHaveText("0 登録者");
  await expect(
    page.getByTestId("video-card").filter({ hasText: video.title }).first(),
  ).toBeVisible();

  await page.getByRole("button", { name: "登録", exact: true }).click();
  await expect(page.getByText(`「${channel.name}」を登録したよ！`)).toBeVisible();
  await expect(page.getByTestId("subscriber-count")).toHaveText("1 登録者");

  // Every upload, please.
  await page.getByRole("button", { name: `「${channel.name}」の登録と通知` }).click();
  await page.getByRole("menuitem", { name: "すべて通知" }).click();
  await expect(async () => {
    const { subscriptions } = await rpc<{
      subscriptions: { channel: { id: string }; notificationLevel: string }[];
    }>(request, `${CHANNELS}/ListSubscriptions`, {}, me);
    expect(
      subscriptions.find((subscription) => subscription.channel.id === channel.id)
        ?.notificationLevel,
    ).toBe("NOTIFICATION_LEVEL_ALL");
  }).toPass({ timeout: 15_000 });

  // The tabs: videos, about.
  await page.getByRole("tab", { name: "動画" }).click();
  await expect(page).toHaveURL(new RegExp(`/c/${channel.handle}/videos$`));
  await expect(page.getByTestId("video-card").filter({ hasText: video.title })).toBeVisible();
  await page.getByRole("tab", { name: "概要" }).click();
  await expect(page.getByText("登録してね！").last()).toBeVisible();
  await expect(page.getByRole("link", { name: /ブログ/ })).toHaveAttribute(
    "href",
    "https://example.com/blog",
  );

  // "My subscriptions" lists the channel.
  await page.goto("/watch/channels");
  await expect(
    page.getByTestId("channel-row").filter({ hasText: channel.name }).first(),
  ).toBeVisible();

  // The owner, and only the owner, has a subscribers tab with the new subscriber.
  await expect(page.getByRole("tab", { name: "登録者" })).toHaveCount(0);
  const ownerPage = await secondBrowser(browser, page, baseURL, owner);
  await ownerPage.goto(`/c/${channel.handle}`);
  await ownerPage.getByRole("tab", { name: "登録者" }).click();
  await expect(ownerPage.getByText(`@${me.handle}`)).toBeVisible();
  await ownerPage.context().close();

  // Unsubscribing.
  await page.goto(`/c/${channel.handle}`);
  await page.getByRole("button", { name: `「${channel.name}」の登録と通知` }).click();
  await page.getByRole("menuitem", { name: "登録を解除" }).click();
  await expect(page.getByRole("button", { name: "登録", exact: true })).toBeVisible();
});

test("drafts and scheduled videos are the owner's alone; a video can be unpublished and deleted", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const channel = await makeChannel(request, me, `予約チャンネル${suffix()}`);
  const draft = await makeVideo(request, me, `下書きの動画 ${suffix()}`, { publish: false });
  const visitor = await createAccount(request, "visitor");

  // The owner can open the watch page of a draft and is told what it is.
  await page.goto(`/watch/${draft.shortId}`);
  await expect(page.getByTestId("owner-notice")).toContainText("この動画はまだ下書きだよ");
  // Nobody else can.
  const visitorPage = await secondBrowser(browser, page, baseURL, visitor);
  await visitorPage.goto(`/watch/${draft.shortId}`);
  await expect(visitorPage.getByTestId("gone")).toBeVisible();

  // Schedule it from the editor.
  await page.goto(`/studio/videos/${draft.shortId}`);
  await page.getByTestId("video-status").getByRole("button", { name: "公開する" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("tab", { name: "日時を予約" }).click();
  await dialog.getByRole("button", { name: "予約する" }).click();
  await expect(page.getByText("公開を予約したよ！")).toBeVisible();
  await expect(page.getByTestId("video-status")).toContainText("に公開");
  await page.goto("/studio/videos");
  await page.getByRole("radio", { name: "公開予約" }).click();
  await expect(page.getByTestId("studio-video").filter({ hasText: draft.title })).toBeVisible();

  // Cancel the schedule, publish now, and the visitor can watch.
  await page.goto(`/studio/videos/${draft.shortId}`);
  await page.getByRole("button", { name: "予約を取り消す" }).click();
  await expect(page.getByText("下書きに戻したよ")).toBeVisible();
  await page.getByTestId("video-status").getByRole("button", { name: "公開する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "いますぐ公開" }).click();
  await expect(page.getByText("動画を公開したよ！🎉")).toBeVisible();
  await visitorPage.goto(`/watch/${draft.shortId}`);
  await expect(visitorPage.getByTestId("video-title")).toHaveText(draft.title);
  await visitorPage.context().close();

  // Delete it from the studio's video list.
  await page.goto("/studio/videos");
  const row = page.getByTestId("studio-video").filter({ hasText: draft.title });
  await row.getByRole("button", { name: /のメニュー$/ }).click();
  await page.getByRole("menuitem", { name: "削除する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await expect(page.getByText("動画を削除したよ")).toBeVisible();
  await expect(row).toHaveCount(0);
  await page.goto(`/c/${channel.handle}/videos`);
  await expect(page.getByText("動画はまだないよ")).toBeVisible();
});

test("studio analytics show a channel's and a video's numbers", async ({ page, me, request }) => {
  const channel = await makeChannel(request, me, `分析チャンネル${suffix()}`);
  const video = await makeVideo(request, me, `分析する動画 ${suffix()}`);
  // Someone watches, so there is something to count.
  const viewer = await createAccount(request, "viewer");
  const { sessionId } = await rpc<{ sessionId: string }>(
    request,
    `${PLAYBACK}/StartPlayback`,
    { videoId: video.id, source: "TRAFFIC_SOURCE_SEARCH" },
    viewer,
  );
  await rpc(
    request,
    `${PLAYBACK}/ReportPlayback`,
    { sessionId, positionSeconds: 12, playing: true },
    viewer,
  );
  await rpc(
    request,
    `${CHANNELS}/Subscribe`,
    { channelId: channel.id, sourceVideoId: video.id },
    viewer,
  );

  await page.goto("/studio/analytics");
  await expect(page.getByRole("tab", { name: "動画" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { name: "アナリティクス" })).toBeVisible();
  await expect(page.getByTestId("realtime-analytics")).toBeVisible();
  await expect(page.getByTestId("stat-tile")).toHaveCount(4);
  await expect(page.getByTestId("stat-tile").filter({ hasText: "視聴回数" })).toBeVisible();
  await expect(page.getByTestId("trend-chart")).toBeVisible();
  await expect(page.getByRole("region", { name: "どこから見に来た？" })).toBeVisible();
  // The period is the one filter: it scopes every number below it.
  await page.getByRole("radio", { name: "7日間" }).click();
  await expect(page.getByRole("radio", { name: "7日間" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByTestId("trend-chart")).toBeVisible();
  // The chart can be read with the keyboard: its value text names a day and a number.
  const readout = page.getByTestId("trend-chart").getByRole("slider");
  await readout.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(readout).toHaveAttribute("aria-valuetext", /.+: .+/);

  // One video: the same report plus audience retention.
  await page.goto(`/studio/videos/${video.shortId}?tab=analytics`);
  await expect(page.getByRole("region", { name: "視聴者維持率" })).toBeVisible();
  await expect(page.getByTestId("stat-tile")).toHaveCount(4);
  await expect(page.getByTestId("realtime-analytics")).toBeVisible();
});

test("a watch party: what was said while the connection was away is there when it is back", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const { video } = await makeCreator(request, `回線の動画 ${suffix()}`);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const { session } = await rpc<{ session: { party: { id: string; code: string } } }>(
    request,
    "tokuly.video.v1.WatchPartyService/CreateParty",
    { videoId: video.id },
    friend,
  );
  const { code } = session.party;
  const line = await realtimeLine(page);
  await page.goto(`/join/party/${code}`);
  await page.getByRole("button", { name: "参加する！" }).click();
  await expect(page.getByTestId("party-room")).toBeVisible();
  const friendPage = await secondBrowser(browser, page, baseURL, friend);
  await friendPage.goto(`/join/party/${code}`);
  await expect(friendPage.getByTestId("party-room")).toBeVisible();
  await expect(page.getByTestId("party-count")).toHaveText("2人が参加中");

  await line.drop();
  await friendPage.getByLabel("メッセージを送る…").fill("聞こえる？");
  await friendPage.getByLabel("メッセージを送る…").press("Enter");
  await expect(
    friendPage.getByTestId("party-message").filter({ hasText: "聞こえる？" }),
  ).toBeVisible();
  const said = page.getByTestId("party-message").filter({ hasText: "聞こえる？" });
  await expect(said).toHaveCount(0);
  line.reconnect();
  await expect(said).toBeVisible();
  await friendPage.context().close();
});

test("the link of a watch party that is over says so and leads to its video", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const { video } = await makeCreator(request, `おわりの動画 ${suffix()}`);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const parties = "tokuly.video.v1.WatchPartyService";
  const { session } = await rpc<{ session: { party: { id: string; code: string } } }>(
    request,
    `${parties}/CreateParty`,
    { videoId: video.id },
    friend,
  );
  await rpc(request, `${parties}/EndParty`, { partyId: session.party.id }, friend);
  const guestPage = await secondBrowser(browser, page, baseURL);
  for (const visitor of [page, guestPage]) {
    await visitor.goto(`/join/party/${session.party.code}`);
    await expect(visitor.getByText("パーティーは終了したよ")).toBeVisible();
    // To somebody who was never in it.
    await expect(visitor.getByText("このリンクからはもう参加できないよ。")).toBeVisible();
    await visitor.getByRole("link", { name: "動画のページへ" }).click();
    // The page itself: its address stands for a moment even where it sends a guest to sign in.
    await expect(visitor.getByRole("heading", { name: video.title })).toBeVisible();
    await expect(visitor).toHaveURL(new RegExp(`/watch/${video.shortId}`));
  }
});

test("the page of a watch party that is over thanks whoever was in it", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const { video } = await makeCreator(request, `おわりの動画 ${suffix()}`);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const parties = "tokuly.video.v1.WatchPartyService";
  const { session } = await rpc<{ session: { party: { id: string; code: string } } }>(
    request,
    `${parties}/CreateParty`,
    { videoId: video.id, allowGuests: true },
    friend,
  );
  const guestPage = await secondBrowser(browser, page, baseURL);
  await guestPage.goto(`/join/party/${session.party.code}`);
  await guestPage.getByLabel("なまえ").fill("ゲスト");
  await guestPage.getByRole("button", { name: "ゲストで参加する" }).click();
  await page.goto(`/party/${session.party.code}`);
  await page.getByRole("button", { name: "参加する！" }).click();
  for (const visitor of [page, guestPage])
    await expect(visitor.getByTestId("party-room")).toBeVisible();
  await rpc(request, `${parties}/EndParty`, { partyId: session.party.id }, friend);
  for (const visitor of [page, guestPage]) {
    await visitor.goto(`/join/party/${session.party.code}`);
    await expect(visitor.getByText("一緒に見てくれてありがとう！")).toBeVisible();
    await expect(visitor.getByRole("link", { name: "動画のページへ" })).toBeVisible();
  }
});

test("a watch party: playback follows the host, people chat, a guest joins by link", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const { owner, video } = await makeCreator(request, `パーティーの動画 ${suffix()}`);
  const nextVideo = await makeVideo(request, owner, `つぎの動画 ${suffix()}`);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);

  // The host starts a party from the watch page.
  await page.goto(`/watch/${video.shortId}`);
  await expectPlaying(page);
  await page.getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "一緒に見る" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "パーティーをはじめる" }).click();
  await expect(page).toHaveURL(/\/party\//);
  await expect(page.getByTestId("party-room")).toBeVisible();
  const code = new URL(page.url()).pathname.split("/").pop() as string;

  // The invite shows the link that works for everyone, and notifies friends.
  await page.getByRole("button", { name: "招待" }).click();
  await expect(page.getByTestId("invite-url")).toHaveText(new RegExp(`/join/party/${code}$`));
  await page
    .getByRole("dialog")
    .getByRole("button", { name: new RegExp(friend.handle) })
    .click();
  await page.getByRole("dialog").getByRole("button", { name: "1人に招待を送る" }).click();
  await expect(page.getByText("1人に招待を送ったよ！")).toBeVisible();
  await page.keyboard.press("Escape");

  // A friend opens the link, sees what is on, and joins.
  const friendPage = await secondBrowser(browser, page, baseURL, friend);
  // No test can press what is in the browser's own window: it does what the page said to it, else it stops the video.
  await friendPage.addInitScript(() => {
    const said = new Map<string, MediaSessionActionHandler | null>();
    const set = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
    navigator.mediaSession.setActionHandler = (action, handler) => {
      said.set(action, handler);
      set(action, handler);
    };
    Object.assign(window, {
      pressInSmallWindow(action: MediaSessionAction) {
        const handler = said.get(action);
        if (handler) handler({ action });
        else document.querySelector("video")?.pause();
      },
    });
  });
  await friendPage.goto(`/join/party/${code}`);
  await expect(friendPage).toHaveURL(new RegExp(`/party/${code}$`));
  await expect(friendPage.getByTestId("party-door")).toContainText(video.title);
  await friendPage.getByRole("button", { name: "参加する！" }).click();
  await expect(friendPage.getByTestId("party-room")).toBeVisible();
  await expect(page.getByTestId("party-count")).toHaveText("2人が参加中");
  // Only the host drives: the friend's player says so.
  await expect(friendPage.getByText("ホストが再生を操作しているよ")).toBeVisible();

  // The host plays: the friend's player starts and stays close.
  await expect(player(page)).toBeVisible();
  await page.keyboard.press("k");
  await expectPlaying(page);
  await expectPlaying(friendPage);
  await expect
    .poll(async () => Math.abs((await currentTime(page)) - (await currentTime(friendPage))), {
      timeout: 20_000,
    })
    .toBeLessThan(2.5);

  // The small window over other pages drives no more than the player does: not for a moment.
  const stopped = await friendPage.evaluate(async () => {
    const film = document.querySelector("video") as HTMLVideoElement;
    let paused = film.paused;
    film.addEventListener("pause", () => {
      paused = true;
    });
    (window as unknown as { pressInSmallWindow(action: string): void }).pressInSmallWindow("pause");
    await new Promise((resolve) => setTimeout(resolve, 500));
    return paused;
  });
  expect(stopped).toBe(false);

  // The host jumps ahead: the friend follows.
  await page.keyboard.press("5");
  await expect.poll(() => currentTime(page)).toBeGreaterThan(19);
  await expect.poll(() => currentTime(friendPage), { timeout: 20_000 }).toBeGreaterThan(19);

  // The host pauses: so does the friend, on the same spot.
  await page.keyboard.press("k");
  await expect(player(page)).toHaveAttribute("data-state", "paused");
  await expect(player(friendPage)).toHaveAttribute("data-state", "paused", { timeout: 20_000 });
  await expect
    .poll(async () => Math.abs((await currentTime(page)) - (await currentTime(friendPage))), {
      timeout: 20_000,
    })
    .toBeLessThan(1);

  // Chat goes both ways.
  await friendPage.getByLabel("メッセージを送る…").fill("やっほー！");
  await friendPage.getByRole("button", { name: "送信" }).click();
  await expect(page.getByTestId("party-message").filter({ hasText: "やっほー！" })).toBeVisible();
  await page.getByLabel("メッセージを送る…").fill("いらっしゃい！");
  await page.getByLabel("メッセージを送る…").press("Enter");
  await expect(
    friendPage.getByTestId("party-message").filter({ hasText: "いらっしゃい！" }),
  ).toBeVisible();

  // The host puts another video on, by its link: everyone gets it.
  if ((page.viewportSize()?.width ?? 0) < 640) {
    await page.getByRole("button", { name: "パーティーのメニュー" }).click();
    await page.getByRole("menuitem", { name: "動画を変える" }).click();
  } else await page.getByRole("button", { name: "動画を変える" }).click();
  const picker = page.getByRole("dialog");
  await picker.getByRole("tab", { name: "リンクから" }).click();
  await picker
    .getByLabel("動画のリンクかIDを貼りつけ")
    .fill(`https://tokuly.example/watch/${nextVideo.shortId}`);
  await picker
    .getByTestId("party-pick")
    .filter({ hasText: nextVideo.title })
    .getByRole("button", { name: "これにする" })
    .click();
  await expect(page.getByTestId("party-room")).toContainText(nextVideo.title);
  await expect(friendPage.getByTestId("party-room")).toContainText(nextVideo.title);
  await expect(player(friendPage)).toHaveAttribute("data-state", "paused");

  // Someone without an account joins as a guest with just a name.
  const guestPage = await secondBrowser(browser, page, baseURL);
  await guestPage.goto(`/join/party/${code}`);
  await expect(guestPage.getByTestId("invitation")).toContainText(nextVideo.title);
  await guestPage.getByLabel("なまえ").fill("とおりすがり");
  await guestPage.getByRole("button", { name: "ゲストで参加する" }).click();
  await expect(guestPage.getByTestId("party-room")).toBeVisible();
  await expect(page.getByTestId("party-count")).toHaveText("3人が参加中");
  await expect(page.getByTestId("party-chat")).toContainText("とおりすがりさんが参加したよ");
  await expect(player(guestPage)).toBeVisible();

  // The member list names everyone with their role; the host removes the guest.
  await page.getByRole("tab", { name: /メンバー/ }).click();
  await expect(page.getByTestId("party-member")).toHaveCount(3);
  await expect(page.getByTestId("party-member").first()).toContainText("ホスト");
  await expect(page.getByTestId("party-member").filter({ hasText: "とおりすがり" })).toContainText(
    "ゲスト",
  );
  await page.getByRole("button", { name: "とおりすがりのメニュー" }).click();
  await page.getByRole("menuitem", { name: "退出させる" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "退出させる" }).click();
  await expect(guestPage.getByTestId("party-farewell")).toContainText(
    "ホストがあなたを退出させたよ",
  );
  await expect(page.getByTestId("party-member")).toHaveCount(2);
  await guestPage.context().close();

  // The host ends the party: it is over for the friend too.
  await page.getByRole("button", { name: "パーティーのメニュー" }).click();
  await page.getByRole("menuitem", { name: "パーティーを終了する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "パーティーを終了する" }).click();
  await expect(page.getByTestId("party-farewell")).toContainText("パーティーは終了したよ");
  await expect(friendPage.getByTestId("party-farewell")).toContainText(
    "ホストがパーティーを終了したよ",
  );
  await friendPage.context().close();
});

test("a watch party's bar stays as it is when the host leaves, with the word of its invitation", async ({
  page,
  me,
  request,
}) => {
  const { owner, video } = await makeCreator(request, `パーティーの動画 ${suffix()}`);
  await befriend(request, me, owner);
  const service = "tokuly.video.v1.WatchPartyService";
  const { session } = await rpc<{ session: { party: { id: string; code: string } } }>(
    request,
    `${service}/CreateParty`,
    { videoId: video.id },
    owner,
  );
  // The host has no browser here, and keeps the seat as one does: a silent host's party ends.
  const seat = setInterval(
    () =>
      void rpc(request, `${service}/HeartbeatParty`, { partyId: session.party.id }, owner).catch(
        () => {},
      ),
    10_000,
  );
  await page.goto(`/party/${session.party.code}`);
  await page.getByRole("button", { name: "参加する！" }).click();
  const bar = page.locator("[data-page-header]");
  const menu = bar.getByRole("button", { name: "パーティーのメニュー" });
  const change = page.getByRole("menuitem", { name: "動画を変える" });
  const phone = (page.viewportSize()?.width ?? 0) < 640;
  const places = () =>
    bar.evaluate((it) =>
      [...it.querySelectorAll("h1, button")].map((one) => {
        const { x, width } = one.getBoundingClientRect();
        return { name: one.getAttribute("aria-label") ?? one.textContent, x, width };
      }),
    );
  await expect(menu).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const before = await places();
  const word = await bar
    .getByRole("button", { name: "招待" })
    .locator("[data-words]")
    .evaluate((it) => it.getBoundingClientRect().width);
  expect(word).toBeGreaterThan(20);
  await menu.click();
  await expect(page.getByRole("menuitem", { name: "退出する" })).toBeVisible();
  await expect(change).toHaveCount(0);
  await page.keyboard.press("Escape");

  clearInterval(seat);
  await rpc(request, `${service}/LeaveParty`, { partyId: session.party.id }, owner);
  // Who drives is told so by the player alone.
  await expect(page.getByText("ホストが再生を操作しているよ")).toHaveCount(0);
  await expect(bar.getByTestId("party-count")).toHaveText("1人が参加中");
  console.log(
    "MEASURED",
    JSON.stringify(before.map((b) => [b.name, Math.round(b.x), Math.round(b.width)])),
  );
  expect(await places()).toEqual(before);
  if (phone) {
    await menu.click();
    await change.click();
  } else await bar.getByRole("button", { name: "動画を変える" }).click();
  await expect(page.getByRole("dialog", { name: "動画を変える" })).toBeVisible();
});

test("the hub leads to the studio; みる's library to the history and the playlists", async ({
  page,
  me: _me,
}) => {
  await page.goto("/me");
  await expect(
    page.getByRole("main").getByRole("link", { name: "つくる", exact: true }),
  ).toHaveAttribute("href", "/studio");
  for (const [label, path] of [
    ["再生履歴", /\/watch\/history$/],
    ["再生リスト", /\/watch\/playlists$/],
  ] as const) {
    await page.goto("/watch");
    await page.getByRole("button", { name: "ライブラリ" }).click();
    await page.getByRole("menuitem", { name: label }).click();
    await expect(page).toHaveURL(path);
  }
});

// ───────────────────────────── Sharing and reporting ─────────────────────────────

test("a video is reported from its card's menu and from the watch page, and sent to a friend in chat", async ({
  page,
  me,
  request,
}) => {
  const creator = await makeCreator(request, `通報される動画 ${suffix()}`);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);

  // The card's menu ends with send in chat, copy link and report.
  await page.goto(`/c/${creator.channel.handle}/videos`);
  await page.getByRole("button", { name: `${creator.video.title}のメニュー` }).click();
  await page.getByRole("menuitem", { name: "通報する" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(creator.video.title);
  await dialog.getByRole("radio", { name: /スパム/ }).click();
  await dialog.getByRole("button", { name: "通報する" }).click();
  await expect(page.getByText("通報を受け付けたよ")).toBeVisible();
  const mine = await rpc<{ reports: { subject: { type: string; id: string } }[] }>(
    request,
    "tokuly.engagement.v1.ReportService/ListMyReports",
    {},
    me,
  );
  expect(mine.reports.map((entry) => entry.subject.type)).toContain("SUBJECT_TYPE_VIDEO");

  // The watch page has the same entries behind its "more" button; the channel can be reported too.
  await page.goto(`/watch/${creator.video.shortId}`);
  const actions = page.getByTestId("content-actions").first();
  await actions.getByRole("button", { name: "シェアする" }).click();
  await page.getByRole("menuitem", { name: "チャットで送る" }).click();
  const sheet = page.getByRole("dialog", { name: "ともだちに送る" });
  await sheet.getByRole("button", { name: friend.displayName }).click();
  await sheet.getByRole("button", { name: "送る（1）" }).click();
  await expect(page.getByText("1件のトークに送ったよ！")).toBeVisible();

  await page.goto(`/c/${creator.channel.handle}`);
  await page.getByTestId("profile-more").click();
  await expect(page.getByRole("menuitem", { name: "通報する" })).toBeVisible();
});

test("a clip is cut from a video and renamed: without a title the field says so and nothing is made", async ({
  page,
  me,
  request,
}) => {
  const { video } = await makeCreator(request, `切り抜きの元 ${suffix()}`);
  const clips = async () =>
    (
      await rpc<{ clips?: { title: string }[] }>(
        request,
        "tokuly.live.v1.ClipService/ListClips",
        { creatorId: me.userId },
        me,
      )
    ).clips ?? [];
  await page.goto(`/live/clips/new?video=${video.id}`);
  const title = page.getByLabel("タイトル", { exact: true });
  await expect(title).toHaveValue(/^切り抜きの元/);
  await title.fill("");
  await page.getByRole("button", { name: "クリップを公開する" }).click();
  await expect(title).toBeFocused();
  await expect(title).toHaveAccessibleDescription(/タイトルは1〜64文字で入力してね/);
  expect(await clips()).toHaveLength(0);

  const name = `名場面 ${suffix()}`;
  await title.fill(name);
  await title.press("Enter");
  await expect(page.getByTestId("clip-page")).toBeVisible();
  await expect(page.getByText(name).first()).toBeVisible();

  await page.getByRole("button", { name: "その他" }).first().click();
  await page.getByRole("menuitem", { name: "タイトルを変える" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("タイトル").fill(" ");
  await dialog.getByRole("button", { name: "保存" }).click();
  await expect(dialog.getByLabel("タイトル")).toBeFocused();
  await dialog.getByLabel("タイトル").fill(`${name}2`);
  await dialog.getByRole("button", { name: "保存" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(`${name}2`).first()).toBeVisible();
});
