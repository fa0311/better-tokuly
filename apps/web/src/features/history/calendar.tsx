import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { geo } from "@tokuly/api";
import { monthOf } from "@tokuly/core/format";
import { historyQueries, parseDay } from "@tokuly/core/history";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { MonthGrid } from "#/components/ui/month-grid";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { GazetteerCredit } from "#/features/places";
import { useFormatDistance } from "#/features/settings/preferences";
import { useAccountTimeZone, useAccountToday } from "#/lib/account-time";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { historyClient } from "./api";

/** The month at a glance: active days stand out, and each leads to its diary page. */
export function HistoryCalendar() {
  const formatDistance = useFormatDistance();
  const { t, i18n } = useTranslation("history");
  // The account's calendar: its "today" and its months, wherever the device is.
  const timeZone = useAccountTimeZone();
  const today = useAccountToday();
  const [month, setMonth] = useState(() => monthOf(today));
  const isCurrent = month === monthOf(today);

  const read = useQuery(historyQueries.month(historyClient, month, timeZone));
  const days = new Map((read.data?.days ?? []).map((day) => [day.date, day]));
  const active = [...days.values()].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
      <section className="sticker rounded-card bg-surface p-4">
        <MonthGrid
          month={month}
          onMonthChange={setMonth}
          today={today}
          lastMonth={monthOf(today)}
          busy={read.isPending}
          testId="history-calendar"
          day={(date, inMonth) => {
            // The neighbouring months are not read here: their days say nothing.
            if (!inMonth || date > today) return undefined;
            const day = days.get(date);
            const name = parseDay(date)!.toLocaleDateString(i18n.language, {
              month: "long",
              day: "numeric",
            });
            return {
              link: { to: "/lookback/$date", params: { date } },
              label: day
                ? t("calendar.activeDay", {
                    date: name,
                    distance: formatDistance(day.distanceMeters),
                    count: day.visitCount,
                  })
                : name,
              active: Boolean(day),
              picture: pictureUrl(day?.thumbnail, 64),
              className:
                day &&
                (day.newCellCount > 0
                  ? "bg-lime text-[#17122b]"
                  : "bg-brand-soft text-brand-strong"),
              corner: day?.hasMemo && <span className="text-[9px]">📝</span>,
            };
          }}
        />
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-ink-soft">
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded border-2 border-ink bg-lime" aria-hidden />
            {t("calendar.legendNew")}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded border-2 border-ink bg-brand-soft" aria-hidden />
            {t("calendar.legendActive")}
          </li>
          <li>📝 {t("calendar.legendMemo")}</li>
        </ul>
      </section>

      <section aria-label={t("calendar.days")}>
        {notRead(read) ? (
          <NotRead
            query={read}
            loading={
              <div className="flex flex-col gap-3">
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
              </div>
            }
          />
        ) : active.length === 0 ? (
          isCurrent ? (
            <Nothing of="history" />
          ) : (
            <EmptyState emoji="🍃" title={t("calendar.emptyMonth")} />
          )
        ) : (
          <>
            <MonthTotals days={active} />
            <ul className="mt-3 flex flex-col gap-3">
              {active.map((day) => (
                <li key={day.date}>
                  <DayRow day={day} />
                </li>
              ))}
            </ul>
            <GazetteerCredit className="mt-4 text-center" />
          </>
        )}
      </section>
    </div>
  );
}

function MonthTotals({ days }: { days: geo.DaySummary[] }) {
  const formatDistance = useFormatDistance();
  const { t } = useTranslation("history");
  const distance = days.reduce((sum, day) => sum + day.distanceMeters, 0);
  const visits = days.reduce((sum, day) => sum + day.visitCount, 0);
  const cells = days.reduce((sum, day) => sum + day.newCellCount, 0);
  return (
    <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
      {t("calendar.totals", { days: days.length, distance: formatDistance(distance), visits })}
      {cells > 0 && ` ${t("calendar.totalsCells", { count: cells })}`}
    </p>
  );
}

function DayRow({ day }: { day: geo.DaySummary }) {
  const formatDistance = useFormatDistance();
  const { t, i18n } = useTranslation("history");
  const date = parseDay(day.date);
  return (
    <Link
      to="/lookback/$date"
      params={{ date: day.date }}
      className="pressable sticker flex items-center gap-3 rounded-card bg-surface p-3"
    >
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sun text-center leading-none text-[#17122b]">
        <span>
          <span className="block text-xl font-black">{date?.getDate()}</span>
          <span className="block text-[10px] font-black">
            {date?.toLocaleDateString(i18n.language, { weekday: "short" })}
          </span>
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-black">
          {day.topLocality || t("calendar.somewhere")}
        </span>
        <span className="block truncate text-sm text-ink-soft">
          {formatDistance(day.distanceMeters)}・{t("day.visits", { count: day.visitCount })}
          {day.newCellCount > 0 && `・${t("day.newCells", { count: day.newCellCount })}`}
        </span>
      </span>
      {day.thumbnail?.url ? (
        <img
          src={pictureUrl(day.thumbnail, 48)}
          alt=""
          className="size-12 shrink-0 rounded-xl object-cover"
        />
      ) : (
        day.hasMemo && (
          <span className="shrink-0 text-xl" title={t("calendar.legendMemo")}>
            📝
          </span>
        )
      )}
      <ChevronRight className="size-5 shrink-0 text-ink-faint" />
    </Link>
  );
}
