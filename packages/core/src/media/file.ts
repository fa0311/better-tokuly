import { media } from "@tokuly/api";

/** A photo or video as one file: what is saved to a device's gallery or handed to another app. */
export interface MediaFile {
  /** As the server gave it: a path of the app's own server, or a full address. */
  url: string;
  video: boolean;
  /** The file's extension, which tells a gallery what it is. */
  extension: string;
}

type Shown = Pick<media.Attachment, "kind" | "url" | "status" | "image" | "video">;

const VISUAL: readonly media.AssetKind[] = [
  media.AssetKind.IMAGE,
  media.AssetKind.ANIMATION,
  media.AssetKind.VIDEO,
];

/**
 * The best file others are given of a photo or video: the largest picture, a video's MP4. Nothing
 * for one still on its way or being checked, nor for a video that only streams (a long one, or one
 * whose MP4 is still being made): a playlist is no file.
 */
export function mediaFile(shown: Shown | undefined): MediaFile | undefined {
  if (shown?.status !== media.AssetStatus.READY || !VISUAL.includes(shown.kind)) return undefined;
  const video = shown.kind === media.AssetKind.VIDEO;
  const url = video ? shown.video?.mp4Url : shown.url || shown.image?.url;
  if (!url) return undefined;
  const named = /\.([a-z0-9]{2,4})$/i.exec(new URL(url, "http://server").pathname)?.[1];
  return { url, video, extension: named?.toLowerCase() ?? (video ? "mp4" : "webp") };
}
