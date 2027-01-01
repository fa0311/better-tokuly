import type { APIRequestContext, Browser, Locator, Page, TestInfo } from "@playwright/test";
import { holdAnswers } from "./answers";
import { grantCoins } from "./coins";
import { expectOwnCard, tagsOf } from "./page-tags";
import { expectReadOverWhite } from "./readable";
import { standIn } from "./server";
import {
  createChannel,
  createStream,
  endStream,
  getStream,
  goLiveFromBrowser,
  goLiveFromEncoder,
  holdPictureBack,
  PUBLISHING,
  type Stream,
  spanOf,
  startEncoder,
} from "./streams";
import {
  type Account,
  expect as baseExpect,
  befriend,
  createAccount,
  needs,
  needsOwnOrigin,
  RpcError,
  refusedForGuest,
  rpc,
  signInAs,
  test,
  withDevices,
} from "./support";

// Going live, archives and the media server take a while on a busy machine.
const expect = baseExpect.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 180_000 });

test.use(withDevices({ args: PUBLISHING }));

const STREAMS = "tokuly.live.v1.LiveStreamService";
const CHAT = "tokuly.live.v1.LiveChatService";
const POLLS = "tokuly.live.v1.LivePollService";
const OVERLAYS = "tokuly.live.v1.OverlayService";
const CHANNELS = "tokuly.video.v1.ChannelService";
const WALLET = "tokuly.wallet.v1.WalletService";

// ───────────────────────────── Arranging state ─────────────────────────────

