import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { school } from "@tokuly/api";
import {
  addDays,
  dayLabel,
  mondayOf,
  parseYmd,
  schoolKeys,
  studyTime,
  takesPlace,
  timerText,
  weekdayOf,
} from "@tokuly/core/school";
import { flameStyle } from "@tokuly/core/streak";
import { ChevronLeft, ChevronRight, Timer } from "lucide-react";
import { useState } from "react";
import { Block } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { IconTile } from "#/components/ui/icon-tile";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { SeeAll } from "#/components/ui/see-all";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { timetableClient, useProgress, useTerms } from "./api";
import { DayView } from "./day-view";
import { DueList } from "./due";
import { ClassNowCard } from "./now-card";
import { SchoolPage } from "./parts";
import { useActiveSession } from "./session-store";
import { StudyingFriends } from "./study-social";
import { TermDialog } from "./term-dialogs";
import { studiedSecondsAt } from "./timer";

/**
 * The front page of the school area: the class that is on and the next one,
 * the day's classes (any day of any week, with one-off changes), what is
 * due, and how today's studying is going.
 */
export function TodayScreen() {
  const { t, i18n } = useTranslation("school");
  const today = useAccountToday();
  // No day picked means "today", so a page left open overnight moves on with the date.
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const date = picked ?? today;
  const setDate = (next: string) => setPicked(next === today ? undefined : next);
  // Unread is quiet: without it the page says of each day what it has, as it does for everybody with a term.
  const terms = useTerms();
  const [creating, setCreating] = useState(false);
  const monday = mondayOf(date);
  const now = useNow(30_000);
  const week = useQuery({
    queryKey: schoolKeys.days(monday, addDays(monday, 6)),
    queryFn: async () =>
      (await timetableClient().listDays({ startDate: monday, endDate: addDays(monday, 6) })).days,
  });
  const day = useQuery({
    queryKey: schoolKeys.day(date),
    queryFn: async () => (await timetableClient().getDay({ date })).day,
  });

  return (
    <SchoolPage section="today">
      <div className="grid gap-x-6 lg:grid-cols-2 lg:items-start">
        <div className="min-w-0">
          {terms.data?.length === 0 ? (
            // No timetable: no day has a class to show, and none is outside a term.
            <Nothing of="timetable" runs={{ term: () => setCreating(true) }} />
          ) : (
            <>
              <ClassNowCard />
              <Block
                className="mt-6 first:mt-0"
                title={
                  date === today
                    ? t("today.classesToday")
                    : t("today.classesOn", { date: dayLabel(date, i18n.language) })
                }
                action={
                  date !== today && (
                    <Button size="sm" variant="ghost" onClick={() => setDate(today)}>
                      {t("today.backToToday")}
                    </Button>
                  )
                }
              >
                <div className="mb-3 flex items-center gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("today.previousWeek")}
                    onClick={() => setDate(addDays(date, -7))}
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                  <ol
                    className="grid min-w-0 flex-1 grid-cols-7 gap-1"
                    aria-label={t("today.week")}
                  >
                    {Array.from({ length: 7 }, (_, offset) => {
                      const value = addDays(monday, offset);
                      const info = week.data?.find((item) => item.date === value);
                      const count = info?.classes.filter(takesPlace).length ?? 0;
                      const off = info !== undefined && info.kind !== school.DayKind.SCHOOL_DAY;
                      return (
                        <li key={value}>
                          <button
                            type="button"
                            aria-pressed={value === date}
                            aria-label={`${dayLabel(value, i18n.language)} ${info ? t("today.classCount", { count }) : ""}`}
                            onClick={() => setDate(value)}
                            className={cn(
                              "flex w-full flex-col items-center rounded-2xl py-1.5 leading-tight transition-colors",
                              value === date
                                ? "sticker-sm bg-ink text-surface"
                                : "hover:bg-surface-2",
                              value === today && value !== date && "bg-brand-soft",
                            )}
                          >
                            <span className="text-[11px] font-bold opacity-70">
                              {t(`weekdays.short.${weekdayOf(value)}`)}
                            </span>
                            <span className="font-black">{parseYmd(value).getDate()}</span>
                            <span
                              className={cn(
                                "text-[10px] font-bold",
                                off ? "text-coral" : "opacity-70",
                              )}
                            >
                              {info ? (off ? t("today.off") : count) : "\u00a0"}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("today.nextWeek")}
                    onClick={() => setDate(addDays(date, 7))}
                  >
                    <ChevronRight className="size-5" />
                  </Button>
                </div>
                {notRead(day) || !day.data ? (
                  <NotRead
                    query={day}
                    namespace="school"
                    loading={
                      <Held>
                        <Skeleton className="h-64" />
                      </Held>
                    }
                    compact
                  />
                ) : (
                  <DayView day={day.data} editable nowMs={date === today ? now : undefined} />
                )}
                {day.data?.kind === school.DayKind.SCHOOL_DAY && (
                  <p className="mt-2 px-1 text-xs text-ink-faint">{t("today.changeHint")}</p>
                )}
              </Block>
            </>
          )}
        </div>
        <div className="beside-lg min-w-0">
          {/* First in its column: beside the classes on a wide screen, under them (with the gap of
              every section) on a phone. */}
          <Block
            title={t("due.title")}
            className="mt-6 lg:first:mt-0"
            action={<SeeAll to="/school/exams" />}
          >
            <DueList limit={5} />
          </Block>
          <Block
            className="mt-6 first:mt-0"
            title={t("today.study")}
            action={<SeeAll to="/school/study" />}
          >
            <StudyStrip />
          </Block>
          <Block className="mt-6 first:mt-0" title={t("study.friendsTitle")}>
            <StudyingFriends />
          </Block>
        </div>
      </div>
      {creating && <TermDialog open onOpenChange={setCreating} />}
    </SchoolPage>
  );
}

/** Today's study time and streak in one line, with the way to the timer (or the timer itself while it runs). */
function StudyStrip() {
  const { t, i18n } = useTranslation("school");
  const progress = useProgress();
  const session = useActiveSession((state) => state.session);
  const now = useNow(1000);
  // A timer that runs has its own time to show; the streak beside it is the study screen's.
  if (!session && progress.isLoadingError)
    return (
      // As high as the strip it stands for, which was there while it was read.
      <NotRead
        query={progress}
        namespace="school"
        compact
        loading={<Skeleton className="h-21" />}
      />
    );
  return (
    <Link
      to="/school/study"
      className="pressable sticker flex items-center gap-4 rounded-card bg-surface p-4"
    >
      <IconTile tint={session ? "bg-brand text-on-brand" : "bg-lime"} size="xl">
        <Timer />
      </IconTile>
      <span className="min-w-0 flex-1">
        {session ? (
          <>
            <span className="block text-xs font-black text-brand">
              {session.state === school.SessionState.PAUSED
                ? t("timer.phase.paused")
                : t("study.studying")}
            </span>
            <span className="block text-2xl font-black tabular-nums leading-tight">
              {timerText(studiedSecondsAt(session, now))}
            </span>
          </>
        ) : (
          <>
            <span className="block text-xs font-black text-ink-soft">{t("study.today")}</span>
            <span className="block text-2xl font-black leading-tight">
              {progress.data ? studyTime(progress.data.todaySeconds, i18n.language) : "–"}
            </span>
          </>
        )}
      </span>
      <span className="shrink-0 text-right text-sm font-bold">
        <span className="block">
          <span aria-hidden style={flameStyle(progress.data?.streakDays)}>
            🔥
          </span>{" "}
          {progress.data ? t("common:streak.days", { count: progress.data.streakDays }) : "–"}
        </span>
        {!session && <span className="block text-brand">{t("today.startTimer")}</span>}
      </span>
    </Link>
  );
}
