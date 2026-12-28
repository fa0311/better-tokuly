import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { plans } from "@tokuly/api";
import { formatMonth } from "@tokuly/core/format";
import {
  CALENDAR_KINDS,
  type CalendarKind,
  type ChosenKinds,
  calendarKindOf,
  dotsOfDay,
  entriesByDay,
  entriesOfKinds,
  entryTimes,
  entryTitle,
  planQueries,
  toggleKind,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { CalendarPlus, ChevronRight, Download, Hourglass } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { FilterChip } from "#/components/ui/choice-chips";
import { MonthGrid } from "#/components/ui/month-grid";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { useOpenTargetPath } from "#/features/notifications";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { planClient, useCalendar } from "../api";
import { CountdownDialog } from "../countdown/countdown-dialog";
import { localized } from "../countdown/model";
import { formatDay, formatTime, monthOf, planTimeZone, todayYmd } from "../dates";
import { setPlanDraft } from "../draft";
import { buildIcs, downloadIcs } from "../ics";
import { RsvpChip } from "../plan/plan-card";
import { calendarIcsEvents } from "./ics-events";

/** The dot of each kind of entry (its colour in `@tokuly/core/plans`), as classes Tailwind can see. */
const DOT: Record<CalendarKind["key"], string> = {
  plan: "bg-brand",
  event: "bg-mint",
  exam: "bg-ink",
  assignment: "bg-lime",
  room: "bg-cobalt",
  stream: "bg-live",
  poll: "bg-sky",
  countdown: "bg-sun",
  anniversary: "bg-pink",
  birthday: "bg-coral",
};
const kindOf = (entry: plans.CalendarEntry) => {
  const kind = calendarKindOf(entry);
  return { ...kind, dot: DOT[kind.key] };
};

/**
 * `/plans/calendar`: the month with everything dated — plans, events, exams, assignments, rooms,
 * streams, poll deadlines, countdowns, milestones, friends' birthdays — with a chip per kind that
 * filters it, the day that is tapped spelled out next to it, and the month as an `.ics` file.
 */
export function CalendarScreen({
  month,
  day,
  onChange,
}: {
  month: string;
  day: string;
  onChange(next: { month: string; day: string }): void;
}) {
  const { t, i18n } = useTranslation("plans");
  const navigate = useNavigate();
  const openPath = useOpenTargetPath();
  const queryClient = useQueryClient();
  const calendar = useCalendar(month);
  const [counting, setCounting] = useState(false);
  const [chosen, setChosen] = useState<ChosenKinds>([]);
  const today = todayYmd();
  const entries = calendar.data ?? [];
  const shown = entriesOfKinds(entries, chosen);
  const byDay = entriesByDay(shown, month);
  const dayEntries = byDay.get(day) ?? [];

  const exportMonth = useMutation({
    mutationFn: async () => {
      // A calendar entry only knows when a plan starts; the plan itself has its end, place and notes.
      const planIds = [
        ...new Set(
          entries
            .filter((entry) => entry.kind === plans.CalendarEntryKind.PLAN && entry.refId)
            .map((entry) => entry.refId),
        ),
      ];
      const loaded = await Promise.all(
        planIds.map((planId) =>
          queryClient
            .fetchQuery({ ...planQueries.plan(planClient, planId), staleTime: 30_000 })
            // A plan that cannot be read is written from its entry.
            .catch(() => null),
        ),
      );
      const plansById = new Map(loaded.flatMap((plan) => (plan ? [[plan.id, plan] as const] : [])));
      downloadIcs(
        `tokuly-${month}.ics`,
        await buildIcs(
          calendarIcsEvents(entries, plansById, i18n.language, window.location.origin),
        ),
      );
    },
    onSuccess: () => say(PLANS_ANSWERS, "calendar.exported", { count: entries.length }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "plans" })),
  });
  const planOnDay = () => {
    setPlanDraft({
      time: {
        start: { case: "startDate", value: day },
        end: { case: undefined },
        timeZone: planTimeZone(),
      } as plans.PlanTime,
    });
    void navigate({ to: "/plans/new" });
  };

  return (
    <Page
      title={t("calendar.title")}
      back="/plans"
      wide
      actions={
        <>
          {(month !== monthOf(today) || day !== today) && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onChange({ month: monthOf(today), day: today })}
            >
              {t("calendar.today")}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("calendar.export")}
            loading={exportMonth.isPending}
            onClick={() =>
              entries.length === 0
                ? say(PLANS_ANSWERS, "calendar.exportEmpty")
                : exportMonth.mutate()
            }
          >
            {!exportMonth.isPending && <Download className="size-5" />}
          </Button>
        </>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <Card className="min-w-0 p-3 sm:p-5">
          <MonthGrid
            month={month}
            onMonthChange={(next) =>
              onChange({ month: next, day: next === monthOf(today) ? today : `${next}-01` })
            }
            today={today}
            testId="calendar-month"
            day={(date, inMonth) => {
              const items = inMonth ? (byDay.get(date) ?? []) : [];
              const name = formatDay(date, i18n.language);
              return {
                label:
                  items.length > 0
                    ? t("calendar.dayLabel", { day: name, count: items.length })
                    : name,
                onPick: () => onChange({ month: monthOf(date), day: date }),
                chosen: date === day,
                active: items.length > 0,
                className: date === day ? "bg-brand-soft" : undefined,
                mark: items.length > 0 && <Marks items={items} />,
              };
            }}
          />
          {/* One row that scrolls where the calendar is narrow, all of them in sight where it is wide. */}
          <fieldset className="min-w-0 scrollbar-none -mx-3 mt-3 flex gap-2 overflow-x-auto overscroll-x-contain px-3 py-1 sm:-mx-5 sm:flex-wrap sm:px-5">
            <legend className="sr-only">{t("calendar.filter")}</legend>
            {CALENDAR_KINDS.map(({ key }) => (
              <FilterChip
                key={key}
                active={chosen.includes(key)}
                onClick={() => setChosen(toggleKind(chosen, key))}
                data-testid={`calendar-kind-${key}`}
              >
                <span
                  className={cn("size-2.5 rounded-full ring-2 ring-surface", DOT[key])}
                  aria-hidden
                />
                {t(`calendar.kind.${key}`)}
              </FilterChip>
            ))}
          </fieldset>
        </Card>

        <section aria-label={formatDay(day, i18n.language)} data-testid="calendar-day">
          <div className="mb-2 flex items-center gap-2 px-1">
            <h2 className="min-w-0 flex-1 truncate text-lg font-black">
              {formatDay(day, i18n.language)}
              {day === today && (
                <span className="ml-2 rounded-full bg-lime px-2 py-0.5 text-xs text-[#17122b]">
                  {t("plan.today")}
                </span>
              )}
            </h2>
          </div>
          {notRead(calendar) ? (
            <NotRead query={calendar} loading={<Skeleton className="h-19 rounded-card" />} />
          ) : dayEntries.length === 0 ? (
            <p className="rounded-card border-2 border-dashed border-line px-4 py-8 text-center text-sm font-bold text-ink-soft">
              {t(chosen.length === 0 ? "calendar.emptyDay" : "calendar.emptyFiltered")}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {dayEntries.map((entry, index) => {
                const { start, until } = entryTimes(entry, day);
                const label = entry.title ? localized(entry.label, i18n.language) : "";
                return (
                  <li key={`${entry.kind}-${entry.refId}-${index}`}>
                    <button
                      type="button"
                      disabled={!entry.path}
                      onClick={() => openPath(entry.path)}
                      className="pressable sticker flex w-full items-center gap-3 rounded-card bg-surface p-3 text-left"
                      data-testid="calendar-entry"
                    >
                      <span
                        className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-2 text-2xl"
                        aria-hidden
                      >
                        {entry.emoji || kindOf(entry).emoji}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-black">
                          {entryTitle(entry, i18n.language)}
                        </span>
                        <span className="flex flex-wrap items-center gap-x-2 text-sm font-bold text-ink-soft">
                          <span className="flex items-center gap-1">
                            <span
                              className={cn("size-2 rounded-full", kindOf(entry).dot)}
                              aria-hidden
                            />
                            {label || t(`calendar.kind.${kindOf(entry).key}`)}
                          </span>
                          {start && <span>{formatTime(start, i18n.language)}</span>}
                          {until && (
                            <span>
                              {t("calendar.until", { day: formatDay(until, i18n.language) })}
                            </span>
                          )}
                          {!start && !until && <span>{t("calendar.allDay")}</span>}
                        </span>
                      </span>
                      {entry.kind === plans.CalendarEntryKind.PLAN &&
                        entry.rsvp !== plans.Rsvp.UNSPECIFIED && (
                          <RsvpChip rsvp={entry.rsvp} className="shrink-0" />
                        )}
                      {entry.user && entry.kind !== plans.CalendarEntryKind.PLAN && (
                        <Avatar user={entry.user} size="sm" />
                      )}
                      {entry.path && <ChevronRight className="size-4 shrink-0 text-ink-faint" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {day >= today && (
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <Button icon={<CalendarPlus className="size-4" />} onClick={planOnDay}>
                {t("calendar.planOnDay")}
              </Button>
              <Button
                variant="secondary"
                icon={<Hourglass className="size-4" />}
                onClick={() => setCounting(true)}
              >
                {t("calendar.countdownOnDay")}
              </Button>
            </div>
          )}
          <p className="mt-4 px-1 text-xs text-ink-faint">
            {t("calendar.monthSummary", {
              month: formatMonth(month, i18n.language),
              count: shown.length,
            })}
          </p>
        </section>
      </div>
      <CountdownDialog open={counting} onOpenChange={setCounting} initialDate={day} />
    </Page>
  );
}

/** Wide cells show what is on; narrow ones a dot per kind. */
function Marks({ items }: { items: plans.CalendarEntry[] }) {
  const [first, ...more] = items;
  return (
    <span className="flex items-center gap-0.5" data-testid="calendar-marks">
      <span className="hidden text-base leading-none sm:inline">
        {first!.emoji || kindOf(first!).emoji}
      </span>
      {more.length > 0 && (
        <span className="hidden text-[10px] font-black text-ink-soft sm:inline">
          +{more.length}
        </span>
      )}
      {dotsOfDay(items).map(({ key }) => (
        <span key={key} className={cn("size-1.5 rounded-full sm:hidden", DOT[key])} />
      ))}
    </span>
  );
}
