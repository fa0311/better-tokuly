import { NetworkError, TransferError } from "@tokuly/core/errors";
import type { MediaFile } from "@tokuly/core/media";
import { MEDIA_ANSWERS } from "@tokuly/core/media/answers";
import * as Sharing from "expo-sharing";
import { askPermission } from "#/components/permission";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { fetchFile, forgetFetched, NoSpaceError, noRoomFor } from "#/platform/fetched";
import { addToGallery } from "#/platform/gallery";

const tk = (key: string) => i18n.t(`media:keep.${key}`) as string;

/** Why it could not be saved or sent, in the product's words. */
export function keepFailure(error: unknown): string {
  if (error instanceof NoSpaceError) return tk("noSpace");
  if (error instanceof TransferError && [403, 404, 410].includes(error.status)) return tk("gone");
  return error instanceof NetworkError ? errorMessage(error) : tk("failed");
}

const fetched = (file: MediaFile, bytes: number) =>
  // What the gallery and the other app show as its name.
  fetchFile(mediaUrl(file.url) ?? "", `Tokuly-${Date.now()}.${file.extension}`, bytes);

/** 「デバイスに保存」: asked for at this moment, and nothing is fetched before the answer. */
export async function keep(file: MediaFile, bytes: number): Promise<void> {
  if (!(await askPermission("savePhotos"))) return;
  const uri = await fetched(file, bytes);
  try {
    await addToGallery(uri);
  } catch (error) {
    throw noRoomFor(0) ? new NoSpaceError({ cause: error }) : error;
  } finally {
    forgetFetched();
  }
  say(MEDIA_ANSWERS, "keep.saved");
}

/** 「ほかのアプリに送る」: the file itself in the system's share sheet. */
export async function sendOut(file: MediaFile, bytes: number): Promise<void> {
  await Sharing.shareAsync(await fetched(file, bytes), {
    mimeType: `${file.video ? "video" : "image"}/${file.extension === "jpg" ? "jpeg" : file.extension}`,
    dialogTitle: tk("sendOut"),
  });
}
