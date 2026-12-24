import type { video } from "@tokuly/api";

/**
 * What a video player needs and nothing else of the domain, so that a page with only a player in it
 * (the web's embed) does not carry the API's description.
 */
export { PlaybackReporter, type PlaybackReporterDeps } from "./playback";
export { initialSubtitleTrack } from "./subtitles";

/** The chapter playing at `time` (chapters are sorted by start). */
export function chapterAt<Chapter extends Pick<video.Chapter, "startSeconds">>(
  chapters: readonly Chapter[],
  time: number,
): Chapter | undefined {
  let current: Chapter | undefined;
  for (const chapter of chapters) {
    if (chapter.startSeconds <= time + 0.001) current = chapter;
    else break;
  }
  return current;
}
