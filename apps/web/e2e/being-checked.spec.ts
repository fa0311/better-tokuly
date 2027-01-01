import { create, fromBinary, toBinary } from "@bufbuild/protobuf";
import type { Locator, Page } from "@playwright/test";
import { shorts, video } from "@tokuly/api";
import { answerChecks, CHECK } from "./checked";
import { keepAsIs } from "./media";
import { discPicture, uploadPicture } from "./pictures";
import { type Server, standIn } from "./server";
import {
  type Account,
  befriend,
  createAccount,
  expect,
  make,
  rpc,
  signInAs,
  test,
} from "./support";
import { makeShort, makeTestVideo, makeVideo, makeVideoChannel } from "./videos";

/**
 * An upload waits for its check, or is withheld until a moderator decided (#2136): its owner reads
 * the same words in both cases, in the place of the picture or the progress, and nothing moves.
 */

type State = (typeof CHECK)[keyof typeof CHECK];

const veil = (page: Page): Locator => page.getByTestId("upload-veil");
const LONG = "いつもより時間がかかっているよ";

/** Agrees to the posting rules as `account`. */
async function agree(request: Parameters<typeof rpc>[0], account: Account): Promise<void> {
  const service = "tokuly.notes.v1.NoteService";
  const { version } = await rpc<{ version: number }>(
    request,
    `${service}/GetNoteRules`,
    {},
    account,
  );
  await rpc(request, `${service}/AgreeToNoteRules`, { version }, account);
}

/** The page reads `short` or `video` as one whose upload is not let out yet. */
async function stillProcessing(server: Server): Promise<void> {
  await server.route("**/tokuly.video.v1.VideoService/GetVideo*", async (route) => {
    const response = await route.fetch();
    const read = fromBinary(video.GetVideoResponseSchema, await response.body());
    if (read.video?.summary) {
      read.video.summary.processing = video.ProcessingState.PROCESSING;
      read.video.playback = undefined;
    }
    await route.fulfill({
      response,
      body: Buffer.from(toBinary(video.GetVideoResponseSchema, read)),
    });
  });
  await server.route("**/tokuly.shorts.v1.ShortService/GetShort*", async (route) => {
    const response = await route.fetch();
    const read = fromBinary(shorts.GetShortResponseSchema, await response.body());
    if (read.short) read.short.status = shorts.ShortStatus.PROCESSING;
    await route.fulfill({
      response,
      body: Buffer.from(toBinary(shorts.GetShortResponseSchema, read)),
    });
  });
  await server.route("**/tokuly.shorts.v1.ShortService/ListMyShorts*", async (route) => {
    const response = await route.fetch();
    const read = fromBinary(shorts.ListMyShortsResponseSchema, await response.body());
    for (const short of read.shorts) short.status = shorts.ShortStatus.PROCESSING;
    await route.fulfill({
      response,
      body: Buffer.from(
        toBinary(
          shorts.ListMyShortsResponseSchema,
          create(shorts.ListMyShortsResponseSchema, read),
        ),
      ),
    });
  });
}

test("a picture in the note composer says that it is being checked, and that it takes long", async ({
  page,
  me,
  request,
  server,
}) => {
  await agree(request, me);
  let state: State = CHECK.waiting;
  await answerChecks(
    server,
    () => undefined,
    () => state,
  );
  await page.clock.install();
  await page.goto("/notes?tab=home");
  await make(page, "ノートを書く");
  await page
    .getByTestId("note-files")
    .setInputFiles([discPicture("one.png"), discPicture("two.png", [79, 195, 255])]);
  await keepAsIs(page, { several: true });
  await expect(veil(page).first()).toHaveText("確認中");
  const before = await page.getByTestId("upload").first().boundingBox();

  await page.clock.fastForward(61_000);
  await expect(veil(page).first()).toHaveText(LONG);
  expect(await page.getByTestId("upload").first().boundingBox()).toEqual(before);

  // Withheld, it reads the same, and nothing can be posted with it.
  state = CHECK.withheld;
  await page.clock.fastForward(5_000);
  await expect(veil(page).first()).toHaveText(LONG);
  await expect(page.getByRole("button", { name: "ノートする", exact: true })).toBeDisabled();

  state = CHECK.shown;
  await page.clock.fastForward(5_000);
  await expect(veil(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "ノートする", exact: true })).toBeEnabled();
  expect(await page.getByTestId("upload").first().boundingBox()).toEqual(before);
});

test("a picture only for chosen people says so while the note is for everyone, and moves nothing", async ({
  page,
  me,
  request,
  server,
}) => {
  await agree(request, me);
  await answerChecks(
    server,
    () => undefined,
    () => CHECK.chosenOnly,
  );
  await page.goto("/notes?tab=home");
  await make(page, "ノートを書く");
  await page
    .getByTestId("note-files")
    .setInputFiles([discPicture("one.png"), discPicture("two.png", [79, 195, 255])]);
  await keepAsIs(page, { several: true });
  const hint = page.getByTestId("not-for-everyone");
  await expect(hint).toHaveCount(2);
  await expect(hint.first()).toHaveText(
    "みんなに見せるには確認が必要だよ。ともだちへはこのまま投稿できるよ",
  );
  await expect(page.getByRole("button", { name: "ノートする", exact: true })).toBeEnabled();
  // In view first: a press brings its button there, which moves the editor for another reason.
  const audience = page.getByRole("button", { name: "見られる人" });
  await audience.scrollIntoViewIfNeeded();
  const before = await page.getByTestId("upload").first().boundingBox();
  await audience.click();
  await page.getByRole("radio", { name: /ともだちみんなが見られる/ }).click();
  await page.getByRole("button", { name: "これでOK" }).click();
  await expect(hint).toHaveCount(0);
  expect(await page.getByTestId("upload").first().boundingBox()).toEqual(before);
});

