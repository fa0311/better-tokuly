import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { school } from "@tokuly/api";
import {
  dayLabel,
  schoolQueries,
  studyTime,
  subjectShare,
  summaryBars,
  weekdayOf,
} from "@tokuly/core/school";
import { studyStreak } from "@tokuly/core/streak";
import { Target } from "lucide-react";
import { useState } from "react";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { StreakCard } from "#/components/ui/streak-card";
import { useAccountNow, useAccountTimeZone, useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useStreakEnds } from "#/lib/remaining";
import { useTranslation } from "#/lib/use-translation";
import { studyClient, useProgress } from "./api";

import { Heatmap } from "./heatmap";
import { Block, Figure, SchoolPage, SubjectPill } from "./parts";
import { StudyLog } from "./study-log";
import { Ranking, StudyingFriends } from "./study-social";
import { TimerCard } from "./timer-card";

/** The study page: the timer, today against the goal, totals, the heatmap, friends and the log. */
export function StudyScreen() {
  const { t } = useTranslation("school");
  return (
    <SchoolPage section="study">
      <div className="grid gap-x-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0">
          <TimerCard />
          <ProgressCard />
          <StudyStreak />
          <Block title={t("study.friendsTitle")}>
            <StudyingFriends />
          </Block>
          <Block title={t("ranking.title")}>
            <Ranking />
          </Block>
        </div>
        <div className="beside-lg min-w-0">
          <Block title={t("study.totals")} className="lg:mt-0">
            <Summary />
          </Block>
          <Block title={t("heatmap.title")}>
            <Heatmap />
          </Block>
          <StudyLog />
        </div>
      </div>
    </SchoolPage>
  );
}

/** Today against the daily goal, the week and everything so far. */
export function ProgressCard({ className }: { className?: string }) {
  const { t, i18n } = useTranslation("school");
  const progress = useProgress();
  const { data } = progress;
  if (notRead(progress) || !data)
    return (
      <div className={cn("mt-4", className)}>
        <NotRead
          query={progress}
          namespace="school"
          loading={
            <Held>
              <Skeleton className="h-32" />
            </Held>
          }
          compact
        />
      </div>
    );
  const goalSeconds = data.goalMinutes * 60;
  const fraction = goalSeconds > 0 ? Math.min(1, data.todaySeconds / goalSeconds) : 0;
  return (
    <section
      aria-label={t("study.progress")}
      className={cn("mt-4 rounded-card bg-surface p-4", className)}
    >
      <Figure value={studyTime(data.todaySeconds, i18n.language)} label={t("study.today")} />
      {goalSeconds > 0 ? (
        <div className="mt-3">
          <div
            role="progressbar"
            aria-label={t("study.goal")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(fraction * 100)}
            className="h-4 overflow-hidden rounded-full border-2 border-ink bg-surface-3"
          >
            <div
              className={cn(
                "h-full transition-[width] duration-500",
                data.goalReached ? "bg-lime" : "bg-brand",
              )}
              style={{ width: `${fraction * 100}%` }}
            />
          </div>
          <p className="mt-1.5 flex items-center gap-1 text-xs font-bold text-ink-soft">
            <Target className="size-3.5" />
            {data.goalReached
              ? t("study.goalReached", { goal: studyTime(goalSeconds, i18n.language) })
              : t("study.goalLeft", {
                  goal: studyTime(goalSeconds, i18n.language),
                  left: studyTime(goalSeconds - data.todaySeconds, i18n.language),
                })}
          </p>
        </div>
      ) : (
        <Link
          to="/school/settings"
          className="mt-3 flex items-center gap-1 text-sm font-bold text-brand"
        >
          <Target className="size-4" />
          {t("study.setGoal")}
        </Link>
      )}
      <div className="mt-3 grid grid-cols-2 gap-3 border-t-2 border-line pt-3">
        <Figure value={studyTime(data.weekSeconds, i18n.language)} label={t("study.thisWeek")} />
        <Figure
          value={studyTime(Number(data.totalSeconds), i18n.language)}
          label={t("study.allTime")}
        />
      </div>
    </section>
  );
}

