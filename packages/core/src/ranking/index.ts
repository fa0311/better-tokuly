import type { common } from "@tokuly/api";
import { formatDay } from "../quest/model";

/**
 * Rankings of people, the same wherever there is one (quests, あしあと, studying) and in both apps:
 * which places are shown, how one is written, and the reader's own among them. What is counted, and
 * who is in it, is the server's.
 */

/** Somebody's place in a ranking. */
export interface Place {
  /** From 1; 0 without a place yet. */
  rank: number;
  user?: common.UserSummary;
  /** The reader's own. */
  me: boolean;
}

/** So many places are shown at first; the reader's own comes with them wherever it is. */
export const FIRST_PLACES = 10;

/**
 * The places to show of `entries`, and of `mine` when the reader is not among them: the first ten and
 * the reader's own, or `all`. `apart`: places between the one before and this one are left out.
 * `more`: how many the first ten leave out.
 */
export function shownPlaces<T extends Place>(
  entries: readonly T[],
  mine: T | undefined,
  all: boolean,
): { places: { place: T; apart: boolean }[]; more: number } {
  const own = entries.findIndex((entry) => entry.me);
  const first = all ? entries : entries.slice(0, FIRST_PLACES);
  const places = first.map((place) => ({ place, apart: false }));
  const listed = entries[own];
  if (listed && own >= first.length) places.push({ place: listed, apart: own > first.length });
  else if (!listed && mine?.user) places.push({ place: mine, apart: entries.length > 0 });
  const shown = first.length + (listed && own >= first.length ? 1 : 0);
  return { places, more: entries.length - shown };
}

/** Whether nobody but the reader is in it: no ranking yet, but somebody to ask in. */
export const aloneInIt = (entries: readonly Place[]): boolean => entries.every((entry) => entry.me);

/** The medal of the top three, else the place; "–" without one. */
export function rankMark(rank: number): string {
  if (rank <= 0) return "–";
  return ["🥇", "🥈", "🥉"][rank - 1] ?? String(rank);
}

/** The first and the last day a ranking counts, for `common:ranking.dates`. */
export const rankingDates = (
  from: string,
  to: string,
  language: string,
): { from: string; to: string } => ({
  from: formatDay(from, language),
  to: formatDay(to, language),
});
