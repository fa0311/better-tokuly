import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import type { APIRequestContext, Browser, Page } from "@playwright/test";
import { atRest, holdAnswers, refuseLater } from "./answers";
import { keepAsIs, mediaEditor } from "./media";
import { droppableConnection } from "./races";
import { expectReadOverWhite } from "./readable";
import {
  type Account,
  befriend,
  createAccount,
  expect,
  needs,
  needsOwnOrigin,
  pressUnderToast,
  rpc,
  signInAs,
  swipeAcross,
  swipeDown,
  test,
} from "./support";

// These tests upload pictures, wait for the server to process them, and use two browsers.
test.describe.configure({ timeout: 120_000 });

const STORIES = "tokuly.notes.v1.StoryService";
const MEDIA = "tokuly.media.v1.MediaService";

const tag = () => `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * The dev server reports its own hiccups (a proxied connection reset when
 * some other browser closed) as an overlay on every open page, and the
 * overlay swallows the next click. It says nothing about the app: remove it
 * whenever it is in the way.
 */
async function dismissDevServerOverlay(page: Page): Promise<void> {
  await page.addLocatorHandler(page.locator("vite-error-overlay"), async (overlay) => {
    await overlay.evaluate((element) => element.remove());
  });
}

test.beforeEach(async ({ page }) => dismissDevServerOverlay(page));

/** A plain PNG picture. */
function picture(
  name: string,
  [red, green, blue]: [number, number, number],
  width = 360,
  height = 640,
) {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body) >>> 0, body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  const row = Buffer.concat([
    Buffer.from([0]),
    Buffer.alloc(width * 3, Buffer.from([red, green, blue])),
  ]);
  const pixels = Buffer.concat(Array.from({ length: height }, () => row));
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return {
    name,
    mimeType: "image/png",
    buffer: Buffer.concat([
      signature,
      chunk("IHDR", header),
      chunk("IDAT", zlib.deflateSync(pixels)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  };
}

/** Uploads a picture for stories through the API and waits until it can be attached. */
async function uploadPicture(
  request: APIRequestContext,
  account: Account,
  color: [number, number, number],
): Promise<string> {
  const file = picture("story.png", color);
  const created = await rpc<{
    uploadId: string;
    putUrl: string;
    putHeaders?: Record<string, string>;
  }>(
    request,
    `${MEDIA}/CreateUpload`,
    {
      purpose: "ASSET_PURPOSE_STORY",
      fileName: file.name,
      contentType: file.mimeType,
      sizeBytes: String(file.buffer.length),
    },
    account,
  );
  const put = await request.put(created.putUrl, {
    data: file.buffer,
    headers: created.putHeaders ?? {},
  });
  expect(put.ok(), "upload to object storage").toBeTruthy();
  const completed = await rpc<{ asset: { id: string } }>(
    request,
    `${MEDIA}/CompleteUpload`,
    { uploadId: created.uploadId },
    account,
  );
  await expect(async () => {
    const asset = (
      await rpc<{ asset: { status: string } }>(
        request,
        `${MEDIA}/GetAsset`,
        { assetId: completed.asset.id },
        account,
      )
    ).asset;
    expect(asset.status).toBe("ASSET_STATUS_READY");
  }).toPass({ timeout: 60_000 });
  return completed.asset.id;
}

/** Posts a story through the API: one picture per caption. */
async function postStory(
  request: APIRequestContext,
  account: Account,
  title: string,
  captions = ["e2e ひとこと"],
  onMap = false,
): Promise<{ id: string }> {
  const items = [];
  for (const caption of captions)
    items.push({ assetId: await uploadPicture(request, account, [255, 92, 157]), caption });
  return (
    await rpc<{ story: { id: string } }>(
      request,
      `${STORIES}/CreateStory`,
      { title, items, onMap },
      account,
    )
  ).story;
}

/** A second browser, signed in as `account`, the same size as the test's own page. */
async function browserFor(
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
    hasTouch: (page.viewportSize()?.width ?? 1280) < 700,
  });
  const other = await context.newPage();
  await dismissDevServerOverlay(other);
  await signInAs(other, account);
  return other;
}

test("a story is posted, a friend watches it live, and the owner sees who watched", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);

  // The friend has the timeline open before anything is posted.
  const theirs = await browserFor(browser, page, baseURL, friend);
  await theirs.goto("/notes?tab=home");
  await expect(theirs.getByTestId("day-row")).toContainText("ともだちの今日がここにならぶよ！");

  // Post a story: one picture, a caption, a title.
  await page.goto("/notes?tab=home");
  await page.getByTestId("day-reel-own").click();
  const dialog = page.getByRole("dialog");
  await page.getByTestId("story-files").setInputFiles(picture("umi.png", [79, 195, 255]));
  await keepAsIs(page);
  await expect(page.locator('[data-testid="upload"][data-status="ready"]')).toBeVisible({
    timeout: 60_000,
  });
  const title = `e2e うみにきた ${tag()}`;
  await dialog.getByPlaceholder("ひとこと (なくてもOK)").fill("あおい！");
  await dialog.getByPlaceholder("今日はどんな日？").fill(title);
  await dialog.getByRole("button", { name: "のこす", exact: true }).click();
  await expect(page.getByText("記憶をのこしたよ！")).toBeVisible();
  await expect(page.getByTestId("day-reel-own")).toContainText("あなたの今日");

  // It shows up in the friend's tray by itself, unseen.
  const reel = theirs.getByTestId("day-reel");
  await expect(reel).toHaveAttribute("data-unseen", "true", { timeout: 30_000 });
  await expect(reel).toContainText(me.displayName);

  // Watching it: the title and the caption are there; afterwards the ring is quiet.
  await reel.click();
  const viewer = theirs.getByTestId("story-viewer");
  await expect(viewer.getByText(title)).toBeVisible();
  await expect(viewer.getByText("あおい！")).toBeVisible();
  await expect(reel).toHaveAttribute("data-unseen", "false", { timeout: 20_000 });
  await viewer.getByRole("button", { name: "🎉" }).click();
  await expect(viewer.getByRole("button", { name: "🎉" })).toHaveAttribute("aria-pressed", "true");
  await viewer.getByRole("button", { name: "閉じる" }).click();
  await expect(viewer).toHaveCount(0);

  // The owner sees the view arrive, and who it was.
  await page.getByTestId("day-reel-own").click();
  const views = page.getByTestId("story-views");
  await expect(views).toContainText("1人が見たよ", { timeout: 30_000 });
  await views.click();
  const viewers = page.getByTestId("story-viewers");
  await expect(viewers).toContainText(friend.displayName);
  await expect(viewers.getByRole("img", { name: /🎉/ })).toBeVisible();
  // The list is on top of the story: a row can be followed to the profile.
  await viewers.getByRole("link", { name: new RegExp(friend.handle) }).click();
  await expect(page).toHaveURL(new RegExp(`/u/${friend.handle}$`));
  await expect(page.getByTestId("story-viewer")).toHaveCount(0);

  await theirs.context().close();
});

test("a story plays from its own address and ends when it was the last", async ({
  page,
  me,
  request,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const title = `e2e リンクからの記憶 ${tag()}`;
  const story = await postStory(request, friend, title);

  await page.goto(`/stories/${story.id}`);
  const viewer = page.getByTestId("story-viewer");
  await expect(viewer.getByText(title)).toBeVisible();
  await expect(viewer.getByText("e2e ひとこと")).toBeVisible();

  // A tap on the right goes on; after the last piece the viewer closes.
  const stage = page.getByTestId("story-stage");
  const box = (await stage.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.8, box.y + box.height * 0.5);
  // Well before the photo's five seconds are over: it was the tap.
  await expect(viewer).toHaveCount(0, { timeout: 2_500 });

  // A story that is gone says so.
  await rpc(request, `${STORIES}/DeleteStory`, { storyId: story.id }, friend);
  await page.goto(`/stories/${story.id}`);
  // A full page load and a lookup: slow on a busy machine.
  await expect(page.getByTestId("gone")).toBeVisible({ timeout: 30_000 });
});

test("a friend's story is answered in words, which arrive in the chat", async ({
  page,
  me,
  request,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const title = `e2e こたえる記憶 ${tag()}`;
  const story = await postStory(request, friend, title);

  await page.goto(`/stories/${story.id}`);
  const viewer = page.getByTestId("story-viewer");
  const field = page.getByTestId("story-reply").getByRole("textbox");
  await expect(viewer.getByText(title)).toBeVisible();
  await expect(
    page.getByTestId("story-reply").getByRole("button", { name: "送る" }),
  ).toBeDisabled();
  await field.fill("いいね！");
  // The story waits for what is being written, longer than its photo stays.
  await page.waitForTimeout(6_000);
  await expect(viewer.getByText(title)).toBeVisible();
  await field.press("Enter");
  const said = page.locator("[data-sonner-toast]", { hasText: "チャットで送ったよ！" });
  await expect(said).toBeVisible();
  // It lies on no button: on a phone it stops above the reactions.
  await expect
    .poll(async () => {
      const toast = await said.boundingBox();
      const reaction = await viewer.getByRole("button", { name: "🎉" }).boundingBox();
      if (!toast || !reaction) return null;
      return toast.y + toast.height <= reaction.y || toast.y >= reaction.y + reaction.height;
    })
    .toBe(true);
  // Said: it goes on, and closes after its last piece.
  await expect(viewer).toHaveCount(0);

  await expect
    .poll(async () => {
      const { conversations = [] } = await rpc<{
        conversations?: { lastMessage?: { text?: string } }[];
      }>(
        request,
        "tokuly.chat.v1.ConversationService/ListConversations",
        { filter: "CONVERSATION_FILTER_INBOX" },
        me,
      );
      return conversations.map((each) => each.lastMessage?.text);
    })
    .toContain(`📸「${title}」に返信: いいね！`);
});

test("a reaction from the map's card shows at the tap, and goes back with a word when it is refused", async ({
  page,
  me,
  request,
  server,
}) => {
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  const position = { lat: 35.7101, lng: 139.8107 };
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    { samples: [{ position, accuracyMeters: 10, recordedAt: new Date().toISOString() }] },
    aoi,
  );
  const story = await postStory(request, aoi, `展望台 ${tag()}`, ["ながめ"], true);
  const refuse = await refuseLater(server, `${STORIES}/ReactToStory`);
  await page.goto(`/map?post=story:${story.id}`);
  const row = page.getByTestId("post-card").getByRole("group", { name: "リアクション" });
  const emoji = row.getByRole("button").first();
  await expect(emoji).toHaveAttribute("aria-pressed", "false", { timeout: 30_000 });
  await expect(emoji).toBeEnabled();
  await emoji.click();
  await expect(emoji).toHaveAttribute("aria-pressed", "true");
  refuse();
  await expect(emoji).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-sonner-toast][data-type=error]")).toHaveCount(1);
});

test("a story whose place was looked at on the map plays again after back", async ({
  page,
  me,
  request,
}) => {
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  const position = { lat: 35.7101, lng: 139.8107 };
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    { samples: [{ position, accuracyMeters: 10, recordedAt: new Date().toISOString() }] },
    aoi,
  );
  await postStory(request, aoi, `展望台 ${tag()}`, ["ながめ"], true);
  await page.goto("/notes?tab=home");
  await page.getByTestId("day-reel").click();
  const viewer = page.getByTestId("story-viewer");
  await viewer.getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "マップで見る" }).click();
  await expect(page.getByTestId("post-card")).toBeVisible({ timeout: 30_000 });
  await expect(viewer).toHaveCount(0);
  // Back puts the map's card away first, then leads to the page the story was played on.
  await page.goBack();
  await expect(page.getByTestId("post-card")).toHaveCount(0);
  await page.goBack();
  await expect(viewer.getByText("ながめ")).toBeVisible();
});

test("the stage takes swipes: a short one comes back, sideways past the last person and down both close", async ({
  page,
  me,
  request,
}, testInfo) => {
  if (testInfo.project.name === "phone") needs(page, "finger");
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const story = await postStory(request, friend, `e2e スワイプ ${tag()}`);
  // Without motion no story moves on by itself after its five seconds: what closes the viewer
  // here is the swipe.
  await page.emulateMedia({ reducedMotion: "reduce" });

  await page.goto(`/stories/${story.id}`);
  const viewer = page.getByTestId("story-viewer");
  const stage = page.getByTestId("story-stage");
  await expect(viewer).toBeVisible();

  // Not far enough, and slowly: the stage comes back and the story stays.
  await swipeDown(page, stage, 40);
  await swipeAcross(page, stage, -30);
  await expect(viewer).toBeVisible();

  // A press that stays pauses the story until it is let go (a mouse here; a finger does the same).
  if (!(await page.evaluate(() => navigator.maxTouchPoints > 0))) {
    const box = (await stage.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(viewer).toHaveAttribute("data-paused", "true");
    await page.mouse.up();
    await expect(viewer).toHaveAttribute("data-paused", "false");
    await expect(viewer).toBeVisible();
  }

  // Down far enough closes it.
  await swipeDown(page, stage, 220);
  await expect(viewer).toHaveCount(0);

  // Sideways goes to the next person; after the last one the viewer closes.
  await page.goto(`/stories/${story.id}`);
  await expect(viewer).toBeVisible();
  await swipeAcross(page, stage, -200);
  await expect(viewer).toHaveCount(0);
});

test("a note is shared to a story, and each friend gets the card they may see", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  await needsOwnOrigin(request);
  const [author, friend] = await Promise.all([
    createAccount(request, "author"),
    createAccount(request, "friend"),
  ]);
  await befriend(request, me, author);
  await befriend(request, me, friend);
  const NOTES = "tokuly.notes.v1.NoteService";
  const words = `e2e ともだちだけのノート ${tag()}`;
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, author);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, author);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text: words, visibility: "VISIBILITY_FRIENDS" },
    author,
  );
  // No story moves on by itself.
  await page.emulateMedia({ reducedMotion: "reduce" });

  // From the note's share menu into the composer, which has the card already.
  await page.goto(`/notes/${note.id}`);
  await page.getByRole("button", { name: "シェアする" }).first().click();
  await page.getByRole("menuitem", { name: "記憶にのせる" }).click();
  const composer = page.getByTestId("story-composer");
  await expect(composer.getByTestId("link-card")).toContainText(words);
  await expect(composer.getByTestId("story-thing-audience")).toBeVisible();
  await composer.getByPlaceholder("ひとこと (なくてもOK)").fill("これみて！");
  await page.getByRole("dialog").getByRole("button", { name: "のこす", exact: true }).click();
  await expect(page.getByText("記憶をのこしたよ！")).toBeVisible();

  // One who is no friend of the note's author: the story is there, and says nothing of the note.
  const theirs = await browserFor(browser, page, baseURL, friend);
  await theirs.emulateMedia({ reducedMotion: "reduce" });
  await theirs.goto("/notes?tab=home");
  await theirs.getByTestId("day-reel").click();
  const hidden = theirs.getByTestId("story-thing").getByTestId("link-card");
  await expect(hidden).toHaveAttribute("data-status", "unavailable");
  await expect(theirs.getByText("これみて！")).toBeVisible();
  await expect(theirs.getByText(words)).toHaveCount(0);
  // A tap on it is the story's: it was the last piece.
  await theirs.waitForTimeout(500);
  const box = (await hidden.boundingBox())!;
  await theirs.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2);
  await expect(theirs.getByTestId("story-viewer")).toHaveCount(0);
  await theirs.context().close();

  // One who may see it opens the note from the card, and the story closes.
  await page.goto("/notes?tab=home");
  await page.getByTestId("day-reel-own").click();
  const card = page.getByTestId("story-thing").getByTestId("link-card");
  await expect(card).toContainText(words);
  await card.click();
  await expect(page).toHaveURL(new RegExp(`/notes/${note.id}$`));
  await expect(page.getByTestId("story-viewer")).toHaveCount(0);
});

test("a highlight keeps a story on the profile, for friends too", async ({
  page,
  me,
  request,
  browser,
  baseURL,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const title = `e2e ハイライトにする記憶 ${tag()}`;
  await postStory(request, me, title);

  await page.goto(`/u/${me.handle}`);
  const highlights = page.getByTestId("highlights");
  await highlights.getByRole("button", { name: "新しいハイライト" }).click();
  const dialog = page.getByRole("dialog");
  const name = `なつ${tag().slice(0, 4)}`;
  await dialog.getByLabel("なまえ").fill(name);
  // Nothing picked yet: the highlight cannot be created.
  await expect(dialog.getByRole("button", { name: "つくる" })).toBeDisabled();
  await page.getByTestId("highlight-stories").getByRole("checkbox").first().click();
  await dialog.getByRole("button", { name: "つくる" }).click();
  await expect(page.getByText("ハイライトをつくったよ！")).toBeVisible();
  await expect(highlights.getByTestId("highlight")).toContainText(name);

  // Edited from the player, it plays as it was saved.
  await highlights.getByTestId("highlight").click();
  const viewer = page.getByTestId("story-viewer");
  // On a wide screen what was just said lies over the head of the story, which plays on meanwhile.
  await pressUnderToast(viewer.getByRole("button", { name: "メニュー" }));
  await page.getByRole("menuitem", { name: "ハイライトを編集" }).click();
  const editor = page.getByRole("dialog").filter({ has: page.getByTestId("highlight-stories") });
  await editor.getByLabel("なまえ").fill(`${name}1`);
  await editor.getByRole("button", { name: "保存する" }).click();
  await expect(viewer.getByText(`${name}1`)).toBeVisible();
  await pressUnderToast(viewer.getByRole("button", { name: "閉じる" }));
  await expect(viewer).toHaveCount(0);

  // The owner's face carries the story ring while the story is live.
  await expect(page.getByTestId("story-ring")).toBeVisible();

  // A friend finds the highlight on the profile and plays it.
  const theirs = await browserFor(browser, page, baseURL, friend);
  await theirs.goto(`/u/${me.handle}`);
  await theirs.getByTestId("highlights").getByTestId("highlight").click();
  await expect(theirs.getByTestId("story-viewer").getByText(title)).toBeVisible();
  await theirs.context().close();

  // Rename it from the manage list, then delete it.
  await highlights.getByRole("button", { name: "編集", exact: true }).click();
  await page.getByRole("button", { name: `「${name}1」を編集` }).click();
  await page.getByRole("dialog").getByLabel("なまえ").fill(`${name}2`);
  await page.getByRole("dialog").getByRole("button", { name: "保存する" }).click();
  await expect(page.getByText("ハイライトを保存したよ！")).toBeVisible();
  await expect(highlights.getByTestId("highlight")).toContainText(`${name}2`);

  // Saving returns to the manage list.
  await page.getByRole("button", { name: `「${name}2」を削除` }).click();
  await page.getByRole("dialog").last().getByRole("button", { name: "削除する" }).click();
  await expect(page.getByText("ハイライトを削除したよ")).toBeVisible();
  await expect(highlights.getByTestId("highlight")).toHaveCount(0);
});

test("the owner of a story saves its picture from the viewer, a friend does not", async ({
  page,
  me,
  request,
}, info) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const mine = await postStory(request, me, `e2e じぶんの記憶 ${tag()}`);
  const theirs = await postStory(request, friend, `e2e ともだちの記憶 ${tag()}`);
  const viewer = page.getByTestId("story-viewer");
  const save = viewer.getByRole("link", { name: "デバイスに保存" });

  await page.goto(`/stories/${mine.id}`);
  await expect(save).toBeVisible();
  await page.screenshot({ path: info.outputPath("mine.png") });
  // Beside who watched, at the foot, as in the app.
  const [watched, button] = [
    (await viewer.getByTestId("story-views").boundingBox())!,
    (await save.boundingBox())!,
  ];
  const address = new URL((await save.getAttribute("href"))!, page.url()).href;
  expect(button.x).toBeGreaterThanOrEqual(watched.x + watched.width);
  expect(button.y).toBe(watched.y);
  const file = await request.get(address);
  expect(file.headers()["content-type"]).toMatch(/^image\//);

  await page.goto(`/stories/${theirs.id}`);
  await expect(viewer.getByRole("button", { name: "メニュー" })).toBeVisible();
  await expect(save).toHaveCount(0);
});

test("the archive keeps stories by day, and a story is deleted from the viewer", async ({
  page,
  me,
  request,
  server,
}) => {
  const title = `e2e アーカイブの記憶 ${tag()}`;
  await postStory(request, me, title);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const theirs = `e2e そのあとの記憶 ${tag()}`;
  await postStory(request, friend, theirs);

  await page.goto("/stories/archive");
  const tile = page.locator('[data-testid="archived-story"]', { hasText: title });
  await expect(tile).toBeVisible();
  await expect(tile).toContainText("公開中");
  await expectReadOverWhite(page, tile);

  // The month marks today; the day opened holds the story too.
  const day = page.getByTestId("lookback-month").locator("[data-active]");
  await expect(day).toHaveCount(1);
  await day.click();
  await expect(page.getByTestId("day-story-part").getByText(title)).toBeVisible();
  await page.goBack();
  await expect(tile).toBeVisible();

  // Open it and delete it from the viewer's menu.
  await tile.click();
  const viewer = page.getByTestId("story-viewer");
  await expect(viewer.getByText(title)).toBeVisible();
  await viewer.getByRole("button", { name: "メニュー" }).click();
  await page.getByRole("menuitem", { name: "記憶を削除" }).click();
  // The question stays in its place, busy, until the server has answered.
  const said = await holdAnswers(server, `${STORIES}/DeleteStory`);
  const yes = page.getByRole("dialog").last().getByRole("button", { name: "記憶を削除" });
  await yes.hover();
  await atRest(page);
  const stood = await yes.boundingBox();
  await yes.click();
  await expect.poll(said.held).toBe(1);
  await expect(yes).toHaveAttribute("aria-busy", "true");
  expect(await yes.boundingBox()).toEqual(stood);
  await said.release();
  await expect(page.getByText("記憶を削除したよ")).toBeVisible();
  await expect(viewer).toHaveCount(0);
  await expect(tile).toHaveCount(0);
  await expect(page.getByText("記憶はまだないよ")).toBeVisible();

  // The next one opens, on the same page load.
  await page.locator('a[href^="/notes"]:visible').first().click();
  await page.getByTestId("day-reel").filter({ hasText: friend.displayName }).click();
  await expect(viewer.getByText(theirs)).toBeVisible();
});

test("the keyboard moves through a story, wherever the focus is in the viewer", async ({
  page,
  me,
  request,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const story = await postStory(request, friend, `e2e キーボードの記憶 ${tag()}`, [
    "いちまいめ",
    "にまいめ",
  ]);

  await page.goto(`/stories/${story.id}`);
  const viewer = page.getByTestId("story-viewer");
  await expect(viewer.getByText("いちまいめ")).toBeVisible({ timeout: 30_000 });

  // Space holds the story, so the keys below are not racing its clock.
  await page.keyboard.press("Space");
  await expect(viewer).toHaveAttribute("data-paused", "true");
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("にまいめ")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(viewer.getByText("いちまいめ")).toBeVisible();

  // With the focus on a control inside the viewer the arrows still work.
  await viewer.getByRole("button", { name: "🎉" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("にまいめ")).toBeVisible();

  // A menu opened from the viewer keeps its own arrow keys.
  await viewer.getByRole("button", { name: "メニュー" }).click();
  await expect(page.getByRole("menuitem", { name: "通報する" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: "通報する" })).toHaveCount(0);
  await expect(viewer.getByText("にまいめ")).toBeVisible();

  // Past the last piece the viewer closes.
  await viewer.getByRole("button", { name: "🎉" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(viewer).toHaveCount(0);
});

test("blocking someone takes their notes and stories off what is already loaded", async ({
  page,
  me,
  request,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const rules = await rpc<{ version: number }>(
    request,
    "tokuly.notes.v1.NoteService/GetNoteRules",
    {},
    friend,
  );
  await rpc(
    request,
    "tokuly.notes.v1.NoteService/AgreeToNoteRules",
    { version: rules.version },
    friend,
  );
  const text = `e2e ブロックされる人のノート ${tag()}`;
  await rpc(
    request,
    "tokuly.notes.v1.NoteService/CreateNote",
    { text, visibility: "VISIBILITY_FRIENDS" },
    friend,
  );
  await postStory(request, friend, `e2e ブロックされる人の記憶 ${tag()}`);

  await page.goto("/notes?tab=home");
  const note = page.locator('[data-testid="note"]', { hasText: text });
  await expect(note).toBeVisible();
  await expect(page.getByTestId("day-reel")).toHaveCount(1);

  // To their profile and back without reloading: what was loaded stays loaded.
  await note.getByRole("link", { name: friend.displayName, exact: true }).first().click();
  await expect(page).toHaveURL(new RegExp(`/u/${friend.handle}$`));
  await page.getByTestId("profile-more").click();
  await page.getByRole("menuitem", { name: "ブロック" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "ブロックする" }).click();
  await expect(page).toHaveURL(/\/map$/);

  await page
    .getByRole("navigation", { name: "main" })
    .getByRole("link", { name: "ノート" })
    .first()
    .click();
  await expect(page.getByTestId("timeline")).toBeVisible();
  await expect(note).toHaveCount(0);
  await expect(page.getByTestId("day-reel")).toHaveCount(0);
});

test("when a friend ends the friendship, their notes and their story leave the open timeline", async ({
  page,
  me,
  request,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const rules = await rpc<{ version: number }>(
    request,
    "tokuly.notes.v1.NoteService/GetNoteRules",
    {},
    friend,
  );
  await rpc(
    request,
    "tokuly.notes.v1.NoteService/AgreeToNoteRules",
    { version: rules.version },
    friend,
  );
  const text = `e2e もとともだちのノート ${tag()}`;
  await rpc(
    request,
    "tokuly.notes.v1.NoteService/CreateNote",
    { text, visibility: "VISIBILITY_FRIENDS" },
    friend,
  );
  await postStory(request, friend, `e2e もとともだちの記憶 ${tag()}`);

  await page.goto("/notes?tab=home");
  const note = page.locator('[data-testid="note"]', { hasText: text });
  await expect(note).toBeVisible();
  await page.getByTestId("day-reel").click();
  await expect(page.getByTestId("story-viewer")).toBeVisible();

  // The friend removes the reader: the realtime connection says so.
  await rpc(request, "tokuly.social.v1.FriendService/RemoveFriend", { userId: me.userId }, friend);
  await expect(page.getByTestId("story-viewer")).toHaveCount(0, { timeout: 30_000 });
  await expect(page.getByTestId("day-reel")).toHaveCount(0);
  await expect(note).toHaveCount(0);
});

test("a story deleted while the tray was read again does not come back with that read", async ({
  page,
  server,
  me,
  request,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  const story = await postStory(request, friend, `e2e すぐ消える記憶 ${tag()}`);
  const connection = await droppableConnection(page);
  await page.goto("/notes?tab=home");
  await expect(page.getByTestId("day-reel")).toBeVisible();

  // The connection drops; the Welcome after it reads the tray again. That read is answered now,
  // while the story is there, and lands only after the story was deleted.
  const reconnected = await connection.drop();
  let answered = () => {};
  const read = new Promise<void>((resolve) => (answered = resolve));
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await server.route(`**/api/${STORIES}/GetStoryTray`, async (route) => {
    if (!reconnected()) return route.continue();
    const response = await route.fetch();
    answered();
    await released;
    await route.fulfill({ response });
  });
  await read;
  await rpc(request, `${STORIES}/DeleteStory`, { storyId: story.id }, friend);
  await expect(page.getByTestId("day-reel")).toHaveCount(0, { timeout: 30_000 });

  const landed = page.waitForEvent("requestfinished", (finished) =>
    finished.url().endsWith(`${STORIES}/GetStoryTray`),
  );
  release();
  await landed;
  await page.waitForTimeout(500);
  await expect(page.getByTestId("day-reel")).toHaveCount(0);
});

/**
 * A 62-second MP4 of 64x64 at one frame per second (about 3 KB), checked in so the test needs
 * no ffmpeg on the machine. Made with:
 * `ffmpeg -f lavfi -i color=c=0x58cc02:size=64x64:rate=1:duration=62 -c:v libx264 -preset veryslow
 *  -pix_fmt yuv420p -g 1000 -movflags +faststart -map_metadata -1 -fflags +bitexact story-62s.mp4`
 */
const longVideo = fileURLToPath(new URL("./fixtures/story-62s.mp4", import.meta.url));

test("a story video longer than a minute is cut to a minute before it goes up", async ({
  page,
  me: _me,
}) => {
  await page.goto("/notes?tab=home");
  await page.getByTestId("day-reel-own").click();
  await page.getByTestId("story-files").setInputFiles(longVideo);
  // The editor says how long it may be and offers no way past the cut.
  const editor = mediaEditor(page);
  await expect(editor.getByTestId("trim-tool")).toBeVisible({ timeout: 30_000 });
  await expect(editor.getByText(/60秒/).first()).toBeVisible();
  await expect(editor.getByRole("button", { name: "そのまま使う" })).toHaveCount(0);
  await editor.getByRole("button", { name: "これでOK" }).click();
  await expect(editor).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator('[data-testid="upload"][data-status="ready"]')).toBeVisible({
    timeout: 60_000,
  });
});

test("a story's picture whose upload failed is sent again from its small tile", async ({
  page,
  server,
  me: _me,
}) => {
  await page.goto("/notes?tab=home");
  await page.getByTestId("day-reel-own").click();
  // The object store cannot be reached: the page's own server and the API can.
  await server.route("**", (route) =>
    route.request().method() === "PUT" ? route.abort() : route.fallback(),
  );
  await page.getByTestId("story-files").setInputFiles(picture("todokanai.png", [255, 120, 80]));
  await keepAsIs(page);
  const upload = page.getByTestId("upload");
  await expect(upload).toHaveAttribute("data-status", "failed");
  await expect(page.getByRole("button", { name: "のこす", exact: true })).toBeDisabled();
  await server.unroute("**");
  // The sign itself is pressed: the button that takes the picture out reaches over the tile's middle.
  await upload
    .getByRole("button", { name: /アップロードできなかったよ/ })
    .locator("svg")
    .click();
  await expect(upload).toHaveAttribute("data-status", "ready", { timeout: 60_000 });
});
