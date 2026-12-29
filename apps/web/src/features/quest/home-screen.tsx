import { Link } from "@tanstack/react-router";
import type { quest } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import { fraction, levelFraction, xpToNextLevel } from "@tokuly/core/quest";
import { ChevronRight } from "lucide-react";
import { Heading } from "#/components/ui/block";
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
      <dl className="grid grid-cols-3 divide-x-2 divide-line border-t-2 border-ink text-center">
        <Stat label={t("home.today")} value={t("xp.amount", { xp: progress.xpToday })} />
        <Stat
          label={t("home.badges")}
          value={formatNumber(i18n.language, progress.badgeCount)}
          to="/quest/badges"
        />
        <Stat label={t("home.activeDays")} value={t("home.days", { count: progress.activeDays })} />
      </dl>
    </section>
  );
}

function Stat({ label, value, to }: { label: string; value: string; to?: "/quest/badges" }) {
  const body = (
    <>
      <dd className="text-lg font-black tabular-nums">{value}</dd>
      <dt className="text-xs font-bold text-ink-faint">{label}</dt>
    </>
  );
  return to ? (
    <Link to={to} className="flex flex-col-reverse px-2 py-3 transition-colors hover:bg-surface-2">
      {body}
    </Link>
  ) : (
    <div className="flex flex-col-reverse px-2 py-3">{body}</div>
  );
}

/** What gave XP today, source by source, with how much each may still give. */
function TodaySources() {
  const { t } = useTranslation("quest");
  // Unread is quiet: the level over it is the same read, and says it.
  const { data: progress } = useProgress();
  if (!progress) return null;
  // What earned something first; sources that are full go last among those.
  const sources = [...progress.sources].sort(
    (a, b) => Number(b.xpToday > 0) - Number(a.xpToday > 0),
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
