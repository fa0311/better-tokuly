import { Link } from "@tanstack/react-router";
import type { quest } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import { fraction, levelFraction, xpToNextLevel } from "@tokuly/core/quest";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { Heading } from "#/components/ui/block";
import { StatTile, StatTiles } from "#/components/ui/facts";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { ProgressBar } from "#/components/ui/progress-bar";
import { BalancePill } from "#/features/wallet";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useLocalized, useProgress } from "./api";
import { Missions } from "./missions";
import { TitlePill } from "./parts";

/**
 * `/quest`: where a player stands (level, XP, title), what gives XP today
 * and how much room each source still has, and the missions.
 */
export function QuestHomeScreen() {
  const { t } = useTranslation("quest");
  return (
    <Page title={t("title")} section="quest" actions={<BalancePill />}>
      <div className="grid gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div className="flex flex-col gap-7">
          <LevelCard />
          <div className="hidden lg:block">
            <TodaySources />
          </div>
        </div>
        <div className="beside-lg min-w-0">
          <Missions />
        </div>
        <div className="lg:hidden">
          <TodaySources />
        </div>
      </div>
    </Page>
  );
}

/** The player's level with the bar to the next one. */
function LevelCard() {
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const read = useProgress();
  const progress = read.data;

  if (notRead(read) || !progress?.level)
    return (
      <NotRead
        query={read}
        namespace="quest"
        loading={
          <Held>
            <Skeleton className="h-56" />
          </Held>
        }
      />
    );

  const level = progress.level;
  const title = text(progress.title?.text);
  const into = formatNumber(i18n.language, Number(level.xpIntoLevel));
  const needed = formatNumber(i18n.language, Number(level.xpForNextLevel));
  return (
    <section
      aria-label={t("home.level")}
      className="sticker overflow-hidden rounded-card bg-surface"
    >
      <div className="bg-sun p-5 text-[#17122b]">
        <div className="flex items-center gap-4">
          <span
            className="grid size-20 shrink-0 place-items-center rounded-full border-2 border-ink bg-surface text-ink shadow-[0_3px_0_0_var(--ink)]"
            role="img"
            aria-label={t("level.label", { level: level.level })}
          >
            {/* Drawn by hand: the level on its medal. */}
            <span className="text-center leading-none">
              <span className="block text-[11px] font-black">Lv.</span>
              <span className="block text-4xl font-black tabular-nums" data-testid="quest-level">
                {level.level}
              </span>
            </span>
          </span>
          <div className="min-w-0 flex-1">
            {title ? (
              <TitlePill title={title} className="h-6 bg-surface px-2 text-xs" />
            ) : (
              <Link to="/quest/showcase" className="text-sm font-black underline">
                {t("home.pickTitle")}
              </Link>
            )}
            <p className="mt-1.5 text-2xl leading-tight font-black tabular-nums">
              {t("home.totalXp", { xp: formatNumber(i18n.language, Number(level.totalXp)) })}
            </p>
            <p className="text-sm font-bold">
              {t("home.toNext", {
                xp: formatNumber(i18n.language, xpToNextLevel(level)),
                level: level.level + 1,
              })}
            </p>
          </div>
        </div>
        <ProgressBar
          className="mt-4 h-4 bg-surface"
          value={levelFraction(level)}
          label={t("home.levelBar")}
          valueText={t("home.levelBarValue", { into, needed })}
        />
        <p
          className="mt-1.5 text-right text-xs font-black tabular-nums"
          data-testid="quest-xp-into"
        >
          {t("home.levelBarValue", { into, needed })}
        </p>
      </div>
      <StatTiles className="border-t-2 border-ink p-4">
        <StatTile label={t("home.today")} value={t("xp.amount", { xp: progress.xpToday })} />
        <StatTile
          label={t("home.badges")}
          value={progress.badgeCount}
          link={{ to: "/quest/badges" }}
        />
        <StatTile
          label={t("home.activeDays")}
          value={t("home.days", { count: progress.activeDays })}
        />
      </StatTiles>
    </section>
  );
}

/** What gave XP today, source by source, with how much each may still give. */
function TodaySources() {
  // Unread is quiet: the level over it is the same read, and says it.
  const { data: progress } = useProgress();
  return progress ? <Sources of={progress.sources} /> : null;
}

function Sources({ of }: { of: quest.SourceProgress[] }) {
  const { t } = useTranslation("quest");
  // What had earned something when the page was opened is first, and stays there while it is read.
  const [first] = useState(
    () => new Set(of.filter((item) => item.xpToday > 0).map((item) => item.source?.key)),
  );
  const sources = [...of].sort(
    (a, b) => Number(first.has(b.source?.key)) - Number(first.has(a.source?.key)),
  );
  return (
    <section aria-label={t("sources.title")}>
      <Heading
        action={
          <Link to="/quest/xp" className="inline-flex items-center text-brand">
            {t("sources.howTo")}
            <ChevronRight className="size-4" />
          </Link>
        }
      >
        {t("sources.title")}
      </Heading>
      <ul className="sticker mt-3 grid gap-x-5 gap-y-3 rounded-card bg-surface p-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {sources.map((item) => (
          <SourceRow key={item.source?.key} item={item} />
        ))}
      </ul>
    </section>
  );
}

function SourceRow({ item }: { item: quest.SourceProgress }) {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  const source = item.source;
  if (!source) return null;
  const name = text(source.name);
  const cap = source.dailyCap;
  const value =
    cap > 0 ? t("sources.ofCap", { xp: item.xpToday, cap }) : t("xp.amount", { xp: item.xpToday });
  return (
    <li className="min-w-0">
      <div className="flex items-center gap-2 text-sm font-bold">
        <span aria-hidden>{source.emoji}</span>
        <span className="min-w-0 flex-1 truncate">{name}</span>
        {item.capped && (
          <span className="rounded-full bg-lime px-1.5 py-0.5 text-[10px] font-black text-[#17122b]">
            {t("sources.capped")}
          </span>
        )}
        <span
          className={cn("shrink-0 tabular-nums", item.xpToday > 0 ? "text-ink" : "text-ink-faint")}
        >
          {value}
        </span>
      </div>
      {cap > 0 && (
        <ProgressBar
          thin
          className="mt-1"
          value={fraction(item.xpToday, cap)}
          label={t("sources.bar", { name })}
          valueText={value}
          tone={item.capped ? "lime" : "brand"}
        />
      )}
    </li>
  );
}
