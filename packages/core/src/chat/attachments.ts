import { media } from "@tokuly/api";

/**
 * What a message's files are sent as, the same in every app: the kind a file
 * of a type becomes, and the upload purpose and stored kind of each. Reading
 * the file and measuring it stay in each app.
 */

/** What a file is sent as. */
export type AttachmentKind = "image" | "video" | "audio" | "file";

/** The upload purpose of each kind. */
export const ATTACHMENT_PURPOSE: Record<AttachmentKind, media.AssetPurpose> = {
  image: media.AssetPurpose.CHAT_IMAGE,
  video: media.AssetPurpose.CHAT_VIDEO,
  audio: media.AssetPurpose.CHAT_AUDIO,
  file: media.AssetPurpose.CHAT_FILE,
};

/** What each kind is stored as. */
export const ATTACHMENT_ASSET_KIND: Record<AttachmentKind, media.AssetKind> = {
  image: media.AssetKind.IMAGE,
  video: media.AssetKind.VIDEO,
  audio: media.AssetKind.AUDIO,
  file: media.AssetKind.FILE,
};

/** Picture formats the server decodes itself (and re-encodes, dropping EXIF and GPS). */
const SERVER_IMAGE = /^image\/(png|jpe?g|gif|webp)$/i;
/**
 * Photo formats the server cannot decode (iPhone HEIC, AVIF, BMP). They are
 * converted to JPEG before upload: a photo never goes out as a file, because
 * files keep their bytes, metadata and location included, untouched.
 */
const CONVERTED_IMAGE = /^image\/(avif|heic|heif|heic-sequence|heif-sequence|bmp)$/i;

/** Whether a picture of this type is converted to JPEG before upload. */
export function needsConversion(type: string): boolean {
  return CONVERTED_IMAGE.test(type);
}

/** Pictures the server can process (directly or after conversion) go as images; everything else as its own kind. */
export function classifyAttachment(type: string): AttachmentKind {
  if (SERVER_IMAGE.test(type) || CONVERTED_IMAGE.test(type)) return "image";
  if (type.startsWith("video/")) return "video";
  if (type.startsWith("audio/")) return "audio";
  return "file";
}

/** What is drawn as a tile: a picture, an animation, a video. */
export const isVisual = ({ kind }: Pick<media.Attachment, "kind">): boolean =>
  kind === media.AssetKind.IMAGE ||
  kind === media.AssetKind.ANIMATION ||
  kind === media.AssetKind.VIDEO;

/** How wide several tiles of a message are together, and what is between them. */
export const TILES_WIDTH = 272;
export const TILES_GAP = 4;
/** Two or four stand in twos, the rest in threes. */
export const tileColumns = (count: number) => (count === 2 || count === 4 ? 2 : 3);

/**
 * The room of the only picture or video of a message, known before it loads. A film has its poster's
 * shape; one very tall or very wide is cropped.
 */
export function visualBox(attachment: Pick<media.Attachment, "kind" | "image" | "video">): {
  width: number;
  /** Width by height. */
  ratio: number;
} {
  const { video } = attachment;
  const size =
    attachment.kind === media.AssetKind.VIDEO
      ? video?.poster?.width
        ? video.poster
        : video
      : attachment.image;
  const ratio =
    size?.width && size.height ? Math.min(1.91, Math.max(0.6, size.width / size.height)) : 1;
  return { width: ratio >= 1 ? 260 : Math.round(300 * ratio), ratio };
}
