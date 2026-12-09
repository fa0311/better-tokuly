import { loadNow } from "#/lib/load-module";
import type { trimVideo as trim } from "./editor/trim";

/**
 * The part of a video from `start` to `end` seconds, cut in the browser: the editor's trim, for a
 * composer with a trim of its own (a short, whose cover frame follows the range). Its code loads
 * when it is first needed.
 */
export const trimVideo: typeof trim = (...args) =>
  loadNow(() => import("./editor/trim")).then((module) => module.trimVideo(...args));