const suffix = () =>
  `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;

async function coinsOf(request: APIRequestContext, account: Account): Promise<string> {
  return (
    (await rpc<{ balance: { coins?: string } }>(request, `${WALLET}/GetBalance`, {}, account))
      .balance.coins ?? "0"
  );
}

/** A second person's browser, signed in, at the size of the running project. */
async function browserOf(browser: Browser, testInfo: TestInfo, account: Account): Promise<Page> {
  const context = await browser.newContext({
    baseURL: testInfo.project.use.baseURL,
    locale: "ja-JP",
    timezoneId: testInfo.project.use.timezoneId,
    viewport: testInfo.project.use.viewport,
    hasTouch: testInfo.project.use.hasTouch,
  });
  const page = await context.newPage();
  await signInAs(page, account);
  return page;
}

/**
 * Opens the choice of the quality in the open menu of the player, once there is one: a server makes the
 * qualities of so many streams at once, and those of other tests may come first.
 */
async function openQualities(page: Page): Promise<void> {
  const entry = page.getByRole("menuitem", { name: "画質" });
  await expect(entry).toBeEnabled({ timeout: 90_000 });
  await entry.click();
}

const composer = (page: Page) => page.getByRole("textbox", { name: "チャットにメッセージを書く" });

async function say(page: Page, text: string): Promise<void> {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "送信" }).click();
}

const chatLines = (page: Page) => page.getByTestId("chat-list").getByTestId("chat-line");

// ───────────────────────────── Scheduling ─────────────────────────────

test("a stream scheduled in the studio shows under scheduled with a countdown for a friend", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  await createChannel(request, me);
  const friend = await createAccount(request, "livefan");
  await befriend(request, me, friend);
  const title = `予約配信 ${suffix()}`;

  await page.goto("/studio/live/new");
  await page.getByLabel("タイトル", { exact: true }).fill(title);
  await page.getByRole("button", { name: "設定", exact: true }).click();
  await page.getByText("日時を決めて予約する").click();
  await expect(page.getByLabel("日付")).not.toHaveValue("");
  await page.getByRole("button", { name: "これにする" }).click();
  await page.getByRole("button", { name: "配信を予約する" }).click();
  await expect(page).toHaveURL(/\/studio\/live\/[A-Za-z0-9_-]{11}$/);
  await expect(page.getByTestId("stream-status")).toHaveAttribute("data-status", "upcoming");

  const viewer = await browserOf(browser, testInfo, friend);
  await viewer.goto("/live?tab=upcoming");
  const card = viewer.getByTestId("friend-upcoming").getByTestId("stream-card").filter({
    hasText: title,
  });
  await expect(card).toBeVisible();
  await expect(card.getByTestId("countdown")).toHaveText(/^あと /);

  await card.click();
  await expect(viewer.getByTestId("upcoming-stage").getByTestId("countdown")).toHaveText(/^あと /);
  await viewer.getByRole("button", { name: "通知を受け取る" }).click();
  await expect(viewer.getByRole("button", { name: "通知オン" })).toBeVisible();
  await viewer.context().close();
});

test("friends' streams are over the list from the start: it is not pushed down by them", async ({
  page,
  request,
  me,
  server,
}) => {
  const friend = await createAccount(request, "streamer");
  await befriend(request, me, friend);
  await createChannel(request, friend);
  await createStream(request, friend, {
    scheduledAt: new Date(Date.now() + 3_600_000).toISOString(),
  });
  const friends = await holdAnswers(server, `${STREAMS}/ListFriendStreams`);
  await page.goto("/live");
  await page.getByRole("tab", { name: "配信予定" }).click();
  // Until they are known what is under them waits out of sight, and is seen where it stays.
  const genres = page.getByRole("radiogroup", { name: "ジャンル", includeHidden: true });
  await expect.poll(friends.held).toBeGreaterThan(0);
  await expect(genres).toBeHidden();
  await friends.release();
  await expect(page.getByTestId("friend-upcoming")).toBeVisible();
  await expect(genres).toBeVisible();
});

test("editing only the title leaves a planned start as it was, seconds included", async ({
  page,
  request,
  me,
}) => {
  await createChannel(request, me);
  // A start with seconds, as an API client may set it: the form's fields show minutes only.
  const at = new Date(Math.floor(Date.now() / 60_000) * 60_000 + 2 * 3_600_000 + 30_000);
  const stream = await createStream(request, me, { scheduledAt: at.toISOString() });

  await page.goto(`/studio/live/${stream.shortId}`);
  const title = page.getByLabel("タイトル", { exact: true });
  await title.fill("ちょっと遅れます！");
  await title.press("Enter");
  await expect(page.getByText("配信を保存したよ")).toBeVisible();

  const read = await getStream(request, stream.id, me);
  baseExpect(read.summary.title).toBe("ちょっと遅れます！");
  baseExpect(read.summary.scheduledAt).toBe(at.toISOString().replace(".000Z", "Z"));
});

// ───────────────────────────── Going live ─────────────────────────────

test("going live from the browser: a viewer watches and is counted, and sees the end", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  const watcher = await createAccount(request, "watcher");

  await goLiveFromBrowser(page, request, me, stream);
  // What its link says in other products while it is on air.
  const onAir = await tagsOf(request, `/live/${stream.shortId}`);

  const viewer = await browserOf(browser, testInfo, watcher);
  await viewer.goto(`/live/${stream.shortId}`);
  await expect(viewer.getByTestId("live-room")).toHaveAttribute("data-status", "2");
  await expect(viewer.getByTestId("live-player")).toBeVisible();
  await expect(async () => {
    const counts = await viewer
      .getByTestId("viewer-count")
      .evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute("data-count"))));
    baseExpect(Math.max(0, ...counts)).toBeGreaterThanOrEqual(1);
  }).toPass({ timeout: 45_000 });

  await endStream(page);
  await expect(viewer.getByTestId("live-room")).toHaveAttribute("data-status", "3");
  await expect(viewer.getByText("この配信は終了したよ")).toBeVisible();
  await viewer.context().close();

  // Last: only an API started for this web makes the card, and all of the above is checked on any.
  await needsOwnOrigin(request);
  expectOwnCard(onAir, {
    path: `/live/${stream.shortId}`,
    title: stream.title ?? "",
    description: "ライブ",
    type: "video.other",
  });
});

/** The one whose picture is on the stage: WebRTC and HLS have a video each. */
const shownVideo = (player: Locator) => player.locator('video[aria-hidden="false"]');

/** Waits until the video shows another picture than it began with, and says where it is. */
async function runs(video: Locator): Promise<void> {
  const at = () => video.evaluate((element: HTMLVideoElement) => element.currentTime);
  await expect
    .poll(() => video.evaluate((element: HTMLVideoElement) => element.videoWidth))
    .toBeGreaterThan(0);
  const before = await at();
  await expect.poll(at).toBeGreaterThan(before + 1);
}

test("a viewer rewinds a stream on air, and a clip is looked at before it is cut", async ({
  page,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  await goLiveFromEncoder(request, me, stream);
  await signInAs(page, await createAccount(request, "watcher"));
  await page.goto(`/live/${stream.shortId}`);
  const player = page.getByTestId("live-player");
  // The controls for rewinding are there from the start, off until there is something to go back to.
  const back = player.getByRole("button", { name: "10秒もどる" });
  const places = async () => {
    const [controls, delay] = [await back.boundingBox(), player.getByTestId("live-latency")];
    return [controls, (await delay.boundingBox())?.x, (await delay.boundingBox())?.y];
  };
  const before = await places();
  await runs(shownVideo(player));
  await player.hover();
  await expectReadOverWhite(page, player);
  await expect(back).toBeEnabled({ timeout: 40_000 });
  baseExpect(await places()).toEqual(before);
  const asked = page.waitForResponse(/\/live\/dvr\/.+\/index\.m3u8/);
  await back.click();
  expect((await asked).status()).toBe(200);
  await runs(shownVideo(player));
  // Counted from when the picture was recorded: it begins at a key frame, which may be earlier.
  const [, minutes, seconds] =
    /(\d+):(\d+)/.exec(await player.getByTestId("live-latency").innerText()) ?? [];
  const behind = Number(minutes) * 60 + Number(seconds);
  expect(behind).toBeGreaterThanOrEqual(8);
  expect(behind).toBeLessThan(25);
  await player.getByRole("button", { name: "ライブに戻る" }).click();
  await runs(shownVideo(player));

  await page.goto(`/live/clips/new?stream=${stream.id}&at=0`);
  const preview = page.getByTestId("clip-preview");
  await expect
    .poll(() => preview.evaluate((element: HTMLVideoElement) => element.readyState))
    .toBeGreaterThanOrEqual(2);
  await preview.evaluate((element: HTMLVideoElement) => {
    element.muted = true;
    return element.play();
  });
  await runs(preview);
});

test("a picture that comes later than the sound is recorded in step with it", async ({
  page,
  request,
  me,
}) => {
  needs(page, "encoder");
  await createChannel(request, me);
  const stream = await createStream(request, me);
  await holdPictureBack(page, 5000);
  await goLiveFromBrowser(page, request, me, stream);
  const { summary, playback } = await rpc<{
    stream: { summary: { startedAt: string }; playback: { dvrUrl: string } };
  }>(request, `${STREAMS}/GetStream`, { streamId: stream.id }, me).then((read) => read.stream);
  const recording = new URL(playback.dvrUrl);
  recording.searchParams.set("start", summary.startedAt);
  recording.searchParams.set("duration", "6");
  // Its first piece holds what was sent first.
  await expect(async () => {
    const { video, audio } = await spanOf(recording.href);
    baseExpect(audio[1] - audio[0], JSON.stringify({ video, audio })).toBeGreaterThan(3);
  }).toPass({ timeout: 30_000 });
  const { video, audio } = await spanOf(recording.href);
  const said = JSON.stringify({ video, audio });
  baseExpect(Math.abs(video[0] - audio[0]), said).toBeLessThan(0.7);
  baseExpect(Math.abs(video[1] - audio[1]), said).toBeLessThan(0.7);
  await endStream(page);
});

test("a stream on air plays in a lower quality the viewer picks, and nothing moves", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "encoder");
  await createChannel(request, me);
  const stream = await createStream(request, me, { lowLatency: false });
  await goLiveFromBrowser(page, request, me, stream);

  const watcher = await createAccount(request, "watcher");
  const viewer = await browserOf(browser, testInfo, watcher);
  const player = viewer.getByTestId("live-player");
  const settings = player.getByRole("button", { name: "設定" });
  await viewer.goto(`/live/${stream.shortId}`);
  await expect(player).toHaveAttribute("data-transport", "hls");
  await expect(player).toHaveAttribute("data-playing", "true", { timeout: 45_000 });
  const pictureHeight = () =>
    player.locator("video").evaluate((video: HTMLVideoElement) => video.videoHeight);
  const box = await player.boundingBox();

  await player.hover();
  await settings.click();
  await openQualities(viewer);
  await viewer.getByRole("menuitemradio", { name: "240p" }).click();
  await expect(player).toHaveAttribute("data-quality", "240");
  await expect.poll(pictureHeight).toBe(240);
  await expect(player).toHaveAttribute("data-playing", "true");
  expect(await player.boundingBox()).toEqual(box);

  await endStream(page);
  await viewer.context().close();
});

test("a viewer who came before the lower qualities were made is told, and gets them without opening the page again", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "encoder");
  await createChannel(request, me);
  const stream = await createStream(request, me, { lowLatency: false });
  await goLiveFromBrowser(page, request, me, stream);

  const watcher = await createAccount(request, "watcher");
  const viewer = await browserOf(browser, testInfo, watcher);
  const viewerServer = await standIn(viewer);
  // As the server answers in a stream's first moments: its own quality alone, of a size not known yet.
  let made = false;
  await viewerServer.route(/\/live\/hls\/[^/]+\/index\.m3u8/, async (route) => {
    if (made) return route.fallback();
    const answer = await route.fetch();
    const body = (await answer.text()).replace(
      /#EXT-X-STREAM-INF:[^\n]*\n[^\n]*\/\d+p\/[^\n]*\n?/g,
      "",
    );
    await route.fulfill({ response: answer, body });
  });
  const player = viewer.getByTestId("live-player");
  const settings = player.getByRole("button", { name: "設定" });
  await viewer.goto(`/live/${stream.shortId}`);
  await expect(player).toHaveAttribute("data-playing", "true", { timeout: 45_000 });
  await player.hover();
  const place = await settings.boundingBox();
  await settings.click();
  const entry = viewer.getByRole("menuitem", { name: "画質" });
  await expect(entry).toContainText("準備中");
  await expect(entry).toBeDisabled();
  // Its place in the menu's layout: the menu itself is still opening.
  const inMenu = () =>
    entry.evaluate((element: HTMLElement) => {
      const menu = element.closest<HTMLElement>("[data-testid=live-settings]");
      return [element.offsetTop, element.offsetWidth, element.offsetHeight, menu?.offsetHeight];
    });
  const row = await inMenu();

  // The menu asks again every few seconds; that makes nobody a second viewer.
  await viewer.waitForTimeout(12_000);
  const watching = viewer.getByTestId("viewer-count").first();
  await expect(watching).toHaveAttribute("data-count", "1");

  // They are there now; the picture goes on, and nothing moves.
  // Not by taking the route away: one that is answering at that moment is then handled twice.
  made = true;
  await expect(entry).toBeEnabled({ timeout: 90_000 });
  expect(await inMenu()).toEqual(row);
  await expect(player).toHaveAttribute("data-playing", "true");
  await entry.click();
  await viewer.getByRole("menuitemradio", { name: "240p" }).click();
  await expect(player).toHaveAttribute("data-quality", "240");
  await expect(player).toHaveAttribute("data-playing", "true");
  await player.hover();
  expect(await settings.boundingBox()).toEqual(place);

  await endStream(page);
  await viewer.context().close();
});

test("a quality that is away for a moment stays the viewer's choice", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "encoder");
  await createChannel(request, me);
  const stream = await createStream(request, me, { lowLatency: false });
  await goLiveFromBrowser(page, request, me, stream);

  const watcher = await createAccount(request, "watcher");
  const viewer = await browserOf(browser, testInfo, watcher);
  const viewerServer = await standIn(viewer);
  const player = viewer.getByTestId("live-player");
  const settings = player.getByRole("button", { name: "設定" });
  await viewer.goto(`/live/${stream.shortId}`);
  const pictureHeight = () =>
    player.locator("video").evaluate((video: HTMLVideoElement) => video.videoHeight);
  await player.hover();
  await settings.click();
  await openQualities(viewer);
  await viewer.getByRole("menuitemradio", { name: "240p" }).click();
  await expect.poll(pictureHeight).toBe(240);
  const place = await settings.boundingBox();

  // Whoever makes the lower qualities begins again: for some seconds the server has none of 240p.
  const away = /\/live\/hls\/.*\/240p\//;
  await viewerServer.route(away, (route) => route.fulfill({ status: 404 }));
  // The picture goes on in another quality, and the control says what was chosen.
  await expect.poll(pictureHeight).toBeGreaterThan(240);
  await expect(player).toHaveAttribute("data-playing", "true");
  await player.hover();
  expect(await settings.boundingBox()).toEqual(place);
  await settings.click();
  await expect(viewer.getByRole("menuitem", { name: "画質" })).toContainText("240p");
  await viewer.keyboard.press("Escape");
  await viewerServer.unroute(away);

  await expect.poll(pictureHeight).toBe(240);
  await expect(player).toHaveAttribute("data-quality", "240");
  await expect(player).toHaveAttribute("data-playing", "true");

  await endStream(page);
  await viewer.context().close();
});

test("a small player whose quality is away plays the next larger one, and goes back", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  needs(page, "encoder");
  // Twice half a minute until the quality is asked for again, after the wait for it to be made.
  test.setTimeout(240_000);
  await createChannel(request, me);
  const stream = await createStream(request, me, { lowLatency: false });
  await goLiveFromBrowser(page, request, me, stream);

  const watcher = await createAccount(request, "watcher");
  const viewer = await browserOf(browser, testInfo, watcher);
  const viewerServer = await standIn(viewer);
  // As narrow as a phone: only 240p is as small as the player.
  await viewer.setViewportSize({ width: 390, height: 844 });
  const player = viewer.getByTestId("live-player");
  const quality = async () => Number(await player.getAttribute("data-quality"));
  await expect(async () => {
    await viewer.goto(`/live/${stream.shortId}`);
    await expect(player).toHaveAttribute("data-quality", "240");
  }).toPass({ timeout: 90_000 });
  const place = await player.boundingBox();

  const opened: string[] = [];
  viewer.on("request", (request) => {
    if (/\/live\/hls\/[^/]+\/index\.m3u8/.test(request.url())) opened.push(request.url());
  });
  for (const away of [
    /\/live\/hls\/.*\/240p\/[^?]*\.m3u8/,
    /\/live\/hls\/.*\/240p\/(?![^?]*\.m3u8)/,
  ]) {
    await viewerServer.route(away, (route) => route.fulfill({ status: 404 }));
    await expect.poll(quality, { timeout: 30_000 }).toBeGreaterThan(240);
    await expect(player).toHaveAttribute("data-playing", "true");
    expect(await player.boundingBox()).toEqual(place);
    await viewerServer.unroute(away);
    // Asked for again after half a minute.
    await expect.poll(quality, { timeout: 60_000 }).toBe(240);
    await expect(player).toHaveAttribute("data-playing", "true");
    expect(await player.boundingBox()).toEqual(place);
  }
  // The player went on all the time: a fatal error would have opened the stream anew.
  expect(opened).toEqual([]);

  await endStream(page);
  await viewer.context().close();
});

test("the picture comes over HLS while WebRTC still looks for a way, and changes to it without a gap", async ({
  page,
  server,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me, { lowLatency: true });
  await goLiveFromEncoder(request, me, stream, "opus");
  let letThrough = () => {};
  const held = new Promise<void>((resolve) => {
    letThrough = resolve;
  });
  await server.route(/\/whep/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto(`/live/${stream.shortId}`);
  const player = page.getByTestId("live-player");
  await expect(player).toHaveAttribute("data-transport", "hls");
  await expect(player).toHaveAttribute("data-playing", "true");
  await expect(page.getByRole("button", { name: "低遅延モード" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Every frame of the change: the picture, what is heard, what stands over it, and the place of everything.
  await player.evaluate((stage) => {
    const seen = new Set<string>();
    const look = () => {
      const over = stage.getAttribute("data-transport") === "webrtc";
      const [hls, realtime] = stage.querySelectorAll("video");
      const video = over ? realtime : hls;
      const tracks = (realtime?.srcObject as MediaStream | null)?.getAudioTracks() ?? [];
      const boxes = [stage, ...stage.querySelectorAll("button, input")].map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return [x, y, width, height].map(Math.round).join();
      });
      seen.add(
        JSON.stringify({
          picture: (video?.readyState ?? 0) >= 2 && (video?.videoWidth ?? 0) > 0,
          playing: stage.getAttribute("data-playing"),
          heard: Number(!hls?.muted) + Number(!realtime?.muted && tracks.some((it) => it.enabled)),
          boxes,
        }),
      );
      requestAnimationFrame(look);
    };
    look();
    Object.assign(window, { seen });
  });
  letThrough();
  await expect(player).toHaveAttribute("data-transport", "webrtc");
  await page.waitForTimeout(1000);
  const seen = await page.evaluate(() =>
    [...(window as unknown as { seen: Set<string> }).seen].map((it) => JSON.parse(it)),
  );
  expect(seen).toEqual([{ picture: true, playing: "true", heard: 1, boxes: expect.any(Array) }]);
});

/** Every way whose picture was on the stage of the player, from the page's first moment on. */
async function waysShown(page: Page) {
  await page.addInitScript(() => {
    const ways = new Set<string>();
    const look = () => {
      const stage = document.querySelector("[data-testid=live-player][data-playing=true]");
      if (stage) ways.add(stage.getAttribute("data-transport") ?? "");
      requestAnimationFrame(look);
    };
    look();
    Object.assign(window, { ways });
  });
  return () => page.evaluate(() => [...(window as unknown as { ways: Set<string> }).ways]);
}

/**
 * Whether the picture on the stage is heard: it has a sound that is not silence, and is not muted. WebKit on macOS
 * gives Web Audio silence for what comes over HLS, whatever the speakers play: there it says itself which sound it plays.
 */
const isHeard = (page: Page) =>
  page.getByTestId("live-player").evaluate(
    async (stage, saysItself) => {
      const [hls, realtime] = stage.querySelectorAll("video");
      const playing = stage.getAttribute("data-transport") === "hls" ? hls : realtime;
      if (!playing) return false;
      if (saysItself && !playing.srcObject) {
        const { audioTracks } = playing as unknown as {
          audioTracks: ArrayLike<{ enabled: boolean }>;
        };
        return (
          !playing.muted && !playing.paused && Array.from(audioTracks).some((it) => it.enabled)
        );
      }
      // A player's sound can be taken once, and goes where it was taken to from then on: it is listened to there again.
      const taken = window as unknown as { ears?: Map<HTMLVideoElement, AnalyserNode> };
      taken.ears ??= new Map();
      let ear = taken.ears.get(playing);
      if (!ear) {
        const stream = playing.srcObject as MediaStream | null;
        if (stream && !stream.getAudioTracks().length) return false;
        const context = new AudioContext();
        // Nothing is heard before it runs, which takes as long as the machine's sound does to open.
        await context.resume();
        ear = context.createAnalyser();
        const from = stream
          ? context.createMediaStreamSource(stream)
          : context.createMediaElementSource(playing);
        from.connect(ear).connect(context.destination);
        taken.ears.set(playing, ear);
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
      const samples = new Uint8Array(ear.fftSize);
      ear.getByteTimeDomainData(samples);
      return !playing.muted && samples.some((it) => it !== 128);
    },
    process.platform === "darwin" && page.context().browser()?.browserType().name() === "webkit",
  );

test("a low-latency stream whose sound WebRTC does not carry plays over HLS, with it", async ({
  page,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me, { lowLatency: true });
  await goLiveFromEncoder(request, me, stream, "aac");
  const shown = await waysShown(page);
  await page.goto(`/live/${stream.shortId}`);
  const player = page.getByTestId("live-player");
  await expect(player).toHaveAttribute("data-playing", "true");
  const realtime = page.getByRole("button", { name: "低遅延モード" });
  await expect(realtime).toHaveAttribute("aria-pressed", "false");
  await expect(player.getByText(/約\d+秒/)).toBeAttached();
  await expect.poll(() => isHeard(page)).toBe(true);

  // Asked for by the button: what plays goes on.
  await realtime.click();
  await expect(realtime).toHaveAttribute("aria-pressed", "false");
  await page.waitForTimeout(2000);
  await expect(player).toHaveAttribute("data-playing", "true");
  expect(await shown()).toEqual(["hls"]);
});

for (const [sound, heard] of [
  ["opus", true],
  ["none", false],
] as const)
  test(`a low-latency stream plays over WebRTC when nothing is missing from it there (${sound})`, async ({
    page,
    request,
    me,
  }) => {
    await createChannel(request, me);
    const stream = await createStream(request, me, { lowLatency: true });
    await goLiveFromEncoder(request, me, stream, sound);
    await page.goto(`/live/${stream.shortId}`);
    const player = page.getByTestId("live-player");
    await expect(player).toHaveAttribute("data-playing", "true");
    await expect(player).toHaveAttribute("data-transport", "webrtc");
    await expect.poll(() => isHeard(page)).toBe(heard);
  });

test("a new stream opens on the camera's picture and is made when it goes on air", async ({
  page,
  request,
  me,
}) => {
  needs(page, "camera", "microphone");
  const channelId = await createChannel(request, me);
  const streams = async () =>
    (await rpc<{ streams?: Stream[] }>(request, `${STREAMS}/ListChannelStreams`, { channelId }, me))
      .streams ?? [];
  await page.goto("/studio/live/new");
  await expect(page.getByTestId("publish-preview")).toBeVisible();
  await expect(page.getByTestId("stage-note")).toContainText("まだだれにも見えていないよ");
  // A name it can keep, and nothing made before the press.
  await expect(page.getByLabel("タイトル", { exact: true })).toHaveValue(/の配信$/);
  baseExpect(await streams()).toHaveLength(0);

  // Who may watch, then a setting of the sheet: both are what the stream is made with.
  await page.getByTestId("stage-audience").click();
  await page.getByRole("radio", { name: /^ともだち ともだちみんな/ }).click();
  await page.getByRole("button", { name: "これにする" }).click();
  await page.getByRole("button", { name: "設定", exact: true }).click();
  await page.getByText("アーカイブを残す").click();
  await page.getByRole("button", { name: "これにする" }).click();
  const action = page.getByTestId("stage-action");
  await expect(action).toHaveText(/配信をはじめる.*見られる人：ともだち/);
  // The button itself rises a pixel under the pointer: the one beside it tells whether they moved.
  const beside = page.getByRole("button", { name: "マイクをミュート" });
  const place = await beside.boundingBox();
  await action.press("Enter");
  // By the keyboard: the button keeps the focus while the stream is made and turns into the way to end it.
  await expect(action).toBeFocused();
  const stage = page.getByTestId("stage");
  await expect(stage).toHaveAttribute("data-action", "end", { timeout: 45_000 });
  await expect(action).toBeFocused();
  await expect(page).toHaveURL(/\/studio\/live\/[A-Za-z0-9_-]{11}$/);
  baseExpect(await beside.boundingBox()).toEqual(place);

  const made = await streams();
  baseExpect(made).toHaveLength(1);
  const read = await rpc<{ stream: { autoArchive?: boolean; summary: { visibility: string } } }>(
    request,
    `${STREAMS}/GetStream`,
    { streamId: made[0]?.id },
    me,
  );
  baseExpect(read.stream.summary.visibility).toBe("VISIBILITY_FRIENDS");
  baseExpect(read.stream.autoArchive ?? false).toBe(false);

  await endStream(page);
  // The next one starts with these settings, and with the usual audience.
  await page.goto("/studio/live/new");
  await expect(page.getByTestId("stage-audience")).toHaveText("みんな");
  await page.getByRole("button", { name: "設定", exact: true }).click();
  await expect(page.getByRole("switch", { name: /アーカイブを残す/ })).not.toBeChecked();
});

test("a planned stream that is called off says so, and is no ended one", async ({
  page,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  await page.goto(`/studio/live/${stream.shortId}`);
  await page.getByRole("button", { name: "この配信のメニュー" }).click();
  await page.getByText("配信をとりやめる").click();
  await page.getByRole("dialog").getByRole("button", { name: "配信をとりやめる" }).click();
  await expect(page.getByTestId("stage-note")).toHaveText("この配信はとりやめたよ。");
  await expect(page.getByTestId("stage-action")).toHaveText("新しい配信");
});

test("the control room says why a second encoder is refused, and nothing in it moves", async ({
  page,
  request,
  me,
}, testInfo) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  await goLiveFromEncoder(request, me, stream);
  await page.goto(`/studio/live/${stream.shortId}`);
  const note = page.getByTestId("stage-note");
  await expect(note).toHaveText("配信中！視聴者に届いているよ。たのしんでね！");
  const stage = page.locator("section", { has: note });
  // On a wide screen the film stands clear of the stage's words: the player's own lie over it, for a mouse.
  await stage.getByTestId("live-player").hover();
  await expectReadOverWhite(page, stage);
  const places = async () => [
    await note.boundingBox(),
    await page.getByTestId("stage-action").boundingBox(),
  ];
  const before = await places();

  // An application of theirs has a key of its own, and starts sending too.
  const { secret } = await rpc<{ secret: string }>(
    request,
    "tokuly.dev.v1.TokenService/CreateToken",
    { name: "encoder", scopes: ["live:broadcast"] },
    me,
  );
  const second = await startEncoder(request, { ...me, accessToken: secret }, stream);
  const says = "もうべつの配信ソフトやデバイスが映像を送っているから";
  await expect(note).toContainText(says);
  baseExpect(await places()).toEqual(before);
  await page.screenshot({ path: testInfo.outputPath("second-encoder.png") });
  await page.reload();
  await expect(note).toContainText(says);
  second.kill("SIGKILL");
  await rpc(request, `${STREAMS}/EndStream`, { streamId: stream.id }, me);
});

test("an archive is being prepared until it plays, and the open pages turn by themselves", async ({
  page,
  browser,
  request,
  me,
}, testInfo) => {
  await createChannel(request, me);
  const stream = await createStream(request, me, { autoArchive: true });
  const stop = await goLiveFromEncoder(request, me, stream);
  await page.goto(`/live/${stream.shortId}`);
  await expect(page.getByTestId("live-player")).toBeVisible();
  await page.waitForTimeout(6000);
  // On a wide screen what can be pressed under the picture is where it was, on air and after.
  const wide = testInfo.project.name === "desktop";
  const under = async () =>
    wide &&
    Promise.all(
      ["クリップを作る", "いいね", "コメント", "シェアする", "保存する"].map((name) =>
        page
          .getByRole("button", { name })
          .or(page.getByRole("link", { name }))
          .first()
          .boundingBox(),
      ),
    );
  const onAir = await under();
  if (onAir) baseExpect(onAir).not.toContain(null);
  await rpc(request, `${STREAMS}/EndStream`, { streamId: stream.id }, me);
  stop();

  // The page that was open says how it stands, and offers no address that would not answer.
  await expect(page.getByTestId("archive-preparing")).toBeVisible();
  await expect(page.getByTestId("archive-link")).toBeHidden();
  const room = await page.getByTestId("archive-link").boundingBox();
  await page.screenshot({ path: testInfo.outputPath("archive-preparing.png") });
  // The video's own address, for a guest: being prepared, not "not found".
  let videoId = "";
  await expect(async () => {
    const { videos } = await rpc<{ videos?: { shortId: string }[] }>(
      request,
      "tokuly.video.v1.VideoService/ListStudioVideos",
      {},
      me,
    );
    videoId = videos?.[0]?.shortId ?? "";
    baseExpect(videoId).not.toBe("");
  }).toPass({ timeout: 60_000 });
  const guest = await (
    await browser.newContext({ baseURL: testInfo.project.use.baseURL, locale: "ja-JP" })
  ).newPage();
  await guest.goto(`/watch/${videoId}`);
  await expect(
    guest.getByText("動画を準備しているところだよ").or(guest.getByTestId("video-player")).first(),
  ).toBeVisible();
  await guest.screenshot({ path: testInfo.outputPath("watch-preparing.png") });

  await expect(page.getByTestId("archive-player")).toBeVisible({ timeout: 120_000 });
  await expect(page.getByTestId("archive-link")).toBeVisible();
  baseExpect(await page.getByTestId("archive-link").boundingBox()).toEqual(room);
  baseExpect(await under()).toEqual(onAir);
  await page.screenshot({ path: testInfo.outputPath("archive-ready.png") });
  await expect(guest.getByRole("heading", { name: stream.title })).toBeVisible();
  await guest.screenshot({ path: testInfo.outputPath("watch-ready.png") });
  await guest.context().close();
});

test("a page without a realtime connection reads the stream again as it comes to the front, and as the connection is made", async ({
  page,
  context,
  request,
  me,
}) => {
  await createChannel(request, me);
  // A planned stream changes when it is called off here, and at no other moment.
  const stream = await createStream(request, me);
  const other = await context.newPage();
  const endpoints = "**/*.RealtimeService/GetEndpoints";
  const otherServer = await standIn(other);
  for (const { page: each, route } of [await standIn(page), otherServer]) {
    await route(endpoints, (route) => route.abort());
    await each.goto(`/live/${stream.shortId}`);
    await expect(each.getByTestId("upcoming-stage")).toBeVisible();
  }
  await rpc(request, `${STREAMS}/EndStream`, { streamId: stream.id }, me);
  // Nothing told them.
  await page.waitForTimeout(1500);
  for (const each of [page, other]) await expect(each.getByTestId("upcoming-stage")).toBeVisible();

  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true })),
  );
  await expect(page.getByTestId("archive-none")).toBeVisible();
  await otherServer.unroute(endpoints);
  await other.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(other.getByTestId("archive-none")).toBeVisible();
});

// ───────────────────────────── Who may watch ─────────────────────────────

async function reasonOf(work: Promise<unknown>): Promise<string> {
  return work.then(
    () => "",
    (error: unknown) => (error instanceof RpcError ? error.reason : String(error)),
  );
}

test("a friends-only stream: a stranger cannot play it, and a friend who is unfriended leaves the player", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  await createChannel(request, me);
  const stream = await createStream(request, me, { visibility: "VISIBILITY_FRIENDS" });
  const friend = await createAccount(request, "closefan");
  const stranger = await createAccount(request, "stranger");
  await befriend(request, me, friend);
  await goLiveFromBrowser(page, request, me, stream);

  // A stranger gets what any missing stream gets: no page, no playback URLs.
  baseExpect(await reasonOf(getStream(request, stream.id, stranger))).toBe("STREAM_NOT_FOUND");
  const outsider = await browserOf(browser, testInfo, stranger);
  await outsider.goto(`/live/${stream.shortId}`);
  await expect(outsider.getByTestId("gone")).toBeVisible();
  await expect(outsider.getByTestId("live-player")).toHaveCount(0);
  await outsider.context().close();

  const viewer = await browserOf(browser, testInfo, friend);
  await viewer.goto(`/live/${stream.shortId}`);
  await expect(viewer.getByTestId("live-player")).toHaveAttribute("data-playing", "true", {
    timeout: 45_000,
  });

  // The friendship ends: the media server cuts the session and the page lands where a stranger's does.
  await rpc(request, "tokuly.social.v1.FriendService/RemoveFriend", { userId: friend.userId }, me);
  await expect(viewer.getByTestId("gone")).toBeVisible({ timeout: 40_000 });
  await expect(viewer.getByTestId("live-player")).toHaveCount(0);
  await viewer.context().close();
});

test("only the owner ever receives the stream key and ingest addresses", async ({
  page,
  request,
  me,
}) => {
  const owner = await createAccount(request, "keyowner");
  await createChannel(request, owner);
  const stream = await createStream(request, owner);
  const { ingest } = await rpc<{ ingest: { streamKey: string } }>(
    request,
    `${STREAMS}/GetIngestInfo`,
    { streamId: stream.id },
    owner,
  );
  baseExpect(ingest.streamKey.length).toBeGreaterThan(8);
  baseExpect(
    await reasonOf(rpc(request, `${STREAMS}/GetIngestInfo`, { streamId: stream.id }, me)),
  ).toBe("STREAM_NOT_FOUND");

  // Everything the browser receives on the watch page and the control room, as someone else.
  const bodies: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.url().includes("/api/")) bodies.push(response.text().catch(() => ""));
  });
  await page.goto(`/live/${stream.shortId}`);
  await expect(page.getByTestId("live-room")).toBeVisible();
  await page.goto(`/studio/live/${stream.shortId}`);
  await expect(page.getByText("この配信のコントロールルームは開けないよ")).toBeVisible();
  await expect(page.getByTestId("secret-field")).toHaveCount(0);
  await expect(page.getByTestId("ingest-panel")).toHaveCount(0);
  const html = await page.content();
  baseExpect(html).not.toContain(ingest.streamKey);
  for (const body of await Promise.all(bodies)) baseExpect(body).not.toContain(ingest.streamKey);
});

// ───────────────────────────── Chat ─────────────────────────────

test("chat lines arrive live, the streamer deletes one, and slow mode holds a second message back", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  const fan = await createAccount(request, "chatfan");

  const viewer = await browserOf(browser, testInfo, fan);
  await viewer.goto(`/live/${stream.shortId}`);
  await page.goto(`/live/${stream.shortId}`);
  await expect(composer(page)).toBeVisible();
  await expect(composer(viewer)).toBeVisible();

  await say(viewer, "こんばんは〜！");
  await expect(chatLines(page).filter({ hasText: "こんばんは〜！" })).toBeVisible();
  await say(page, "いらっしゃい！");
  await expect(chatLines(viewer).filter({ hasText: "いらっしゃい！" })).toBeVisible();
  await say(viewer, "これは消される");
  const doomed = chatLines(page).filter({ hasText: "これは消される" });
  await expect(doomed).toBeVisible();

  // The streamer moderates it away; it leaves everyone's chat.
  await doomed.getByRole("button", { name: "その他" }).click();
  await page.getByRole("menuitem", { name: "削除する" }).click();
  await expect(chatLines(viewer).filter({ hasText: "これは消される" })).toHaveCount(0);
  await expect(chatLines(page).filter({ hasText: "これは消される" })).toHaveCount(0);

  // Slow mode: one message, then the composer waits.
  await rpc(
    request,
    `${CHAT}/UpdateChatSettings`,
    {
      streamId: stream.id,
      chat: {
        enabled: true,
        slowModeSeconds: 60,
        audience: "CHAT_AUDIENCE_EVERYONE",
        linkPolicy: "LINK_POLICY_ALLOW",
        stampsEnabled: true,
      },
    },
    me,
  );
  await expect(viewer.getByText("低速 60秒")).toBeVisible();
  await say(viewer, "ひとつめ");
  await expect(chatLines(page).filter({ hasText: "ひとつめ" })).toBeVisible();
  await composer(viewer).fill("ふたつめ");
  await expect(viewer.getByTestId("slow-mode-wait")).toBeVisible();
  await expect(viewer.getByRole("button", { name: "送信" })).toBeDisabled();
  await expect(chatLines(page).filter({ hasText: "ふたつめ" })).toHaveCount(0);
  // Not only the button: the server refuses a second line within the window, with its own reason.
  const refused = await rpc(
    request,
    `${CHAT}/SendChatMessage`,
    { streamId: stream.id, text: "すりぬけ" },
    fan,
  ).then(
    () => "",
    (error: unknown) => (error instanceof RpcError ? error.reason : String(error)),
  );
  baseExpect(refused).toBe("SLOW_MODE");
  await viewer.context().close();
});

/**
 * Stands between the page and the realtime gateway and holds back the first
 * frame that asks for `topic` (the Hello naming it, or its Subscribe), with
 * everything the page sends after it, until `release()`. Until then the
 * gateway does not have the subscription: what is published on the topic in
 * the meantime never reaches the page, and only a read made after the
 * gateway's answer has it. The page is kept on WebSocket, which Playwright
 * can stand in.
 */
async function holdSubscription(page: Page, topic: string) {
  const needle = Buffer.from(topic);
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
  });
  return {
    asked: () => held.length > 0,
    release() {
      holding = false;
      for (const send of held.splice(0)) send();
    },
  };
}

test("the control room's chat fits a phone: the send button is whole", async ({
  page,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(`/studio/live/${stream.shortId}`);
  await page.getByRole("tab", { name: "チャット" }).first().click();
  const send = await page.getByRole("button", { name: "送信" }).boundingBox();
  expect(send?.width).toBe(44);
  expect((send?.x ?? 0) + (send?.width ?? 0)).toBeLessThanOrEqual(360);
  await say(page, "配信ルームからこんばんは");
  await expect(chatLines(page).filter({ hasText: "配信ルームからこんばんは" })).toBeVisible();
});

test("a chat line sent while the room is still subscribing shows once the subscription is in place", async ({
  page,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  await rpc(request, `${CHAT}/SendChatMessage`, { streamId: stream.id, text: "さきに来てた" }, me);
  const gate = await holdSubscription(page, `live:${stream.id}`);

  await page.goto(`/live/${stream.shortId}`);
  // The chat was read; the page asked for the topic, which the gateway has not heard yet.
  await expect(chatLines(page).filter({ hasText: "さきに来てた" })).toBeVisible();
  await expect.poll(gate.asked).toBe(true);
  await rpc(
    request,
    `${CHAT}/SendChatMessage`,
    { streamId: stream.id, text: "すきまに来た！" },
    me,
  );

  // The gateway answers once the subscription is in place; the room reads again then.
  gate.release();
  await expect(chatLines(page).filter({ hasText: "すきまに来た！" })).toBeVisible();
  // And from now on lines arrive live.
  await rpc(request, `${CHAT}/SendChatMessage`, { streamId: stream.id, text: "そのあと！" }, me);
  await expect(chatLines(page).filter({ hasText: "そのあと！" })).toBeVisible();
});

test("a pin moved or deleted while the stream is read again stays as pushed", async ({
  page,
  request,
  me,
  server,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  const send = async (text: string) =>
    (
      await rpc<{ message: { id: string } }>(
        request,
        `${CHAT}/SendChatMessage`,
        { streamId: stream.id, text },
        me,
      )
    ).message.id;
  const pin = (messageId: string) => rpc(request, `${CHAT}/PinChatMessage`, { messageId }, me);
  const first = await send("さいしょのピン");
  const second = await send("つぎのピン");
  await pin(first);

  await page.goto(`/live/${stream.shortId}`);
  const pinned = page.getByTestId("pinned-message");
  await expect(pinned).toContainText("さいしょのピン");
  // Lines arrive live: the room is subscribed.
  await send("つながった！");
  await expect(chatLines(page).filter({ hasText: "つながった！" })).toBeVisible();

  // New chat rules make the page read the stream again; that answer is slow.
  const rules = (slowModeSeconds: number) =>
    rpc(
      request,
      `${CHAT}/UpdateChatSettings`,
      {
        streamId: stream.id,
        chat: {
          enabled: true,
          slowModeSeconds,
          audience: "CHAT_AUDIENCE_EVERYONE",
          linkPolicy: "LINK_POLICY_ALLOW",
          stampsEnabled: true,
        },
      },
      me,
    );
  let reads = await holdAnswers(server, `${STREAMS}/GetStream`);
  await rules(30);
  await expect.poll(reads.held).toBeGreaterThan(0);
  // Pushed after that answer was made: the pin moves.
  await pin(second);
  await expect(pinned).toContainText("つぎのピン");
  await reads.release();
  await expect(pinned).toContainText("つぎのピン");

  // Again, and this time the moderator deletes the pinned line.
  reads = await holdAnswers(server, `${STREAMS}/GetStream`);
  await rules(0);
  await expect.poll(reads.held).toBeGreaterThan(0);
  await rpc(request, `${CHAT}/DeleteChatMessage`, { messageId: second }, me);
  await expect(pinned).toHaveCount(0);
  await reads.release();
  await expect(pinned).toHaveCount(0);
  await expect(chatLines(page).filter({ hasText: "つぎのピン" })).toHaveCount(0);
});

// ───────────────────────────── Polls ─────────────────────────────

test("a poll that opened and closed while the room was subscribing is listed once it is in place", async ({
  page,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  const gate = await holdSubscription(page, `live:${stream.id}`);

  await page.goto(`/studio/live/${stream.shortId}`);
  await page.getByRole("tab", { name: "アンケート" }).click();
  // The polls were read (none yet); the page asked for the topic, which the gateway has not heard yet.
  await expect(page.getByText("アンケートはまだないよ")).toBeVisible();
  await expect.poll(gate.asked).toBe(true);
  const { poll } = await rpc<{ poll: { id: string } }>(
    request,
    `${POLLS}/CreatePoll`,
    {
      streamId: stream.id,
      question: "すきまのアンケート",
      options: ["はい", "いいえ"],
      durationSeconds: 60,
    },
    me,
  );
  await rpc(request, `${POLLS}/EndPoll`, { pollId: poll.id }, me);

  // The gateway answers once the subscription is in place; the room reads the polls again then.
  gate.release();
  await expect(page.getByTestId("poll").filter({ hasText: "すきまのアンケート" })).toBeVisible();
  await expect(page.getByText("これまでのアンケート")).toBeVisible();
});

test("a poll says what is wrong before it is sent, counting characters as the server does", async ({
  page,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  await page.goto(`/live/${stream.shortId}`);
  await page.getByRole("button", { name: "アンケートをはじめる" }).click();
  const dialog = page.getByRole("dialog");
  const start = dialog.getByRole("button", { name: "スタート！" });
  const option = (number: number) => dialog.getByLabel(`選択肢${number}`, { exact: true });

  // The same option twice (the server compares them cleaned): said, and nothing to send.
  await dialog.getByLabel("質問").fill("どれにする？");
  await option(1).fill("はい");
  await option(2).fill(" はい ");
  await expect(dialog.getByText("ほかの選択肢と同じだよ")).toBeVisible();
  await expect(start).toBeDisabled();

  // 50 emoji with their modifiers are 50 characters to the server, though 200 UTF-16 units.
  await option(2).fill("👍🏽".repeat(51));
  await expect(dialog.getByText("50文字までだよ")).toBeVisible();
  await expect(start).toBeDisabled();
  await option(2).fill("👍🏽".repeat(50));
  await expect(start).toBeEnabled();
  await start.click();
  await expect(page.getByTestId("poll")).toContainText("👍🏽".repeat(50));
});

test("a poll round trip: the streamer opens it, a viewer votes, the results move for both", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  const fan = await createAccount(request, "pollfan");

  const viewer = await browserOf(browser, testInfo, fan);
  await viewer.goto(`/live/${stream.shortId}`);
  await page.goto(`/live/${stream.shortId}`);

  await page.getByRole("button", { name: "アンケートをはじめる" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("質問").fill("今日のおやつは？");
  await dialog.getByLabel("選択肢1").fill("たいやき");
  await dialog.getByLabel("選択肢2").fill("クレープ");
  await dialog.getByRole("button", { name: "スタート！" }).click();

  const card = viewer.getByTestId("poll");
  await expect(card).toContainText("今日のおやつは？");
  await card.getByRole("button", { name: "クレープ" }).click();
  await expect(card.getByTestId("poll-share").last()).toHaveText("100%（1票）");
  await expect(page.getByTestId("poll").getByTestId("poll-facts")).toContainText("1人が投票");

  const polls = await rpc<{ polls: { totalVotes?: string }[] }>(
    request,
    `${POLLS}/ListPolls`,
    { streamId: stream.id },
    me,
  );
  baseExpect(polls.polls[0]?.totalVotes).toBe("1");
  await viewer.context().close();
});

// ───────────────────────────── Gifts ─────────────────────────────

test("a gift lowers the sender's coins and shows highlighted in the chat", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const streamer = await createAccount(request, "giftee");
  await createChannel(request, streamer);
  const stream = await createStream(request, streamer);
  await grantCoins(request, me);

  const studio = await browserOf(browser, testInfo, streamer);
  await goLiveFromBrowser(studio, request, streamer, stream);

  await page.goto(`/live/${stream.shortId}`);
  await page.getByRole("button", { name: "ギフトを贈る" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByTestId("gift-balance")).toHaveAttribute("data-coins", "100");
  await dialog.getByLabel("コインの数").fill("50");
  // Counted as the server counts, an emoji as one letter: what it would refuse cannot be sent on.
  const next = dialog.getByRole("button", { name: "確認へすすむ" });
  await dialog.getByLabel("メッセージ").fill("👨‍👩‍👧‍👦".repeat(51));
  await expect(dialog.getByText("この金額では、メッセージが長すぎるよ")).toBeVisible();
  await expect(next).toBeDisabled();
  await dialog.getByLabel("メッセージ").fill("👨‍👩‍👧‍👦".repeat(50));
  await expect(dialog.getByText("50 / 50文字")).toBeVisible();
  await expect(next).toBeEnabled();
  await dialog.getByLabel("メッセージ").fill("いつも応援してるよ！");
  await expect(dialog.getByTestId("gift-message")).toContainText("いつも応援してるよ！");
  await dialog.getByRole("button", { name: "確認へすすむ" }).click();
  await dialog.getByRole("button", { name: "50コインを贈る" }).click();
  await expect(dialog).toBeHidden();

  const line = page.getByTestId("chat-list").getByTestId("gift-message");
  await expect(line).toContainText("いつも応援してるよ！");
  await expect(line).toHaveAttribute("data-tier", "2");
  // On phones the control room shows its chat behind a tab.
  await studio
    .getByRole("tab", { name: "チャット", exact: true })
    .locator("visible=true")
    .first()
    .click();
  await expect(studio.getByTestId("chat-list").getByTestId("gift-message")).toContainText(
    "いつも応援してるよ！",
  );
  expect(await coinsOf(request, me)).toBe("50");
  await studio.context().close();
});

test("the encoder details come even when the first try to read them fails", async ({
  page,
  server,
  request,
  me,
}) => {
  await createChannel(request, me);
  const stream = await createStream(request, me);
  // The first read of the stream key does not reach the server (the network, a restart).
  let tries = 0;
  await server.route(`**/api/${STREAMS}/GetIngestInfo`, (route) =>
    tries++ === 0 ? route.abort("connectionreset") : route.fallback(),
  );
  await page.goto(`/studio/live/${stream.shortId}`);
  await page.getByRole("radio", { name: "配信ソフト" }).click();
  await page.getByRole("button", { name: "サーバーとキーを表示" }).click();
  await expect(page.getByTestId("ingest-panel")).toBeVisible({ timeout: 20_000 });
  baseExpect(tries).toBeGreaterThan(1);
});

// ───────────────────────────── Overlays ─────────────────────────────

test("a widget with unsaved changes asks before another one opens in its place", async ({
  page,
  request,
  me,
}) => {
  const channelId = await createChannel(request, me);
  for (const name of ["ひとつめ", "ふたつめ"])
    await rpc(
      request,
      `${OVERLAYS}/CreateOverlay`,
      { channelId, kind: "OVERLAY_KIND_CHAT_BOX", name },
      me,
    );
  await page.goto("/studio/live/overlays");
  const configure = page.getByRole("button", { name: "設定する" });
  await expect(configure).toHaveCount(2);
  await configure.first().click();
  const name = page.getByTestId("overlay-editor").getByLabel("なまえ");
  await name.fill("かえた");
  const question = page.getByRole("dialog", { name: "保存していない変更があるよ" });

  await configure.click();
  await question.getByRole("button", { name: "つづける" }).click();
  await expect(name).toHaveValue("かえた");

  await configure.click();
  await question.getByRole("button", { name: "やめる" }).click();
  await expect(name).toHaveValue(/ひとつめ|ふたつめ/);
  // Nothing is unsaved any more: it closes without a question.
  await page.getByRole("button", { name: "とじる" }).click();
  await expect(name).toBeHidden();
});

test("a widget deleted while it was being read again stays gone", async ({
  page,
  server,
  request,
  me,
}) => {
  const channelId = await createChannel(request, me);
  const { overlay } = await rpc<{ overlay: { id: string; token: string } }>(
    request,
    `${OVERLAYS}/CreateOverlay`,
    { channelId, kind: "OVERLAY_KIND_ALERT_BOX", name: "消えるアラート" },
    me,
  );
  let reads = 0;
  page.on("requestfinished", (finished) => {
    if (finished.url().endsWith(`${OVERLAYS}/GetOverlay`)) reads++;
  });
  await page.goto(`/overlay/${overlay.token}`);
  await expect(page.getByTestId("overlay-root")).toBeAttached();
  // Read once to open, and once more when its topic took effect.
  await expect.poll(() => reads).toBe(2);

  // Its settings change: it is read again. That read is answered now, while the widget still
  // exists, and lands only after the widget was deleted.
  let answered = () => {};
  const read = new Promise<void>((resolve) => (answered = resolve));
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await server.route(`**/api/${OVERLAYS}/GetOverlay`, async (route) => {
    const response = await route.fetch();
    answered();
    await released;
    await route.fulfill({ response }).catch(() => {});
  });
  await rpc(request, `${OVERLAYS}/UpdateOverlay`, { overlayId: overlay.id, name: "改名" }, me);
  await read;
  await rpc(request, `${OVERLAYS}/DeleteOverlay`, { overlayId: overlay.id }, me);
  await expect(page.getByTestId("overlay-gone")).toBeVisible({ timeout: 30_000 });

  // From now on the page notes whether the widget is ever drawn again, however briefly.
  await page.evaluate(() => {
    const seen = window as { widgetBack?: boolean };
    new MutationObserver(() => {
      if (document.querySelector('[data-testid="overlay-root"]')) seen.widgetBack = true;
    }).observe(document.body, { childList: true, subtree: true });
  });
  const landed = page.waitForEvent("requestfinished", (finished) =>
    finished.url().endsWith(`${OVERLAYS}/GetOverlay`),
  );
  release();
  await landed;
  await page.waitForTimeout(1000);
  baseExpect(await page.evaluate(() => (window as { widgetBack?: boolean }).widgetBack)).toBe(
    undefined,
  );
  await expect(page.getByTestId("overlay-gone")).toBeVisible();
});

test("the chat overlay shows a message on a bare page that keeps its address to itself", async ({
  page,
  request,
  me,
  browser,
}, testInfo) => {
  const channelId = await createChannel(request, me);
  const stream = await createStream(request, me);
  // A chat box follows the channel's broadcast that is on air.
  const studio = await browserOf(browser, testInfo, me);
  await goLiveFromBrowser(studio, request, me, stream);
  const { overlay } = await rpc<{ overlay: { token: string } }>(
    request,
    `${OVERLAYS}/CreateOverlay`,
    { channelId, kind: "OVERLAY_KIND_CHAT_BOX", name: "テスト用チャット" },
    me,
  );
  await rpc(
    request,
    `${CHAT}/SendChatMessage`,
    { streamId: stream.id, text: "オーバーレイに出るかな" },
    me,
  );

  const response = await page.goto(`/overlay/${overlay.token}`);
  baseExpect(response?.headers()["referrer-policy"]).toBe("no-referrer");
  // OBS and streaming tools may frame the widget; every other page refuses that.
  baseExpect(response?.headers()["x-frame-options"]).toBeUndefined();
  baseExpect(response?.headers()["content-security-policy"]).toContain("frame-ancestors *");
  const box = page.getByTestId("overlay-chat");
  await expect(box).toContainText("オーバーレイに出るかな");

  // New lines arrive live.
  await rpc(
    request,
    `${CHAT}/SendChatMessage`,
    { streamId: stream.id, text: "ライブで追加！" },
    me,
  );
  await expect(box).toContainText("ライブで追加！");

  // Nothing of the app around it.
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await expect(page.getByText("マップ")).toHaveCount(0);
  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  baseExpect(background).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
  await studio.context().close();
});

// ───────────────────────────── Guests ─────────────────────────────

test("a guest watches a stream on air and reads its chat; writing and a gift ask to sign up", async ({
  page,
  request,
  browser,
}, testInfo) => {
  const streamer = await createAccount(request, "streamer");
  await createChannel(request, streamer);
  const stream = await createStream(request, streamer);
  const studio = await browserOf(browser, testInfo, streamer);
  await goLiveFromBrowser(studio, request, streamer, stream);
  const line = `ゲストにも見える ${suffix()}`;
  await rpc(request, `${CHAT}/SendChatMessage`, { streamId: stream.id, text: line }, streamer);

  const refused = refusedForGuest(page);
  await page.goto(`/live/${stream.shortId}`);
  await expect(page.getByTestId("guest-shell")).toBeVisible();
  await expect(page.getByTestId("live-room")).toHaveAttribute("data-status", "2");
  await expect(page.getByTestId("live-player")).toHaveAttribute("data-playing", "true", {
    timeout: 45_000,
  });
  await expect(chatLines(page).filter({ hasText: line })).toBeVisible();
  expect(refused, "reads a guest may not make (the balance, the viewer's channels)").toEqual([]);

  // Writing and a gift ask first; nothing is sent.
  const prompt = page.getByRole("dialog", { name: "アカウントをつくってつづけよう！" });
  await composer(page).click();
  await expect(prompt).toBeVisible();
  await page.goBack();
  await expect(prompt).toBeHidden();
  await page.getByRole("button", { name: "ギフトを贈る" }).click();
  await expect(prompt).toBeVisible();
  expect(refused, "nothing was sent").toEqual([]);

  await endStream(studio);
  await expect(page.getByTestId("live-room")).toHaveAttribute("data-status", "3");
  await studio.context().close();
});

test("the chat moderation keeps the banned words another device added, and lets people in and out", async ({
  page,
  request,
  me,
}) => {
  const channelId = await createChannel(request, me);
  const helper = await createAccount(request, "helper");
  await rpc(request, `${CHANNELS}/Subscribe`, { channelId }, helper);
  const troll = await createAccount(request, "troll");
  await rpc(
    request,
    `${CHAT}/RestrictChatUser`,
    { channelId, userId: troll.userId, reason: "荒らし" },
    me,
  );
  const words = async () =>
    (await rpc<{ words?: string[] }>(request, `${CHAT}/GetBannedWords`, { channelId }, me)).words ??
    [];
  await rpc(request, `${CHAT}/AddBannedWord`, { channelId, word: "ばか" }, me);
  await page.goto("/studio/live/moderation");
  await expect(page.getByTestId("banned-words")).toContainText("ばか");

  // Meanwhile another device adds one; this page still shows the old list.
  await rpc(request, `${CHAT}/AddBannedWord`, { channelId, word: "spam" }, me);
  await page.getByRole("textbox", { name: "ワード", exact: true }).fill("bet");
  await page.getByRole("button", { name: "追加", exact: true }).click();
  await expect(page.getByTestId("banned-words")).toContainText("bet");
  expect(await words()).toEqual(["ばか", "spam", "bet"]);
  await page.getByRole("button", { name: "「ばか」を削除" }).click();
  await expect(page.getByTestId("banned-words")).not.toContainText("ばか");
  expect(await words()).toEqual(["spam", "bet"]);

  await page.getByLabel("ハンドル").fill(`@${helper.handle}`);
  await page.getByRole("button", { name: "任命する" }).click();
  await expect(page.getByTestId("moderators")).toContainText(helper.handle);
  await expect(page.getByTestId("restrictions")).toContainText("荒らし");
  await page.getByRole("button", { name: "解除する" }).click();
  await expect(page.getByText("制限中の人はいないよ。平和だね！")).toBeVisible();
});

test("a moderator finds the channel they moderate and lifts a restriction, nothing more", async ({
  page,
  request,
  me,
}) => {
  const streamer = await createAccount(request, "streamer");
  const channelId = await createChannel(request, streamer);
  await rpc(request, `${CHANNELS}/Subscribe`, { channelId }, me);
  await rpc(request, `${CHAT}/AddModerator`, { channelId, userId: me.userId }, streamer);
  await rpc(request, `${CHAT}/AddBannedWord`, { channelId, word: "ばか" }, streamer);
  const troll = await createAccount(request, "troll");
  await rpc(request, `${CHAT}/RestrictChatUser`, { channelId, userId: troll.userId }, me);
  await page.goto(`/studio/live/moderation?channel=${channelId}`);
  await expect(page.getByTestId("as-moderator")).toBeVisible();
  await expect(page.getByTestId("banned-words")).toContainText("ばか");
  await expect(page.getByLabel("ハンドル")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "「ばか」を削除" })).toHaveCount(0);
  await page.getByRole("button", { name: "解除する" }).click();
  await expect(page.getByText("制限中の人はいないよ。平和だね！")).toBeVisible();
});

test("the widget preview draws what the app hands it and follows it", async ({ page }) => {
  const hand = (settings: object, customCss = "") =>
    page.evaluate(
      (draft) => {
        Object.assign(window, { tokulyOverlayDraft: draft });
        window.dispatchEvent(new Event("tokulyOverlayDraft"));
      },
      JSON.stringify({ presetCss: "", customCss, settings: JSON.stringify(settings) }),
    );
  await page.goto("/overlay/preview");
  await hand({ goal: { kind: "GOAL_KIND_COINS", title: "新しいマイク", target: "4000" } });
  const sample = page.getByTestId("overlay-sample");
  await expect(sample).toContainText("新しいマイク");
  await expect(sample).toContainText("2,000");
  await hand({ poll: {} }, "[data-testid=overlay-sample] { color: rgb(1, 2, 3) }");
  await expect(sample).not.toContainText("新しいマイク");
  await expect(sample).toHaveCSS("color", "rgb(1, 2, 3)");
});
