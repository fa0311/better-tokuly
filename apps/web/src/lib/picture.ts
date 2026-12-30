import { type common, media } from "@tokuly/api";
import { imageUrl } from "@tokuly/core/media";

/**
 * Quality of a JPEG the browser writes for an upload: high enough that the server's own
 * renditions, made from it, look as if made from the original.
 */
export const JPEG_QUALITY = 0.95;

/**
 * Bits a second of a video the browser records: what the server's best rendition of it needs.
 * Left to itself Chrome records at 2.5 Mbit/s, whatever the size.
 */
export const RECORDING_BITRATE = 12_000_000;

/** Pixels of this screen per CSS pixel, up to 3: beyond that nobody sees the difference. */
export function screenDensity(): number {
  return typeof window === "undefined" ? 1 : Math.min(3, window.devicePixelRatio || 1);
}

/** The rendition of `image` for a box of `cssPixels` on this screen; empty without a picture. */
export function pictureUrl(image: common.Image | undefined, cssPixels: number): string {
  return imageUrl(image, cssPixels, screenDensity()) ?? "";
}

export const isVideo = (attachment: media.Attachment): boolean =>
  attachment.kind === media.AssetKind.VIDEO;

/** The still picture of an attachment: the image itself, or a video's poster. */
export function pictureOf(attachment: media.Attachment): common.Image | undefined {
  return isVideo(attachment) ? attachment.video?.poster : attachment.image;
}
