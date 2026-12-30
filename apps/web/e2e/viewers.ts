import type { APIRequestContext, Locator, Page } from "@playwright/test";
import {
  type Account,
  befriend,
  createAccount,
  createVerifiedAccount,
  dragDown,
  expect,
  rpc,
} from "./support";

// What the walks through the viewer that fills the screen share: the viewer, and what is opened in it.

const NOTES = "tokuly.notes.v1.NoteService";
const MEDIA = "tokuly.media.v1.MediaService";

/** The one viewer of photos and films. */
export const viewerOf = (page: Page): Locator =>
  page.getByRole("dialog", { name: "写真・動画ビューア" });

/** The photo it shows. */
export const photoIn = (viewer: Locator): Locator =>
  viewer.locator(".yarl__slide_current img.yarl__slide_image");

export const isPicture = (image: Locator) =>
  expect.poll(() => image.evaluate((it: HTMLImageElement) => it.naturalWidth)).toBeGreaterThan(0);

export const plays = (viewer: Locator) =>
  expect
    .poll(() => viewer.locator("video").evaluate((it: HTMLVideoElement) => it.currentTime))
    .toBeGreaterThan(0);

/** A talk in which a friend sent the files, in one message; its path. */
export async function talkWith(
  request: APIRequestContext,
  me: Account,
  upload: (friend: Account) => Promise<string[]>,
  text = "",
): Promise<string> {
  const friend = await createAccount(request, "umi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: me.userId },
    friend,
  );
  const assets = await upload(friend);
  const send = {
    conversationId: conversation.id,
    clientId: crypto.randomUUID(),
    attachmentAssetIds: assets,
    text,
  };
  await expect(async () => {
    await rpc(request, "tokuly.chat.v1.MessageService/SendMessage", send, friend);
    for (const assetId of assets) {
      const { asset } = await rpc<{ asset: { status: string } }>(
        request,
        `${MEDIA}/GetAsset`,
        { assetId },
        friend,
      );
      expect(asset.status).toBe("ASSET_STATUS_READY");
    }
  }).toPass({ timeout: 60_000 });
  return `/chat/${conversation.id}`;
}

/** A note of somebody else with the pictures; its path. */
export async function noteWith(
  request: APIRequestContext,
  upload: (author: Account) => Promise<string[]>,
): Promise<string> {
  const author = await createVerifiedAccount(request, "umi");
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, author);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, author);
  const post = { text: "海", visibility: "VISIBILITY_PUBLIC", assetIds: await upload(author) };
  let id = "";
  // A film is looked at first.
  await expect(async () => {
    const made = await rpc<{ note: { id: string } }>(request, `${NOTES}/CreateNote`, post, author);
    id = made.note.id;
  }).toPass({ timeout: 60_000 });
  return `/notes/${id}`;
}

/** The viewer has the focus: with the first frame that shows it, and the arrow keys are heard from then on. */
export const hearsKeys = (viewer: Locator) => expect(viewer.locator(":focus")).toHaveCount(1);

/**
 * Drags the picture of the open viewer down until the viewer goes. On a machine that draws only a
 * frame or two of it, a drag is one move, and too short a way to close: it is made again.
 */
export async function pullDown(page: Page, viewer: Locator): Promise<void> {
  await expect(async () => {
    if (await viewer.isVisible()) await dragDown(page, viewer.locator(".yarl__slide_current"));
    await expect(viewer).toHaveCount(0, { timeout: 3_000 });
  }).toPass();
}
