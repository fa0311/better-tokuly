import { quest } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import { claimable, levelFraction, xpToNextLevel } from "@tokuly/core/quest";
import { Trophy } from "lucide-react";
import { ProgressBar } from "#/components/ui/progress-bar";
import { Row } from "#/components/ui/row";
import { useTranslation } from "#/lib/use-translation";
import { useMissions, useProgress } from "./api";

/**
 * The quest tile of the "じぶん" hub: the level with its bar, and how today's
 * missions stand (with a nudge when a reward waits).
 */
export default function QuestHubCard() {
  const { t, i18n } = useTranslation("quest");
  const { data: progress } = useProgress();
  const { data: missions } = useMissions();
  const level = progress?.level;
  const daily = missions?.daily ?? [];
  const done = daily.filter((mission) => mission.state !== quest.MissionState.ACTIVE).length;
  const waiting = claimable(missions).length;
  return (
    <Row
      card
      link={{ to: "/quest" }}
      aria-label={t("title")}
      leading={
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sun text-[#17122b]">
          {level ? (
            <span className="text-center leading-none">
              <span className="block text-[9px] font-black">Lv.</span>
              <span className="block text-lg font-black tabular-nums">{level.level}</span>
            </span>
          ) : (
            <Trophy className="size-[22px]" />
          )}
        </span>
      }
      title={t("title")}
      badges={
        waiting > 0 && (
          <span className="shrink-0 rounded-full bg-pink px-2 py-0.5 text-[11px] font-black text-white">
            {t("tile.claim", { count: waiting })}
          </span>
        )
      }
      note={
        level
          ? t("tile.line", {
              xp: formatNumber(i18n.language, xpToNextLevel(level)),
              done,
              total: daily.length,
            })
          : t("tile.empty")
      }
      below={
        level && (
          <ProgressBar
            thin
            className="mt-1.5"
            value={levelFraction(level)}
            label={t("home.levelBar")}
          />
        )
      }
    />
  );
}
