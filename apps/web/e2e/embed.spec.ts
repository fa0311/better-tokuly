import fs from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import type { APIRequestContext, Browser, FrameLocator, Page, TestInfo } from "@playwright/test";
import {
  createChannel,
  createStream,
  endStream,
  getStream,
  goLiveFromBrowser,
  PUBLISHING,
} from "./streams";
import {
  type Account,
  expect as check,
  createAccount,
  needs,
  needsOwnOrigin,
  rpc,
  test,
  withDevices,
} from "./support";
import { makeShort, makeTestVideo, makeVideo, makeVideoChannel } from "./videos";

// The players on other sites (`/embed/…`, `src/embed`): each is framed by a page of another origin, as a
// blog would, in a browser that never signed in here.

const expect = check.configure({ timeout: 20_000 });
test.describe.configure({ timeout: 240_000 });
test.use(withDevices({ args: PUBLISHING }));

const tag = () => `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;

/** Somebody else's site: a page with `html` in its text, on another origin than the web's. */
async function onAnotherSite<T>(html: string, use: (url: string) => Promise<T>): Promise<T> {
  const server = createServer((_request, response) => {
    response.setHeader("content-type", "text/html; charset=utf-8");
    response.end(
      `<!doctype html><title>blog</title><body><p>before</p>${html}<p id="after">after</p>`,
    );
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    return await use(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

/** A browser of somebody without an account here. */
async function visitor(browser: Browser, testInfo: TestInfo): Promise<Page> {
  const { baseURL, viewport, hasTouch } = testInfo.project.use;
  const context = await browser.newContext({
    baseURL,
    viewport,
    hasTouch,
    locale: "ja-JP",
    timezoneId: "Asia/Tokyo",
  });
  return context.newPage();
}

interface OembedAnswer {
  type: string;
  html: string;
  width: number;
  height: number;
  [name: string]: unknown;
}

async function oembed(request: APIRequestContext, path: string): Promise<OembedAnswer> {
  const page = await request.get(path, { headers: { cookie: "" } });
  const link = /<link[^>]*application\/json\+oembed[^>]*>/.exec(await page.text())?.[0] ?? "";
  const href = /href="([^"]+)"/.exec(link)?.[1]?.replaceAll("&amp;", "&") ?? "";
  check(href, "the page says where its oEmbed answer is").toContain("/oembed?url=");
  const response = await request.get(href);
  check(response.status()).toBe(200);
  check(response.headers()["content-type"]).toContain("application/json");
  check(response.headers()["access-control-allow-origin"]).toBe("*");
  return response.json();
}

const stage = (frame: FrameLocator) => frame.locator("#stage");
const playButton = (frame: FrameLocator) => frame.locator("#play");

/**
 * Presses play. Chrome gives a press on a frame it has not drawn yet to the page around it, where it is
 * lost: then once more.
 */
async function pressPlay(frame: FrameLocator): Promise<void> {
  const button = playButton(frame);
  await expect(button).toBeVisible();
  await expect(async () => {
    if (await button.isVisible()) await button.click({ timeout: 2000 });
    await expect(button).toBeHidden({ timeout: 3000 });
  }).toPass();
}

/** The picture on the stage moves: a low-latency stream has a `<video>` for each way it may come. */
async function plays(frame: FrameLocator, seconds = 0.5): Promise<void> {
  await expect(async () => {
    const at = await frame
      .locator('video:not([aria-hidden="true"])')
      .evaluate((video: HTMLVideoElement) => video.currentTime);
    check(at).toBeGreaterThan(seconds);
  }).toPass({ timeout: 45_000 });
}

const shot = async (page: Page, name: string) => {
  if (process.env.WALK_OUT)
    await page.screenshot({
      path: `${process.env.WALK_OUT}/${test.info().project.name}-${name}.png`,
    });
};

async function withFile<T>(
  size: { width: number; height: number; seconds: number },
  use: (file: string) => Promise<T>,
): Promise<T> {
  const file = makeTestVideo(`embed-${tag()}`, size);
  try {
    return await use(file);
  } finally {
    fs.rmSync(file, { force: true });
  }
}

const makeOwner = async (request: APIRequestContext): Promise<Account> => {
  const owner = await createAccount(request, "devtest-embed");
  await makeVideoChannel(request, owner, "放送部チャンネル");
  return owner;
};

test("a public video plays in a frame on another site, and nothing there moves or knows the viewer", async ({
  browser,
  request,
}, testInfo) => {
  await needsOwnOrigin(request);
  const owner = await makeOwner(request);
  const title = `埋め込み動画 ${tag()}`;
  const video = await withFile({ width: 640, height: 360, seconds: 12 }, (file) =>
    makeVideo(request, owner, file, title),
  );
  const answer = await oembed(request, `/watch/${video.shortId}`);
  check(answer).toMatchObject({
    version: "1.0",
    type: "video",
    title: `${title} · Tokuly`,
    author_name: "放送部チャンネル",
    provider_name: "Tokuly",
    width: 640,
    height: 360,
    thumbnail_width: 1200,
    thumbnail_height: 630,
  });
  check(answer.html).toContain(`/embed/watch/${video.shortId}"`);

  const page = await visitor(browser, testInfo);
  const asked: { url: string; cookie?: string; authorization?: string; body?: string | null }[] =
    [];
  page.on("request", async (sent) => {
    if (!sent.url().includes("127.0.0.1:"))
      asked.push({
        url: sent.url(),
        cookie: sent.headers().cookie,
        authorization: sent.headers().authorization,
        body: sent.postData(),
      });
  });
  await onAnotherSite(answer.html, async (url) => {
    await page.goto(url);
    const frame = page.frameLocator("iframe");
    await expect(frame.getByTestId("embed-title")).toHaveText(title);
    await expect(frame.getByText("放送部チャンネル")).toBeVisible();
    await expect(frame.getByRole("link", { name: "Tokulyで見る" })).toHaveAttribute(
      "href",
      `/watch/${video.shortId}`,
    );
    // Only the page, its script, its styles and the picture: no player, and nothing of the app.
    const scripts = () => asked.map((one) => one.url).filter((one) => one.endsWith(".js"));
    check(scripts().every((one) => one.includes("/assets/embed/entry-"))).toBe(true);
    await shot(page, "video-before");

    const places = async () => ({
      frame: await page.locator("iframe").boundingBox(),
      after: await page.locator("#after").boundingBox(),
      title: await frame.getByTestId("embed-title").boundingBox(),
    });
    const before = await places();
    check((before.frame?.width ?? 0) / (before.frame?.height ?? 1)).toBeCloseTo(16 / 9, 1);
    await pressPlay(frame);
    await plays(frame);
    check(await places()).toEqual(before);
    await shot(page, "video-playing");
    // The shared menu has its look here too: the embed collects its styles by itself.
    await frame.getByRole("button", { name: "設定" }).click();
    const menu = frame.getByRole(testInfo.project.name === "phone" ? "dialog" : "menu");
    await expect(menu).toBeVisible();
    await expect(menu).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(menu).toHaveCSS("opacity", "1");
    await shot(page, "video-settings");
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();

    // The view is reported as from another site.
    const start = asked.find((one) => one.url.endsWith("PlaybackService/StartPlayback"));
    check(JSON.parse(start?.body ?? "{}")).toMatchObject({
      videoId: video.shortId,
      source: "TRAFFIC_SOURCE_EXTERNAL",
    });
    // The rest of the video: a view, for a visitor as on the watch page.
    await expect(frame.getByTestId("video-player")).toHaveAttribute("data-state", "ended", {
      timeout: 60_000,
    });
    await expect(async () => {
      const read = await rpc<{ video: { summary: { viewCount?: string } } }>(
        request,
        "tokuly.video.v1.VideoService/GetVideo",
        { videoId: video.id },
        owner,
      );
      check(Number(read.video.summary.viewCount ?? 0)).toBe(1);
    }).toPass({ timeout: 30_000 });
  });
  // A frame as small as a sidebar's: the title over the picture leaves the play button free.
  const small = answer.html.replace(/width="\d+" height="\d+"/, 'width="200" height="113"');
  check(small).not.toBe(answer.html);
  // Its script comes late, as on a slow line: the press before it is not lost.
  await page.route("**/assets/embed/entry-*.js", async (route) => {
    await expect(playButton(page.frameLocator("iframe"))).toHaveAttribute("aria-busy", "true");
    await route.continue();
  });
  await onAnotherSite(small, async (url) => {
    await page.goto(url, { waitUntil: "commit" });
    const frame = page.frameLocator("iframe");
    await pressPlay(frame);
    await plays(frame);
  });
  check(asked.filter((one) => one.cookie || one.authorization)).toEqual([]);
  check(await page.context().cookies()).toEqual([]);
  check(asked.filter((one) => /\/assets\/(?!embed\/)/.test(one.url))).toEqual([]);
  await page.context().close();
});

