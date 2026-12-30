/**
 * How a file of a secret talk's message is drawn: its picture once this device has opened it, and
 * what is said in place of one that is not there. The server has it encrypted, so its message names
 * no address of it.
 */
import { common, create, type media } from "@tokuly/api";
import type { MediaItem } from "./payload";
import type { FileState, SecretState } from "./state";

/** The message a file is in. */
export interface SealedIn {
  conversationId: string;
  id: string;
}

/** What a message says of its file `assetId`. */
export function itemOf(
  { plain }: SecretState,
  { conversationId, id }: SealedIn,
  assetId: string,
): MediaItem | undefined {
  const said = plain[conversationId]?.[id];
  if (said?.kind !== "message" || said.payload.t !== "media") return undefined;
  return said.payload.items.find(({ file }) => file.url === assetId);
}

/** Where a file of a message is; missing until something shows it, and without `assetId`. */
export const fileOf = (
  { files }: SecretState,
  { id }: SealedIn,
  assetId: string | undefined,
): FileState | undefined => (assetId ? files[`${id}/${assetId}`] : undefined);

/** The upload a photo or a video is shown by before it is opened: its preview, or a photo itself. */
export const previewOf = (item: MediaItem | undefined): string | undefined =>
  item?.preview?.url ?? (item?.kind === "image" ? item.file.url : undefined);

/** `attachment` with its picture at an address of this device; as it is while there is none. */
export function withPicture(attachment: media.Attachment, url: string): media.Attachment {
  const { image, video } = attachment;
  if (!url) return attachment;
  if (image) return { ...attachment, image: { ...image, url } };
  if (!video) return attachment;
  const { width, height } = video;
  const poster = create(common.ImageSchema, { url, width, height });
  return { ...attachment, video: { ...video, poster } };
}

/** What is said in place of a file, by its key in the chat's words. */
const PROBLEMS = {
  failed: "secret.fileFailed",
  damaged: "secret.damaged",
  gone: "secret.cannotShow",
} as const;

/** What stands for the server's ID of a file of a message on its way (`./waiting`). */
export const waitingFile = (index: number, preview = false) =>
  `waiting-${index}${preview ? "-preview" : ""}`;

export interface DrawnFile {
  /** Where this device has the file; "" until then. */
  address: string;
  busy: boolean;
  problem?: (typeof PROBLEMS)[keyof typeof PROBLEMS];
  /** Only a file that did not come may come when it is tried again; `busy` while it is. */
  mayRetry: boolean;
}

/** How a file is drawn; `wanted`: something shows it, so it is on its way until it says otherwise. */
export function drawnFile(file: FileState | undefined, wanted: boolean): DrawnFile {
  const state = file?.state ?? "loading";
  return {
    address: file?.state === "shown" ? file.address : "",
    busy: wanted && (state === "loading" || (file?.state === "failed" && file.trying === true)),
    problem: state === "loading" || state === "shown" ? undefined : PROBLEMS[state],
    mayRetry: state === "failed",
  };
}
