import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { dayLogQuery } from "@tokuly/core/feed";
import { monthOf, parseDay, shiftDay } from "@tokuly/core/format";
import { plansOfDay } from "@tokuly/core/lookback";
import { planQueries } from "@tokuly/core/plans";
import { type FirstRead, unreadBecause } from "@tokuly/core/query";
import { ChevronLeft, ChevronRight, EllipsisVertical, Map as MapIcon, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import {
  DayMemoEditor,
  DeleteHistoryDialog,
  OutingMap,
  OutingStory,
  useOuting,
} from "#/features/history";
import { useMomentCalendar, useMyVlogs } from "#/features/moments/api";
import { DayVlogs, OwnMoments } from "#/features/moments/day";
import { activityClient } from "#/features/notes/feed/api";
import { LogRows } from "#/features/notes/feed/log-rows";
import { calendarClient } from "#/features/plans/api";
import { useArchivedStories } from "#/features/stories/api";
import { ArchivedStories } from "#/features/stories/archived";
import { useAccountTimeZone, useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { PlanRow } from "./plan-row";

/** `/lookback/<YYYY-MM-DD>`: one day of the caller's own past, with everything they did on it. */
export function LookbackDayScreen({ date }: { date: string }) {
  const { t } = useTranslation("history");
  return parseDay(date) ? (
    <Day date={date} />
  ) : (
    <Page title={t("lookback:title")} back="/lookback">
      <EmptyState emoji="🗓️" title={t("day.invalid")} />
    </Page>
  );
}

function Day({ date }: { date: string }) {
  const { t, i18n } = useTranslation("history");
  const zone = useAccountTimeZone();
  const today = useAccountToday();
  const month = monthOf(date);
  const [deleting, setDeleting] = useState(false);

  const outing = useOuting(date);
  const stories = useArchivedStories(date);
  const moments = useMomentCalendar(month);
  const vlogs = useMyVlogs(date);
  const calendar = useQuery(planQueries.calendar(calendarClient, month, zone));
  const log = useInfiniteQuery(dayLogQuery(activityClient, date, zone));

  const kept = stories.data?.pages.flatMap((page) => page.stories) ?? [];
  const moment = moments.data?.days.find((day) => day.date === date);
  const plans = plansOfDay(calendar.data, date);
  const entries = log.data?.pages.flatMap((page) => page.activities) ?? [];

  // The day is told at once: each part has a length nobody knows before it is read.
  const reads: FirstRead[] = [outing.day, stories, moments, vlogs, calendar, log];
  const loading = outing.route.isPending || reads.some((read) => unreadBecause(read) === "loading");
  // The log is no story of its own: over it alone the day still says how it fills up.
  const nothing =
    outing.empty &&
    !reads.some((read) => notRead(read)) &&
    kept.length + (vlogs.data?.length ?? 0) + plans.length === 0 &&
    !moment;
  const onMap = !outing.empty && !notRead(outing.day);

  const title = parseDay(date)!.toLocaleDateString(i18n.language, {
    year: date.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  return (
    <Page
      title={title}
      back="/lookback"
      wide
      actions={
        <div className="flex items-center gap-1">
          {date <= today && (
            <Link
              to="/map"
              search={{ panel: "replay", day: date }}
              aria-label={t("day.onMap")}
              title={t("day.onMap")}
              data-testid="day-on-map"
              className="flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-black hover:bg-surface-2"
            >
              <MapIcon className="size-5" aria-hidden />
              <span className="hidden sm:inline">{t("day.onMap")}</span>
            </Link>
          )}
          <Link
            to="/lookback/$date"
            params={{ date: shiftDay(date, -1) }}
            aria-label={t("day.previous")}
            className="grid size-9 place-items-center rounded-full hover:bg-surface-2"
          >
            <ChevronLeft className="size-5" />
          </Link>
          {date < today ? (
            <Link
              to="/lookback/$date"
              params={{ date: shiftDay(date, 1) }}
              aria-label={t("day.next")}
              className="grid size-9 place-items-center rounded-full hover:bg-surface-2"
            >
              <ChevronRight className="size-5" />
            </Link>
          ) : (
            <span className="grid size-9 place-items-center text-ink-faint opacity-40" aria-hidden>
              <ChevronRight className="size-5" />
            </span>
          )}
          <Menu
            title={title}
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label={t("day.more")}>
                <EllipsisVertical className="size-5" />
              </Button>
            }
            actions={[
              {
                label: t("lookback:day.deleteOuting"),
                icon: <Trash2 className="size-4" />,
                danger: true,
                disabled: outing.empty,
                onSelect: () => setDeleting(true),
              },
            ]}
          />
        </div>
      }
    >
      {loading ? (
        <Held>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_26rem]" aria-busy>
            <Skeleton className="h-80 lg:h-[calc(100dvh-9rem)]" />
            <div className="flex flex-col gap-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          </div>
        </Held>
      ) : (
        <div
          className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start"
          data-testid="lookback-day"
        >
          {onMap && (
            <div className="lg:sticky lg:top-20">
              <OutingMap outing={outing} className="h-80 lg:h-[calc(100dvh-9rem)]" />
            </div>
          )}
          <div
            className={cn(
              "flex flex-col gap-6",
              !onMap && "lg:col-span-2 lg:mx-auto lg:w-full lg:max-w-2xl",
            )}
          >
            {nothing &&
              (date === today ? (
                <Nothing of="historyToday" />
              ) : (
                <EmptyState emoji="🛋️" title={t("day.emptyTitle")} body={t("day.emptyBody")} />
              ))}
            <Part of="story" read={stories} show={kept.length > 0}>
              <ArchivedStories stories={kept} />
              <LoadMore query={stories} />
            </Part>
            <Part of="moment" read={moments} show={Boolean(moment)}>
              {moment && <OwnMoments days={[moment]} />}
            </Part>
            <Part of="vlog" read={vlogs} show={Boolean(vlogs.data?.length)}>
              <DayVlogs date={date} vlogs={vlogs.data ?? []} />
            </Part>
            <Part of="route" read={outing.day} show={!outing.empty}>
              <div className="flex flex-col gap-5">
                <OutingStory outing={outing} />
              </div>
            </Part>
            <Part of="plan" read={calendar} show={plans.length > 0}>
              <ul className="flex flex-col gap-2">
                {plans.map((entry) => (
                  <li key={entry.refId}>
                    <PlanRow entry={entry} />
                  </li>
                ))}
              </ul>
            </Part>
            {!notRead(outing.day) && (
              <DayMemoEditor
                key={`${date}:${outing.day.data.memo?.updatedAt?.seconds ?? 0}`}
                date={date}
                memo={outing.day.data.memo}
              />
            )}
            <Part of="log" read={log} show={entries.length > 0}>
              <LogRows activities={entries} />
              <LoadMore query={log} />
            </Part>
            <Link
              to="/recap"
              search={{ p: month }}
              data-testid="day-recap"
              className="flex min-h-11 items-center gap-0.5 self-start font-bold text-brand-strong"
            >
              {t("lookback:recapOfMonth")}
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      )}
      <DeleteHistoryDialog open={deleting} onOpenChange={setDeleting} date={date} />
    </Page>
  );
}

/** One kind of the day under its name; none when the day has nothing of it. */
function Part({
  of,
  read,
  show,
  children,
}: {
  of: "story" | "moment" | "vlog" | "route" | "plan" | "log";
  read: FirstRead;
  show: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation("lookback");
  const unread = notRead(read);
  if (!unread && !show) return null;
  const name = t(`kind.${of}`);
  return (
    <section aria-label={name} data-testid={`day-${of}-part`}>
      <h2 className="mb-2 text-lg font-black">{name}</h2>
      {unread ? <NotRead query={read} compact /> : children}
    </section>
  );
}
