import type { school } from "@tokuly/api";
import type { TFunction } from "i18next";
import { remainingText } from "../format";
import { untilNextDay } from "../format/zoned";
import type { TEXT_CLASS } from "../tokens/tints";

/**
 * Days in a row, the same wherever they are counted (with a friend, studying) and in both apps: how
 * a card of them looks, and when they end. What counts as a day is the server's.
 */

/** How a streak stands: it runs, ends within hours, has ended, or has not begun. */
export type StreakLook = "running" | "soon" | "lost" | "none";

export const STREAK_EMOJI: Record<StreakLook, string> = {
  running: "🔥",
  soon: "⌛",
  lost: "💔",
  none: "🔥",
};

/**
 * How the flame of so many days in a row is drawn, a React style for both apps. One that burns says they are going,
 * so at 0, or while it is not known how many there are, it is grey.
 */
export const flameStyle = (days = 0) =>
  days > 0 ? undefined : ({ opacity: 0.4, filter: "grayscale(1)" } as const);

/** What is said under its name: somebody has to do something, it waits for another, or today is done. */
export type StreakTone = "todo" | "wait" | "done" | "lost";

/** The colour it is said in. */
export const STREAK_COLOUR: Record<StreakTone, keyof typeof TEXT_CLASS> = {
  todo: "brand",
  wait: "soft",
  done: "success",
  lost: "danger",
};

/** From here on it is about to end: the hours the server gives a streak with a friend. */
const SOON_MS = 4 * 60 * 60_000;

/**
 * The days in a row somebody studied (or reached their goal, while they have one), as the server
 * counts them. Today's part is open until midnight in `zone`; once done, tomorrow's is.
 */
export function studyStreak(
  progress: Pick<
    school.StudyProgress,
    "streakDays" | "goalMinutes" | "goalReached" | "todaySeconds"
  >,
  nowMs: number,
  zone: string,
): { look: StreakLook; done: boolean; endsAtMs?: number } {
  const done = progress.goalMinutes > 0 ? progress.goalReached : progress.todaySeconds > 0;
  if (progress.streakDays <= 0) return { look: "none", done };
  const tonight = nowMs + untilNextDay(nowMs, zone);
  const endsAtMs = done ? tonight + untilNextDay(tonight, zone) : tonight;
  return { look: endsAtMs - nowMs <= SOON_MS ? "soon" : "running", done, endsAtMs };
}

/** When days in a row end, in the same words for every streak that runs. `t` of the `common` strings. */
export function streakEnds(
  t: TFunction<"common">,
  { look, endsAtMs }: { look: StreakLook; endsAtMs?: number },
  nowMs: number,
): string | undefined {
  if (endsAtMs === undefined) return undefined;
  const left = remainingText(t, endsAtMs, nowMs);
  return t(look === "soon" ? "streak.endsSoon" : "streak.ends", { left });
}