test("a public short plays in a frame of its shape, and its view is reported", async ({
  browser,
  request,
}, testInfo) => {
  await needsOwnOrigin(request);
  const owner = await makeOwner(request);
  const caption = `埋め込みショート ${tag()}`;
  const short = await withFile({ width: 360, height: 640, seconds: 4 }, (file) =>
    makeShort(request, owner, file, caption),
  );
  const answer = await oembed(request, `/shorts/${short.shortId}`);
  check(answer).toMatchObject({ type: "video", width: 315, height: 560 });
  const page = await visitor(browser, testInfo);
  await onAnotherSite(answer.html, async (url) => {
    await page.goto(url);
    const frame = page.frameLocator("iframe");
    await expect(frame.getByTestId("embed-title")).toHaveText(caption);
    await shot(page, "short-before");
    await pressPlay(frame);
    await plays(frame, 1.5);
    await shot(page, "short-playing");
    // The stay is reported when it ends: here, as the page around it is left. One second is a view.
    await page.goto("about:blank");
    await expect(async () => {
      const read = await rpc<{ short: { viewCount?: string } }>(
        request,
        "tokuly.shorts.v1.ShortService/GetShort",
        { shortId: short.id },
        owner,
      );
      check(Number(read.short.viewCount ?? 0)).toBe(1);
    }).toPass({ timeout: 30_000 });
  });
  await page.context().close();
});

