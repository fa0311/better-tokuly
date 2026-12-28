import { remaining } from "@tokuly/core/format";
import type { StreakLook } from "@tokuly/core/streak";
import { useTranslation } from "#/lib/use-translation";

/** How long is left until a moment, in words: "あと5時間". */
export function useRemainingText(): (untilMs: number, nowMs: number) => string {
  const { t } = useTranslation("common");
  return (untilMs, nowMs) => {
    const { unit, count } = remaining(untilMs, nowMs);
    return t(`remaining.${unit}`, { count });
  };
}

/** When days in a row end, for `StreakCard`: the same words for every streak that runs. */
export function useStreakEnds(): (
  streak: { look: StreakLook; endsAtMs?: number },
  nowMs: number,
) => string | undefined {
  const { t } = useTranslation("common");
  const left = useRemainingText();
  return ({ look, endsAtMs }, nowMs) =>
    endsAtMs === undefined
      ? undefined
      : t(look === "soon" ? "streak.endsSoon" : "streak.ends", { left: left(endsAtMs, nowMs) });
}
