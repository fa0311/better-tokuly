import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { discPicture, uploadPicture } from "./pictures";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  createVerifiedAccount,
  expect,
  laidOut,
  rpc,
  test,
} from "./support";
import { makeTestVideo, uploadVideoFile } from "./videos";

/**
 * A photo or a film that does not reach the viewer that fills the screen: the viewer says so in its
 * place, and the button for another try stays where it is, busy, until there is an answer.
 */
test.describe.configure({ timeout: 120_000 });

const NOTES = "tokuly.notes.v1.NoteService";
const FILM_SECONDS = 20;

/** A talk in which a friend sent the file. */
async function talkWith(
  request: APIRequestContext,
  me: Account,
  upload: (friend: Account) => Promise<string>,
): Promise<string> {
  const friend = await createAccount(request, "umi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  const assetId = await upload(friend);
  const send = {
    conversationId: conversation.id,
    clientId: crypto.randomUUID(),
    attachmentAssetIds: [assetId],
  };
  await expect(async () => {
    await rpc(request, "tokuly.chat.v1.MessageService/SendMessage", send, friend);
    const { asset } = await rpc<{ asset: { status: string } }>(
      request,
      "tokuly.media.v1.MediaService/GetAsset",
      { assetId },
      friend,
    );
    expect(asset.status).toBe("ASSET_STATUS_READY");
  }).toPass({ timeout: 60_000 });
  return `/chat/${conversation.id}`;
}

const wide = () => discPicture("umi.png", [40, 120, 230], 1600);
const lightbox = (page: Page) => page.getByRole("dialog", { name: "写真・動画ビューア" });

const PLACES = [
  {
    name: "a talk's photo",
    words: "写真を読み込めなかったよ",
    path: (request: APIRequestContext, me: Account) =>
      talkWith(request, me, (friend) =>
        uploadPicture(request, friend, wide(), "ASSET_PURPOSE_CHAT_IMAGE"),
      ),
    tile: (page: Page) => page.getByRole("button", { name: /写真をひらく/ }),
    viewer: lightbox,
    shown: (viewer: Locator) => isPicture(viewer.locator("img.yarl__slide_image")),
  },
  {
    name: "a talk's film",
    words: "動画を読み込めなかったよ",
    path: (request: APIRequestContext, me: Account) =>
      talkWith(request, me, (friend) =>
        uploadVideoFile(
          request,
          friend,
          makeTestVideo("umi", { width: 320, height: 180, seconds: FILM_SECONDS }),
          "ASSET_PURPOSE_CHAT_VIDEO",
        ),
      ),
    tile: (page: Page) => page.getByRole("button", { name: /動画を(ひらく|再生)/ }),
    viewer: lightbox,
    shown: (viewer: Locator) =>
      expect
        .poll(() => viewer.locator("video").evaluate((it: HTMLVideoElement) => it.currentTime))
        .toBeGreaterThan(0),
  },
  {
    name: "a note's picture",
    words: "写真を読み込めなかったよ",
    path: async (request: APIRequestContext) => {
      const author = await createVerifiedAccount(request, "umi");
      const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, author);
      await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, author);
      const { note } = await rpc<{ note: { id: string } }>(
        request,
        `${NOTES}/CreateNote`,
        {
          text: "海",
          visibility: "VISIBILITY_PUBLIC",
          assetIds: [await uploadPicture(request, author, wide(), "ASSET_PURPOSE_NOTE_IMAGE")],
        },
        author,
      );
      return `/notes/${note.id}`;
    },
    tile: (page: Page) => page.getByRole("button", { name: /写真を開く/ }).first(),
    viewer: (page: Page) => page.getByTestId("image-viewer"),
    shown: (viewer: Locator) => isPicture(viewer.locator("img")),
  },
];

const isPicture = (image: Locator) =>
  expect.poll(() => image.evaluate((it: HTMLImageElement) => it.naturalWidth)).toBeGreaterThan(0);

/** The server's files from now on: held, and then refused or given. */
async function filesOf(page: Page) {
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
  await page.context().route(
    (url) => url.pathname.includes("/media/"),
    async (route) => {
      files.asked++;
      await letGo.promise;
      return (given ? route.continue() : route.abort("connectionrefused")).catch(() => {});
    },
  );
  return files;
}

for (const { name, words, path, tile, viewer: viewerOf, shown } of PLACES)
  test(`the viewer says that it did not come, and the way to try again stays: ${name}`, async ({
    page,
    context,
    request,
    me,
  }) => {
    await page.goto(await path(request, me));
    const small = tile(page);
    await expect(small.locator("img").first()).toBeVisible({ timeout: 60_000 });
    await isPicture(small.locator("img").first());

    const files = await filesOf(page);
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
    await button.click();
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect.poll(() => files.asked).toBeGreaterThan(0);
    const asked = files.asked;
    // Again at the same spot, as a finger does: `click` would scroll the slide to the button while that
    // still springs back from the first press.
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
