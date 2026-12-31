import { common, live, type video } from "@tokuly/api";
import { CATEGORIES } from "../video/labels";

/**
 * What a stream is set up with besides its words and audience, as every app
 * offers it (the web's stream form, the studio's dialogs): its genre, its
 * tags as typed, and the delivery options' defaults. `CreateStreamRequest`
 * and `UpdateStreamRequest` say what the server keeps fixed once on air.
 */

/** The genres a stream can have: a video's, in the same order. `key` is `category.<key>` in `live`'s strings. */
export const STREAM_CATEGORIES = CATEGORIES;

export function streamCategoryOf(category: video.VideoCategory) {
  return STREAM_CATEGORIES.find((entry) => entry.value === category);
}

/** Tags as typed (`#雑談, ゲーム 初見`): split on commas, 、 and spaces, without `#`. */
export function parseStreamTags(text: string): string[] {
  return text
    .split(/[,、\s]+/)
    .map((tag) => tag.replace(/^[#＃]/, "").trim())
    .filter(Boolean);
}

/** The delivery options a new stream starts with, as the server's defaults (all on). */
export const DELIVERY_DEFAULTS = {
  lowLatency: true,
  dvrEnabled: true,
  autoArchive: true,
  autoStart: true,
  giftsEnabled: true,
} as const;

/** Whether anyone with the link may watch (what a clip can be cut from). */
export function isOpenStreamVisibility(visibility: common.Visibility): boolean {
  return (
    visibility === common.Visibility.PUBLIC ||
    visibility === common.Visibility.NO_FEED ||
    visibility === common.Visibility.UNLISTED
  );
}

/** `endReason.<key>` says why a stream ended. */
export const STREAM_END_REASON_KEYS: Partial<Record<live.EndReason, string>> = {
  [live.EndReason.STREAMER]: "streamer",
  [live.EndReason.ENCODER_GONE]: "encoderGone",
  [live.EndReason.TOO_LONG]: "tooLong",
  [live.EndReason.RAID]: "raid",
  [live.EndReason.REMOVED]: "removed",
};

/**
 * A channel's streams as its page shows them: on air, then scheduled, then the ones that are over.
 * The server's order (newest first) holds inside each group.
 */
export function channelStreamOrder(streams: readonly live.StreamSummary[]): live.StreamSummary[] {
  const rank = ({ status }: live.StreamSummary) =>
    status === live.StreamStatus.LIVE ? 0 : status === live.StreamStatus.UPCOMING ? 1 : 2;
  return [...streams].sort((a, b) => rank(a) - rank(b));
}
