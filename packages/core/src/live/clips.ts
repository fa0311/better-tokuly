import type { QueryClient } from "@tanstack/query-core";
import { live, type video } from "@tokuly/api";
import { archiveState } from "./archive";
import { isOpenStreamVisibility } from "./details";
import { liveKeys } from "./keys";
import { recordingUrl } from "./player";

/** How short and how long a clip may be, as the server checks it (`CreateClip`). */
export const CLIP_MIN_SECONDS = 0.1;
export const CLIP_MAX_SECONDS = 60;
export const CLIP_TITLE_LENGTH = 64;
/** How far back from now a stream on air can be cut in the editor. */
export const CLIP_WINDOW_SECONDS = 180;
/** How long the range is before it was touched. */
const FIRST_SECONDS = 30;

/** A stretch of a source, in its seconds. */
export interface ClipRange {
  start: number;
  end: number;
}

/** What a clip may be cut from: the source from its first to its last second. */
export interface ClipBounds {
  min: number;
  max: number;
}

/** A stream on air, or a video (an archive included). */
export type ClipSource = { streamId: string } | { videoId: string };

/** The live a clip is from, when it is one of the channels' own; what is somebody else's is none. */
export const ownLiveOf = (
  clip: Pick<live.Clip, "streamId" | "channel"> | undefined,
  channels: readonly video.Channel[],
): string | undefined =>
  channels.some((own) => own.summary?.id === clip?.channel?.id) ? clip?.streamId : undefined;

/**
 * Keeps a clip range inside its source and inside the allowed length. The
 * edge being dragged wins: moving the start pulls the end along when the
 * range would get too long, and the other way round.
 */
export function clampClipRange(
  start: number,
  end: number,
  sourceSeconds: number,
  moved: "start" | "end",
): ClipRange {
  const limit = Math.max(CLIP_MIN_SECONDS, sourceSeconds);
  let from = Math.min(Math.max(0, start), limit - CLIP_MIN_SECONDS);
  let to = Math.min(Math.max(CLIP_MIN_SECONDS, end), limit);
  if (moved === "start") {
    if (to < from + CLIP_MIN_SECONDS) to = Math.min(limit, from + CLIP_MIN_SECONDS);
    if (to - from > CLIP_MAX_SECONDS) to = from + CLIP_MAX_SECONDS;
  } else {
    if (from > to - CLIP_MIN_SECONDS) from = Math.max(0, to - CLIP_MIN_SECONDS);
    if (to - from > CLIP_MAX_SECONDS) from = to - CLIP_MAX_SECONDS;
  }
  return { start: round1(from), end: round1(to) };
}

const round1 = (value: number) => Math.round(value * 10) / 10;

/** The range after one of its ends was moved to `to`; the other is taken along when it must be. */
export function moveClipRange(
  range: ClipRange,
  moved: keyof ClipRange,
  to: number,
  { min, max }: ClipBounds,
): ClipRange {
  const next = clampClipRange(
    (moved === "start" ? to : range.start) - min,
    (moved === "end" ? to : range.end) - min,
    max - min,
    moved,
  );
  return { start: round1(next.start + min), end: round1(next.end + min) };
}

/** The range an editor opens with: at the start of a recording, at the end of what is on air. */
export function firstClipRange({ min, max }: ClipBounds, at: keyof ClipRange): ClipRange {
  return at === "start"
    ? { start: min, end: Math.min(max, min + FIRST_SECONDS) }
    : { start: Math.max(min, max - FIRST_SECONDS), end: max };
}

/** What can be cut of a stream on air: the last minutes up to `at` seconds into it. */
export function liveClipWindow(at: number): ClipBounds {
  const max = Math.max(1, at);
  return { min: Math.max(0, max - CLIP_WINDOW_SECONDS), max };
}

/** The recording of a stretch of a stream on air (`Playback.dvr_url`), to look at before cutting. */
export function clipRecordingUrl(dvrUrl: string, startedAtMs: number, range: ClipRange): string {
  const length = round1(Math.max(CLIP_MIN_SECONDS, range.end - range.start));
  return recordingUrl(dvrUrl, startedAtMs + range.start * 1000, length);
}

/**
 * What a stream's clips are cut from now: its own last minutes on air, its archive once that is
 * there; `undefined` while neither is, and for a stream not everyone with the link may watch.
 */
export function clipSourceOf(stream: live.Stream): ClipSource | undefined {
  const { summary } = stream;
  if (!summary || !isOpenStreamVisibility(summary.visibility)) return undefined;
  if (summary.status === live.StreamStatus.LIVE)
    return stream.playback?.dvrUrl ? { streamId: summary.id } : undefined;
  return archiveState(stream) === "ready" ? { videoId: stream.archiveVideoId } : undefined;
}

/** What `CreateClip` takes for a range somebody chose. */
export const clipRequest = (
  source: ClipSource,
  { title, adultsOnly }: { title: string; adultsOnly: boolean },
  range: ClipRange,
) => ({
  ...source,
  title: title.trim(),
  adultsOnly,
  startSeconds: range.start,
  durationSeconds: round1(range.end - range.start),
});

/**
 * Puts a clip into the cache under both its IDs: one just cut, renamed, or told of by
 * `LiveEvent.clip_updated` (to its creator alone). The lists it is in are read again.
 */
export function storeClip(queryClient: QueryClient, clip: live.Clip): void {
  queryClient.setQueryData(liveKeys.clip(clip.shortId), clip);
  queryClient.setQueryData(liveKeys.clip(clip.id), clip);
  void queryClient.invalidateQueries({ queryKey: liveKeys.clipLists });
}