/** The days in a row they studied, or reached the goal while they have one. */
function StudyStreak() {
  const { t } = useTranslation("school");
  const { data } = useProgress();
  const zone = useAccountTimeZone();
  const { ms: now } = useAccountNow(60_000);
  const ends = useStreakEnds();
  // What could not be read is said above, where the same answer is shown.
  if (!data) return null;
  const streak = studyStreak(data, now, zone);
  const by = data.goalMinutes > 0 ? "Goal" : "Study";
  return (
    <StreakCard
      className="mt-4"
      label={`${t("study.streak.title")} ${t("common:streak.days", { count: data.streakDays })}`}
      look={streak.look}
      title={t("study.streak.title")}
      keep={
        streak.done
          ? t("common:streak.done")
          : t(`study.streak.${streak.look === "none" ? "start" : "keep"}${by}`)
      }
      tone={streak.done ? "done" : "todo"}
      ends={ends(streak, now)}
      days={data.streakDays}
      best={data.longestStreakDays}
    />
  );
}

type PeriodTab = "day" | "week" | "month";
const PERIODS: Record<PeriodTab, school.StatsPeriod> = {
  day: school.StatsPeriod.DAY,
  week: school.StatsPeriod.WEEK,
  month: school.StatsPeriod.MONTH,
};

/** Study time of today, this week or this month: the total, each day as a bar, each subject's share. */
function Summary() {
  const { t, i18n } = useTranslation("school");
  const [tab, setTab] = useState<PeriodTab>("week");
  const summary = useQuery(schoolQueries.summary(studyClient, PERIODS[tab]));
  const { data } = summary;
  const difference = data ? data.totalSeconds - data.previousTotalSeconds : 0;
  const today = useAccountToday();

  return (
    <div className="rounded-card bg-surface p-4">
      <ChoiceChips
        label={t("common:choose.period")}
        value={tab}
        onChange={(next: PeriodTab) => setTab(next)}
        options={[
          { value: "day", label: t("study.period.day") },
          { value: "week", label: t("study.period.week") },
          { value: "month", label: t("study.period.month") },
        ]}
      />
      {notRead(summary) || !data ? (
        <div className="mt-4">
          <NotRead
            query={summary}
            namespace="school"
            loading={
              <Held>
                <Skeleton className="h-40" />
              </Held>
            }
            compact
          />
        </div>
      ) : (
        <>
          <div className="mt-4 flex items-end gap-3">
            <Figure
              className="flex-1"
              value={studyTime(data.totalSeconds, i18n.language)}
              label={t(`study.periodTotal.${tab}`)}
            />
            {data.previousTotalSeconds > 0 || data.totalSeconds > 0 ? (
              <p
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-black",
                  difference >= 0 ? "bg-lime text-[#17122b]" : "bg-surface-3 text-ink-soft",
                )}
              >
                {t(`study.versus.${tab}`)} {difference >= 0 ? "+" : "−"}
                {studyTime(Math.abs(difference), i18n.language)}
              </p>
            ) : null}
          </div>
          {data.days.length > 1 && (
            <ol className="mt-4 flex h-28 items-end gap-1" aria-label={t("study.byDay")}>
              {summaryBars(data.days).map((day) => (
                <li
                  key={day.date}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                  title={`${dayLabel(day.date, i18n.language)} ${studyTime(day.seconds, i18n.language)}`}
                >
                  <span className="sr-only">
                    {dayLabel(day.date, i18n.language)} {studyTime(day.seconds, i18n.language)}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "w-full max-w-8 rounded-t-md",
                      day.seconds > 0
                        ? "border-2 border-b-0 border-ink bg-brand"
                        : "h-0.5 bg-surface-3",
                      day.date === today && day.seconds > 0 && "bg-lime",
                    )}
                    style={day.seconds > 0 ? { height: `${day.percent}%` } : undefined}
                  />
                  {data.days.length <= 7 && (
                    <span
                      aria-hidden
                      className={cn(
                        "text-[10px] font-black",
                        day.date === today ? "text-ink" : "text-ink-faint",
                      )}
                    >
                      {t(`weekdays.short.${weekdayOf(day.date)}`)}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          )}
          {data.subjects.length > 0 ? (
            <ul className="mt-4 flex flex-col gap-2" aria-label={t("study.bySubject")}>
              {data.subjects.map((item) => (
                <li key={item.subject?.id ?? "none"} className="flex items-center gap-2">
                  <SubjectPill subject={item.subject} className="shrink-0" />
                  <span className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-3">
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${subjectShare(item.seconds, data.totalSeconds)}%`,
                        background: item.subject?.color ?? "var(--ink-faint)",
                      }}
                    />
                  </span>
                  <span className="w-20 shrink-0 text-right text-sm font-bold">
                    {studyTime(item.seconds, i18n.language)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">{t("study.noTime")}</p>
          )}
        </>
      )}
    </div>
  );
}
