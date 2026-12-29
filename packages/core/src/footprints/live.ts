import type { geo } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import type { Values } from "../answers";
import { regionName } from "./keys";

/** New cells are announced at most this often: a walk uncovers one every minute or so. */
const CELLS_EVERY_MS = 5 * 60_000;
/** Regions entered together (a country with its prefecture) come one frame each, right after another. */
const LANDED_TOGETHER_MS = 400;
/** The footprint queries are re-read at most this often while cells keep coming in. */
const REFRESH_EVERY_MS = 4_000;
/** How often what waits for the person looks whether they are done. */
const LOOK_AGAIN_MS = 500;

/** What rains down over a region entered for the first time. */
export const LANDED_GLYPHS = ["🎉", "🚩", "✨", "🗺️"];

/** What rains down over a あしあとレポート with something new in it. */
export const RECAP_GLYPHS = ["🎉", "✨", "👣", "🗺️", "⭐"];

/**
 * What a pushed `FootprintProgress` does, by one rule for every app: the numbers are read again,
 * regions entered for the first time are told, those entered at once in one message, and new cells
 * now and then, wherever the person is: also while the map shows their あしあと. Nobody waits for any of it, so
 * it is told once the person is not `busy` (typing, or in a sheet), as every celebration is.
 * `stop` when the account leaves.
 */
export function footprintMoments({
  i18n,
  busy,
  refresh,
  say,
}: {
  i18n: I18n;
  /** The person types or has a sheet open (`personBusy` of each app). */
  busy(): boolean;
  refresh(): void;
  say(line: "live.newRegion" | "live.newCells", values: Values): void;
}): { apply(progress: geo.FootprintProgress): void; stop(): void } {
  let pendingCells = 0;
  let lastCells = 0;
  let refreshing: ReturnType<typeof setTimeout> | undefined;
  let landed: string[] = [];
  let landing: ReturnType<typeof setTimeout> | undefined;
  let waiting: ReturnType<typeof setTimeout> | undefined;

  const tellLanding = () => {
    if (busy()) {
      landing = setTimeout(tellLanding, LOOK_AGAIN_MS);
      return;
    }
    const region = landed.join(i18n.t("live.regionSeparator", { ns: "footprints" }));
    landed = [];
    landing = undefined;
    say("live.newRegion", { region });
  };

  const tellCells = () => {
    waiting = undefined;
    if (busy()) {
      waiting = setTimeout(tellCells, LOOK_AGAIN_MS);
      return;
    }
    lastCells = Date.now();
    say("live.newCells", { count: pendingCells });
    pendingCells = 0;
  };

  return {
    apply(progress) {
      refreshing ??= setTimeout(() => {
        refreshing = undefined;
        refresh();
      }, REFRESH_EVERY_MS);
      if (progress.newRegion) {
        landed.push(regionName(progress.newRegion, i18n.language));
        landing ??= setTimeout(tellLanding, LANDED_TOGETHER_MS);
      }
      pendingCells += progress.newCells.length;
      if (pendingCells === 0 || progress.newRegion || Date.now() - lastCells < CELLS_EVERY_MS)
        return;
      if (!waiting) tellCells();
    },
    stop() {
      clearTimeout(refreshing);
      clearTimeout(landing);
      clearTimeout(waiting);
    },
  };
}