test("the author of a note sees that its picture is withheld until it is back; nobody else is told", async ({
  page,
  me,
  request,
  browser,
  baseURL,
  server,
}) => {
  await agree(request, me);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const assetId = await uploadPicture(
    request,
    me,
    discPicture("sky.png", [79, 195, 255], 480),
    "ASSET_PURPOSE_NOTE_IMAGE",
  );
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    "tokuly.notes.v1.NoteService/CreateNote",
    { text: "夏の空", assetIds: [assetId], visibility: "VISIBILITY_FRIENDS" },
    me,
  );
  let state: State = CHECK.withheldPicture;
  await answerChecks(
    server,
    () => assetId,
    () => state,
  );
  await page.clock.install();
  await page.goto("/notes?tab=home");
  const card = page.locator(`[data-testid="note"][data-note-id="${note.id}"]`);
  await expect(card.getByTestId("being-checked")).toContainText(
    "終わるまで、ほかの人には見えないよ。",
  );
  const withheld = await card.boundingBox();
  await card.getByRole("button", { name: /写真を開く/ }).click();
  await expect(page.getByTestId("media-viewer").getByTestId("being-checked")).toBeVisible();
  await page.keyboard.press("Escape");

  // Its own page as well, opened by its address.
  await page.goto(`/notes/${note.id}`);
  await expect(page.getByTestId("being-checked")).toBeVisible();
  await page.goto("/notes?tab=home");
  await expect(card.getByTestId("being-checked")).toBeVisible();

  state = CHECK.shown;
  await page.clock.fastForward(61_000);
  await expect(card.getByTestId("being-checked")).toHaveCount(0);
  await expect
    .poll(() =>
      card
        .locator("img[draggable=false]")
        .last()
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  expect(await card.boundingBox()).toEqual(withheld);

  const context = await browser.newContext({
    baseURL,
    locale: "ja-JP",
    viewport: page.viewportSize(),
  });
  const theirs = await context.newPage();
  let asked = false;
  await answerChecks(
    await standIn(theirs),
    () => assetId,
    () => CHECK.withheldPicture,
  );
  theirs.on("request", (sent) => (asked ||= sent.url().includes("/GetAsset")));
  await signInAs(theirs, friend);
  await theirs.goto(`/notes/${note.id}`);
  await expect(theirs.getByText("夏の空").first()).toBeVisible();
  await theirs.waitForTimeout(1_000);
  await expect(theirs.getByTestId("being-checked")).toHaveCount(0);
  expect(asked).toBe(false);
  await context.close();
});

test("a profile picture says that it is being checked, in settings and on the profile", async ({
  page,
  me,
  request,
  server,
}) => {
  const assetId = await uploadPicture(
    request,
    me,
    discPicture("me.png", [255, 170, 60], 400),
    "ASSET_PURPOSE_AVATAR",
  );
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateProfile",
    { avatarAssetId: assetId },
    me,
  );
  await answerChecks(
    server,
    () => assetId,
    () => CHECK.withheldPicture,
  );
  await page.goto("/settings/profile");
  await expect(page.getByTestId("profile-images").getByTestId("being-checked")).toContainText(
    "確認中",
  );
  await page.goto(`/u/${me.handle}`);
  await expect(page.getByTestId("profile-header").getByTestId("being-checked")).toContainText(
    "確認中",
  );
});

test("a video and a short on their way say that they are being checked, where the progress was", async ({
  page,
  me,
  request,
  server,
}) => {
  test.setTimeout(240_000);
  const file = makeTestVideo("checked", { width: 320, height: 180, seconds: 2 });
  await makeVideoChannel(request, me, "放送部");
  const clip = await makeVideo(request, me, file, "文化祭のダンス");
  const short = await makeShort(request, me, file, "リハーサル");
  let state: State | { status: number; progress: number } = {
    status: CHECK.waiting.status,
    progress: 40,
  };
  await answerChecks(
    server,
    () => undefined,
    () => state as State,
  );
  await stillProcessing(server);
  await page.clock.install();

  await page.goto(`/studio/videos/${clip.shortId}`);
  const card = page.getByTestId("processing-card");
  await expect(card.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
  await expect(card).toContainText("動画を処理しているよ…");
  const box = await card.boundingBox();
  state = CHECK.withheld;
  await page.clock.fastForward(2_000);
  await expect(card).toContainText("確認中だよ");
  await expect(page.getByTestId("video-state")).toContainText("確認中");
  await expect(card).toContainText("終わるまで、ほかの人には見えないよ。");
  await expect(card.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
  expect(await card.boundingBox()).toEqual(box);
  await page.clock.fastForward(61_000);
  await expect(card).toContainText("この画面は離れても大丈夫！");
  expect(await card.boundingBox()).toEqual(box);

  await page.goto(`/watch/${clip.shortId}`);
  await expect(page.getByTestId("video-blocked")).toContainText("確認中だよ");

  await page.goto("/shorts/studio");
  await expect(page.getByTestId("my-short-status")).toContainText("確認中");
  await page.goto(`/shorts/studio/${short.shortId}`);
  await expect(page.getByTestId("edit-status")).toContainText("確認中だよ");
});
