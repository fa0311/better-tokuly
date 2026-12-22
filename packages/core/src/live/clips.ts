/** How short and how long a clip may be, as the server checks it (`CreateClip`). */
export const CLIP_MIN_SECONDS = 0.1;
export const CLIP_MAX_SECONDS = 60;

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
): { start: number; end: number } {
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
