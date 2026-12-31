import { loadNow } from "#/lib/load-module";
import type { trimVideo as trim } from "./editor/trim";
import { OVER_LIMIT } from "./rules";

/**
 * The part of a video from `start` to `end` seconds, cut in the browser: the editor's trim, for a
 * composer with a trim of its own (a short, whose cover frame follows the range). Its code loads
 * when it is first needed.
 */
export const trimVideo: typeof trim = (...args) =>
  loadNow(() => import("./editor/trim")).then((module) => module.trimVideo(...args));

/**
 * What the camera filmed to its limit, no longer than that: a busy device stops a recording late, and
 * the server refuses one more than a second over. One that cannot be read here goes as it is.
 */
export async function cutToLimit(file: File, limit: number): Promise<File> {
  try {
    const editor = await loadNow(() => import("./editor/trim"));
    if ((await editor.videoDuration(file)) <= limit + OVER_LIMIT) return file;
    return await editor.trimVideo(file, 0, limit);
  } catch {
    return file;
  }
}
