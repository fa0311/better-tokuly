import type { geo } from "@tokuly/api";
import { FOOTPRINT_ANSWERS } from "@tokuly/core/footprints/answers";
import { LEVEL_GLYPHS, newLevels } from "@tokuly/core/footprints/level-ups";
import { useEffect } from "react";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useMe } from "#/stores/session";
import { celebrate } from "./celebrate";
import { readSeenLevels, writeSeenLevels } from "./seen-levels";

/** Celebrates the levels one reached since one last looked at one's あしあと, once each. */
export function useNewLevels(stats: geo.GetFootprintStatsResponse | undefined): void {
  const userId = useMe()?.user?.id;
  useEffect(() => {
    if (!stats || !userId) return;
    const { lines, seen } = newLevels(userId, stats, readSeenLevels(userId), i18n.language);
    writeSeenLevels(userId, seen);
    if (lines.length === 0) return;
    celebrate(LEVEL_GLYPHS);
    for (const line of lines) say(FOOTPRINT_ANSWERS, line.say, line.values);
  }, [stats, userId]);
}
