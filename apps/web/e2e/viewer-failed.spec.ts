import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { promptReached } from "./moment-prompt";
import { postMoment, postVlog } from "./moments";
import { discPicture, uploadPicture } from "./pictures";
import type { Server } from "./server";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  expect,
  laidOut,
  rpc,
  test,
} from "./support";
import { makeTestVideo, uploadVideoFile } from "./videos";
import { isPicture, noteWith, photoIn, plays, talkWith, viewerOf } from "./viewers";

/**
 * A photo or a film that does not reach the viewer that fills the screen: the viewer says so in its
 * place, and the button for another try stays where it is, busy, until there is an answer.
 */
test.describe.configure({ timeout: 120_000 });

const FILM_SECONDS = 20;

const wide = () => discPicture("umi.png", [40, 120, 230], 1600);

const PLACES = [
  {
    name: "a talk's photo",
    words: "写真を読み込めなかったよ",
    path: (request: APIRequestContext, me: Account) =>
      talkWith(request, me, async (friend) => [
        await uploadPicture(request, friend, wide(), "ASSET_PURPOSE_CHAT_IMAGE"),
      ]),
    tile: (page: Page) => page.getByRole("button", { name: /写真をひらく/ }),
    shown: (viewer: Locator) => isPicture(photoIn(viewer)),
  },
  {
    name: "a talk's film",
    words: "動画を読み込めなかったよ",
    path: (request: APIRequestContext, me: Account) =>
      talkWith(request, me, async (friend) => [
        await uploadVideoFile(
          request,
          friend,
          makeTestVideo("umi", { width: 320, height: 180, seconds: FILM_SECONDS }),
          "ASSET_PURPOSE_CHAT_VIDEO",
        ),
      ]),
    tile: (page: Page) => page.getByRole("button", { name: /動画を(ひらく|再生)/ }),
    shown: plays,
  },
  {
    name: "a note's picture",
    words: "写真を読み込めなかったよ",
    path: (request: APIRequestContext) =>
      noteWith(request, async (author) => [
        await uploadPicture(request, author, wide(), "ASSET_PURPOSE_NOTE_IMAGE"),
      ]),
    tile: (page: Page) => page.getByRole("button", { name: /写真を開く/ }).first(),
    shown: (viewer: Locator) => isPicture(photoIn(viewer)),
  },
];

/** The server's files from now on: held, and then refused or given. */
async function filesOf(server: Server) {
  let given = false;
  let letGo = Promise.withResolvers<void>();
  const files = {
    /** How many were asked for since `hold`. */
    asked: 0,
    hold() {
      files.asked = 0;
      letGo = Promise.withResolvers<void>();
    },
    release(how: "refused" | "given") {
      given = how === "given";
      letGo.resolve();
    },
  };
  await server.route(
    (url) => url.pathname.includes("/media/"),
    async (route) => {
      files.asked++;
      await letGo.promise;
      return (given ? route.continue() : route.abort("connectionrefused")).catch(() => {});
    },
  );
  return files;
}