test("what is not for everybody shows the same plain card, and says nothing of itself", async ({
  browser,
  request,
}, testInfo) => {
  const owner = await makeOwner(request);
  const title = `ひみつの動画 ${tag()}`;
  const make = (fields: Record<string, unknown>) =>
    withFile({ width: 320, height: 180, seconds: 2 }, (file) =>
      makeVideo(request, owner, file, title, { fields }),
    );
  const friends = await make({ visibility: "VISIBILITY_FRIENDS" });
  const adults = await make({ adultsOnly: true });
  const stream = await (async () => {
    await createChannel(request, owner);
    return createStream(request, owner, { title, visibility: "VISIBILITY_FRIENDS" });
  })();
  const page = await visitor(browser, testInfo);
  const missing = await request.get("/embed/watch/AAAAAAAAAAA");
  check(missing.status()).toBe(404);
  for (const path of [
    `/watch/${friends.shortId}`,
    `/watch/${adults.shortId}`,
    `/live/${stream.shortId}`,
  ]) {
    const response = await request.get(`/embed${path}`);
    check(response.status(), path).toBe(404);
    const html = await response.text();
    check(html, path).not.toContain("ひみつ");
    check(html, path).not.toContain("放送部");
    check(html, path).not.toMatch(/\/media\//);
    check((await request.get(`/oembed?path=${path}`)).status(), path).toBe(404);
    const itsPage = await (await request.get(path, { headers: { cookie: "" } })).text();
    check(itsPage, path).not.toContain("/embed/");
    check(itsPage, path).not.toContain("twitter:player");
    const src = new URL(`/embed${path}`, testInfo.project.use.baseURL).href;
    await onAnotherSite(`<iframe src="${src}" width="320" height="180"></iframe>`, async (url) => {
      await page.goto(url);
      const frame = page.frameLocator("iframe");
      await expect(frame.getByRole("heading", { name: "ここでは見られないよ" })).toBeVisible();
      await expect(frame.getByRole("link", { name: "Tokulyでひらく" })).toHaveAttribute(
        "href",
        path,
      );
      await expect(frame.getByRole("button")).toHaveCount(0);
    });
  }
  await shot(page, "closed");
  // As small as a sidebar's, in the longer language: the way on is whole.
  const english = await browser.newContext({ locale: "en-US" });
  const small = await english.newPage();
  const closed = new URL("/embed/watch/AAAAAAAAAAA", testInfo.project.use.baseURL).href;
  await onAnotherSite(`<iframe src="${closed}" width="200" height="113"></iframe>`, async (url) => {
    await small.goto(url);
    const link = small.frameLocator("iframe").getByRole("link", { name: "Open Tokuly" });
    await expect(link).toBeVisible();
    check(
      await link.evaluate((it) => it.getBoundingClientRect().bottom <= window.innerHeight),
    ).toBe(true);
    await shot(small, "closed-small");
  });
  await english.close();
  await page.context().close();
});

test("only the embeds let other sites frame them", async ({ request }) => {
  const directive = (policy: string, name: string) =>
    policy
      .split(/;\s*/)
      .find((part) => part.startsWith(`${name} `))
      ?.split(" ")
      .slice(1);
  for (const path of ["/embed/watch/x", "/embed/shorts/x", "/embed/live/x"]) {
    const headers = (await request.get(path)).headers();
    const policy = headers["content-security-policy"] ?? "";
    check(directive(policy, "frame-ancestors"), path).toEqual(["*"]);
    check(directive(policy, "frame-src"), path).toEqual(["'none'"]);
    check(directive(policy, "script-src")?.some((source) => source.startsWith("'nonce-"))).toBe(
      true,
    );
    check(headers["x-frame-options"], path).toBeUndefined();
    check(headers["set-cookie"], path).toBeUndefined();
    check(headers["permissions-policy"], path).toContain("autoplay=(self)");
    check(headers["permissions-policy"], path).toContain("camera=()");
    check(headers["cache-control"], path).toContain("private");
  }
  for (const path of [
    "/watch/x",
    "/login",
    "/embed",
    "/embed/x",
    "/embed/watch",
    "/embed/watch/x/y",
    "/embed/clip/x",
    "/embedded",
  ]) {
    const headers = (await request.get(path)).headers();
    const policy = headers["content-security-policy"] ?? "";
    check(directive(policy, "frame-ancestors"), path).toEqual(["'none'"]);
    check(headers["x-frame-options"], path).toBe("DENY");
  }
  check((await request.get("/oembed?path=/watch/x&format=xml")).status()).toBe(501);
});

test("the share sheet copies the code of a public video, and says so when there is none", async ({
  context,
  page,
  request,
  me,
}) => {
  await needsOwnOrigin(request);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await makeVideoChannel(request, me, "わたしのチャンネル");
  const make = (fields: Record<string, unknown>) =>
    withFile({ width: 320, height: 180, seconds: 2 }, (file) =>
      makeVideo(request, me, file, `シェア ${tag()}`, { fields }),
    );
  const open = await make({});
  const friends = await make({ visibility: "VISIBILITY_FRIENDS" });
  const copy = async (shortId: string) => {
    await page.goto(`/watch/${shortId}`);
    await page.getByRole("button", { name: "シェアする" }).first().click();
    await page.getByRole("menuitem", { name: "埋め込みコードをコピー" }).click();
  };
  await copy(open.shortId);
  await expect(page.getByText("埋め込みコードをコピーしたよ！")).toBeVisible();
  const code = await page.evaluate(() => navigator.clipboard.readText());
  check(code).toMatch(/^<iframe src="https?:\/\/[^"]+\/embed\/watch\/[\w-]{11}" /);
  check(code).toContain(open.shortId);
  await shot(page, "share-copied");
  await copy(friends.shortId);
  await expect(page.getByText("埋め込めるのは、みんなに公開しているものだけだよ")).toBeVisible();
  check(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);

  // Signed in, on the embed itself: still nobody. Listening starts there, past the last requests of the page left.
  await page.goto(`/embed/watch/${open.shortId}`);
  const asked: Record<string, string>[] = [];
  page.on("request", async (sent) => {
    if (!sent.url().includes("/api/")) return;
    // One still on its way when the test is over has no headers to give any more.
    const headers = await sent.allHeaders().catch(() => undefined);
    if (headers) asked.push(headers);
  });
  await page.locator("#play").click();
  await expect(page.getByTestId("video-player")).toBeVisible();
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  check(asked.filter((headers) => headers.cookie || headers.authorization)).toEqual([]);
});

test("a stream in a frame says when it starts, plays while it is on air, and says when it has ended", async ({
  browser,
  page,
  request,
  me,
}, testInfo) => {
  test.skip(testInfo.project.name === "phone", "one stream is enough");
  needs(page, "encoder");
  await needsOwnOrigin(request);
  await createChannel(request, me);
  const title = `埋め込み配信 ${tag()}`;
  const stream = await createStream(request, me, {
    title,
    scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
    autoArchive: false,
  });
  const answer = await oembed(request, `/live/${stream.shortId}`);
  check(answer).toMatchObject({ type: "video", width: 640, height: 360 });
  const viewer = await visitor(browser, testInfo);
  await onAnotherSite(answer.html, async (url) => {
    await viewer.goto(url);
    const frame = viewer.frameLocator("iframe");
    await expect(stage(frame)).toHaveAttribute("data-state", "upcoming");
    await expect(frame.locator("#starts-at")).toHaveText(/月.*日/);
    await shot(viewer, "live-upcoming");

    await goLiveFromBrowser(page, request, me, stream);
    await viewer.reload();
    await expect(stage(frame)).toHaveAttribute("data-state", "live");
    await expect(frame.getByText("LIVE")).toBeVisible();
    await shot(viewer, "live-before");
    // Nothing else lies over the middle of the play button, however small the frame.
    const resize = (width: number, height: number) =>
      viewer.locator("iframe").evaluate(
        (element: HTMLIFrameElement, size) => {
          element.width = String(size.width);
          element.height = String(size.height);
        },
        { width, height },
      );
    await resize(160, 90);
    await shot(viewer, "live-before-160");
    await frame.locator("#play").click({ trial: true });
    await resize(640, 360);
    await pressPlay(frame);
    await plays(frame);
    await shot(viewer, "live-playing");

    // Without the low delay the stream has qualities to choose from; they come a moment after the encoder.
    const player = frame.getByTestId("live-player");
    // A browser that refuses sound before a tap on the player itself, as Firefox and Safari do here.
    await viewer.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
        return this.muted
          ? play.call(this)
          : Promise.reject(new DOMException("", "NotAllowedError"));
      };
    });
    const sound = player.getByRole("button", { name: "タップして音を出す" });
    const settings = player.getByRole("button", { name: "設定" });
    await expect(async () => {
      await viewer.reload();
      await pressPlay(frame);
      await player.hover({ timeout: 5000 });
      await player
        .getByRole("button", { name: /低遅延モード/, pressed: true })
        .click({ timeout: 5000 });
      await expect(settings).toBeVisible();
    }).toPass({ timeout: 90_000 });
    // Every control that shows stays in the picture, also in a small frame.
    for (const [width, height] of [
      [160, 90],
      [200, 113],
      [280, 158],
      [320, 180],
    ] as const) {
      await resize(width, height);
      await player.hover();
      await expect(player.getByRole("button", { name: "全画面" })).toBeInViewport({ ratio: 1 });
      for (const button of await player.getByRole("button").filter({ visible: true }).all())
        await expect(button).toBeInViewport({ ratio: 1 });
      // The way to the sound is there in every size, and lies over nothing else that is shown.
      await expect(sound).toHaveCount(1);
      const place = await sound.boundingBox();
      const others = await player
        .locator("a:visible, button:visible, input:visible, [data-testid=live-latency]:visible")
        .all();
      for (const other of others) {
        const box = await other.boundingBox();
        if (!place || !box || JSON.stringify(box) === JSON.stringify(place)) continue;
        const apart =
          box.x + box.width <= place.x + 0.5 ||
          place.x + place.width <= box.x + 0.5 ||
          box.y + box.height <= place.y + 0.5 ||
          place.y + place.height <= box.y + 0.5;
        expect(apart, `${await other.innerText()} at ${width}`).toBe(true);
      }
      await shot(viewer, `live-${width}`);
    }
    await sound.click();
    await expect(sound).toHaveCount(0);
    // The delay can be read, not only its first letter.
    const cut = await player
      .getByTestId("live-latency")
      .evaluate((text) => text.scrollWidth - text.clientWidth);
    check(cut).toBeLessThanOrEqual(0);
    await settings.click();
    await frame.getByRole("menuitem", { name: "画質" }).click();
    await shot(viewer, "live-small-quality");
    await expect(frame.getByRole("menuitemradio", { name: "自動" })).toBeChecked();
    await frame.getByRole("menuitemradio", { name: "240p" }).click();
    await expect(async () => {
      const { summary } = await getStream(request, stream.id, me);
      check(Number((summary as { viewerCount?: string }).viewerCount ?? 0)).toBeGreaterThan(0);
    }).toPass({ timeout: 45_000 });

    // The player hears of the end by itself.
    await endStream(page);
    await expect(stage(frame)).toHaveAttribute("data-state", "ended", { timeout: 60_000 });
    await expect(frame.getByText("この配信は終わったよ")).toBeVisible();
    await shot(viewer, "live-ended");
  });
  await viewer.context().close();
});
