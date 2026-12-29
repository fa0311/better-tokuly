import { remainingText } from "@tokuly/core/format";
import { type StreakLook, streakEnds } from "@tokuly/core/streak";
import { useTranslation } from "#/lib/use-translation";

/** How long is left until a moment, in words: "あと5時間". */
export function useRemainingText(): (untilMs: number, nowMs: number) => string {
  const { t } = useTranslation("common");
  return (untilMs, nowMs) => remainingText(t, untilMs, nowMs);
}

/** When days in a row end, for `StreakCard`. */
export function useStreakEnds(): (
  streak: { look: StreakLook; endsAtMs?: number },
  nowMs: number,
) => string | undefined {
  const { t } = useTranslation("common");
  return (streak, nowMs) => streakEnds(t, streak, nowMs);
}