for (const { name, words, path, tile, shown } of PLACES)
  test(`the viewer says that it did not come, and the way to try again stays: ${name}`, async ({
    page,
    context,
    server,
    request,
    me,
  }) => {
    await page.goto(await path(request, me));
    const small = tile(page);
    await expect(small.locator("img").first()).toBeVisible({ timeout: 60_000 });
    await isPicture(small.locator("img").first());

    const files = await filesOf(server);
    await small.click();
    const viewer = viewerOf(page);
    await expect(viewer).toBeVisible();
    const failed = viewer.getByTestId("viewer-failed");
    // On its way it has not failed.
    await expect.poll(() => files.asked).toBeGreaterThan(0);
    await expect(failed).toHaveCount(0);
    files.release("refused");
    await expect(failed.getByText(words)).toBeVisible();
    await atRest(viewer);

    const button = failed.getByRole("button", { name: "もう一度" });
    const box = await laidOut(button);
    const place = await box();
    expect(place?.shown).toBe(true);

    files.hold();
    // Where it stands, as a finger does: `click` tries again while the button still springs, and scrolls the slide,
    // which nobody else can, to bring it to an edge.
    const at = (await button.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect.poll(() => files.asked).toBeGreaterThan(0);
    const asked = files.asked;
    // Again at the same spot.
    await page.mouse.down();
    await page.mouse.up();
    await expect(button).toHaveAttribute("aria-busy", "true");
    expect(files.asked).toBe(asked);
    expect(await box()).toEqual(place);
    files.release("refused");
    await expect(button).not.toHaveAttribute("aria-busy", "true", { timeout: 30_000 });
    expect(await box()).toEqual(place);

    // The network goes and is back: it is asked for without a press.
    await context.setOffline(true);
    files.hold();
    await context.setOffline(false);
    await expect(button).toHaveAttribute("aria-busy", "true");
    expect(await box()).toEqual(place);
    files.release("given");
    await expect(failed).toHaveCount(0, { timeout: 30_000 });
    await shown(viewer);
  });

const FILMS = /\.(m3u8|mp4|m4s|ts)$/;

/** The films (or whatever is `asked`) from now on: refused until `give`. */
async function refusedFilms(
  server: Server,
  asked: (url: URL) => boolean = (url) => FILMS.test(url.pathname),
) {
  let given = false;
  await server.route(asked, (route) =>
    given ? route.continue() : route.abort("connectionrefused"),
  );
  return () => {
    given = true;
  };
}

const playing = (film: Locator) =>
  expect.poll(() => film.evaluate((it: HTMLVideoElement) => it.currentTime)).toBeGreaterThan(0);

test("a film in a note says that it did not come, and another try plays it where it stands", async ({
  page,
  server,
  request,
  me: _,
}, info) => {
  const path = await noteWith(request, async (author) => [
    await uploadVideoFile(
      request,
      author,
      makeTestVideo("umi", { width: 320, height: 180, seconds: FILM_SECONDS }),
      "ASSET_PURPOSE_NOTE_VIDEO",
    ),
  ]);
  const give = await refusedFilms(server);
  await page.goto(path);
  const film = page.getByTestId("note-video").first();
  const failed = film.getByTestId("viewer-failed");
  await expect(failed.getByText("動画を読み込めなかったよ")).toBeVisible({ timeout: 60_000 });
  await atRest(film);
  const place = await film.boundingBox();
  // Nothing of the player's lies over the words.
  await expect(film.getByRole("button")).toHaveCount(1);
  await page.screenshot({ path: info.outputPath("failed.png") });

  const again = failed.getByRole("button", { name: "もう一度" });
  await again.click();
  await expect(again).not.toHaveAttribute("aria-busy", "true", { timeout: 30_000 });
  await expect(failed).toBeVisible();

  give();
  await again.click();
  await expect(failed).toHaveCount(0, { timeout: 30_000 });
  await playing(film.locator("video"));
  expect(await film.boundingBox()).toEqual(place);

  // Taken over, the controls are the browser's.
  await film.locator("video").click();
  await expect(film.locator("video")).toHaveAttribute("controls");
});

for (const { what, words, asset, asked, shown } of [
  {
    what: "film",
    words: "動画を読み込めなかったよ",
    asset: (request: APIRequestContext, me: Account) =>
      uploadVideoFile(
        request,
        me,
        makeTestVideo("umi", { width: 320, height: 180, seconds: FILM_SECONDS }),
        "ASSET_PURPOSE_STORY",
      ),
    asked: undefined,
    shown: (viewer: Locator) => playing(viewer.locator("video")),
  },
  {
    what: "photo",
    words: "写真を読み込めなかったよ",
    asset: (request: APIRequestContext, me: Account) =>
      uploadPicture(request, me, discPicture("umi.png", [40, 120, 230]), "ASSET_PURPOSE_STORY"),
    asked: (url: URL) => url.pathname.includes("/media/"),
    shown: (viewer: Locator) => isPicture(viewer.getByTestId("story-stage").locator("img")),
  },
])
  test(`a story's ${what} says that it did not come: the story waits, and another try shows it`, async ({
    page,
    server,
    request,
    me,
  }, info) => {
    const assetId = await asset(request, me);
    let id = "";
    await expect(async () => {
      const { story } = await rpc<{ story: { id: string } }>(
        request,
        "tokuly.notes.v1.StoryService/CreateStory",
        { title: "海", items: [{ assetId, caption: "" }] },
        me,
      );
      id = story.id;
    }).toPass({ timeout: 60_000 });
    const give = await refusedFilms(server, asked);
    await page.goto(`/stories/${id}`);
    const viewer = page.getByTestId("story-viewer");
    const failed = viewer.getByTestId("viewer-failed");
    await expect(failed.getByText(words)).toBeVisible({ timeout: 60_000 });
    await page.screenshot({ path: info.outputPath("failed.png") });
    // Longer than a photo stays: the only story there is would be over.
    await page.waitForTimeout(6000);
    const again = failed.getByRole("button", { name: "もう一度" });
    // A press on it is no tap on the story, which would go on.
    await Promise.all([page.waitForEvent("requestfailed"), again.click()]);
    await expect(again).not.toHaveAttribute("aria-busy", "true", { timeout: 30_000 });
    await expect(failed).toBeVisible();
    give();
    await again.click();
    await expect(failed).toHaveCount(0, { timeout: 30_000 });
    await shown(viewer);
  });

test("a moment's pictures in a story say that they did not come: it waits, and the other one tries again", async ({
  page,
  server,
  request,
  me,
}, info) => {
  const aoi = await createAccount(request, "aoi");
  await befriend(request, me, aoi);
  promptReached([me, aoi]);
  // One's own unlocks a friend's.
  await postMoment(request, me);
  await postMoment(request, aoi, { caption: "渋谷なう" });
  await page.goto("/notes");
  const reel = page.getByTestId("day-reel");
  await expect(reel).toBeVisible({ timeout: 30_000 });
  const give = await refusedFilms(server, (url) => url.pathname.includes("/media/"));
  await reel.click();
  const viewer = page.getByTestId("story-viewer");
  const failed = viewer.getByTestId("viewer-failed");
  await expect(failed.getByText("写真を読み込めなかったよ")).toBeVisible({ timeout: 30_000 });
  await page.screenshot({ path: info.outputPath("failed.png") });
  // Longer than a moment stays: the only one there is would be over.
  await page.waitForTimeout(6000);
  await expect(failed).toBeVisible();
  give();
  const other = viewer.getByTestId("moment-inset");
  await other.click();
  await expect(failed).toHaveCount(0);
  await isPicture(viewer.getByRole("img", { name: "内カメの写真" }));
  await other.click();
  await isPicture(viewer.getByRole("img", { name: "外カメの写真" }));
});

test("one of a row of vlogs that did not come says so: a tap goes on, and another try plays it", async ({
  page,
  server,
  request,
  me,
}, info) => {
  await postVlog(request, me, { caption: "ひとつめ" });
  await postVlog(request, me, { caption: "ふたつめ" });
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format();
  await page.goto(`/lookback/${today}`);
  const play = page.getByRole("button", { name: "つづけて再生" });
  await expect(play).toBeVisible();
  const give = await refusedFilms(server);
  await play.click();
  const player = page.getByTestId("story-viewer");
  const place = player.getByRole("progressbar");
  const failed = player.getByTestId("viewer-failed");
  await expect(place).toHaveAttribute("aria-valuemax", "2");
  await expect(place).toHaveAttribute("aria-valuenow", "1");
  await expect(failed.getByText("動画を読み込めなかったよ")).toBeVisible({ timeout: 60_000 });
  await atRest(player);
  await page.screenshot({ path: info.outputPath("failed.png") });
  const stage = (await player.getByTestId("story-stage").boundingBox())!;
  await page.mouse.click(stage.x + stage.width * 0.9, stage.y + stage.height * 0.3);
  await expect(place).toHaveAttribute("aria-valuenow", "2");
  await expect(failed).toBeVisible();
  give();
  await failed.getByRole("button", { name: "もう一度" }).click();
  await expect(failed).toHaveCount(0, { timeout: 30_000 });
  // It plays, and the last one closes.
  await expect(player).toBeHidden({ timeout: 15_000 });
});
