import { useQueries } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { moments } from "@tokuly/api";
import { parseDay } from "@tokuly/core/format";
import type { RecapPeriod } from "@tokuly/core/lookback";
import { momentQueries, spreadDays } from "@tokuly/core/moments";
import { NotRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { momentClient } from "./api";

/**
 * One's moments of a month or a year: how many days they were shared, how many on time, and the
 * pictures themselves, by the day or by the month. Reads the months the calendar reads, under the
 * same keys, so a month looked at there is not fetched again.
 */
export function MomentsRecap({ period }: { period: RecapPeriod }) {
  const { t } = useTranslation("moments");
  const [yearNow, monthNow] = useAccountToday().split("-").map(Number) as [number, number];
  const { year, month } = period;
  const elapsed = year < yearNow ? 12 : year === yearNow ? monthNow : 0;
  const asked = month ? [month] : Array.from({ length: elapsed }, (_, index) => index + 1);
  const months = useQueries({
    queries: asked.map((one) => ({
      ...momentQueries.calendar(momentClient, year, one),
      staleTime: 60_000,
    })),
  });
  const loaded = months.flatMap(({ data }) => (data ? [data] : []));
  const ready = loaded.length === asked.length;
  const sum = (of: (month: moments.GetCalendarResponse) => number) =>
    ready ? loaded.reduce((total, one) => total + of(one), 0) : undefined;
  const posted = sum((one) => one.postedCount);

  return (
    <div data-testid="recap-moments">
      <dl
        className={cn(
          "sticker grid gap-2 rounded-card bg-surface p-4 text-center",
          month ? "grid-cols-2" : "grid-cols-3",
        )}
      >
        <Stat label={t("recap.posted")} value={posted} testId="recap-posted" />
        <Stat
          label={t("recap.onTime")}
          value={sum((one) => one.onTimeCount)}
          testId="recap-on-time"
        />
        {!month && (
          <Stat
            label={t("recap.activeMonths")}
            value={sum((one) => Number(one.postedCount > 0))}
            testId="recap-active-months"
          />
        )}
      </dl>
      {months.some((one) => one.isLoadingError) ? (
        <NotRead query={months} namespace="moments" />
      ) : (
        <>
          {posted === 0 && <Nothing of={month ? "momentsMonth" : "momentsYear"} />}
          <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {month
              ? [...(loaded[0]?.days ?? [])]
                  .sort((left, right) => left.date.localeCompare(right.date))
                  .map((day) => <DayTile key={day.date} day={day} />)
              : Array.from({ length: 12 }, (_, index) => (
                  <MonthTile
                    key={index}
                    year={year}
                    month={index + 1}
                    available={index < elapsed}
                    data={months[index]?.data}
                  />
                ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** A day of the month by its picture; it opens the day. */
function DayTile({ day }: { day: moments.CalendarDay }) {
  const { i18n } = useTranslation("moments");
  const name = parseDay(day.date)?.toLocaleDateString(i18n.language, {
    month: "long",
    day: "numeric",
  });
  return (
    <li>
      <Link
        to="/lookback/$date"
        params={{ date: day.date }}
        aria-label={name}
        data-testid="recap-moment-day"
        className="pressable sticker relative block aspect-square overflow-hidden rounded-card bg-surface-3"
        style={{ background: day.back?.dominantColor || undefined }}
      >
        {day.back?.url && (
          <img
            src={pictureUrl(day.back, 160)}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/60 px-2 text-xs font-black text-white">
          {Number(day.date.slice(-2))}
        </span>
      </Link>
    </li>
  );
}

function Stat({ label, value, testId }: { label: string; value?: number; testId: string }) {
  return (
    <div className="min-w-0 rounded-xl bg-surface-2 p-3">
      <dd className="text-xl font-black" data-testid={testId}>
        {value ?? "—"}
      </dd>
      <dt className="truncate text-xs font-bold text-ink-soft">{label}</dt>
    </div>
  );
}

function MonthTile({
  year,
  month,
  available,
  data,
}: {
  year: number;
  month: number;
  available: boolean;
  data?: moments.GetCalendarResponse;
}) {
  const { t, i18n } = useTranslation("moments");
  const name = new Date(year, month - 1, 1).toLocaleDateString(i18n.language, { month: "long" });
  const head = (
    <span className="flex items-center justify-between gap-1">
      <span className="min-w-0 truncate text-xs font-black">{name}</span>
      <span className="text-[10px] font-bold text-ink-soft">
        {available ? (data?.postedCount ?? "—") : t("recap.soon")}
      </span>
    </span>
  );
  const frame = "sticker flex aspect-square flex-col gap-1.5 rounded-card bg-surface p-2";
  if (!available)
    return (
      <li>
        <div className={cn(frame, "opacity-40")}>{head}</div>
      </li>
    );
  return (
    <li>
      <Link
        to="/lookback"
        search={{ kind: "moment", month: `${year}-${String(month).padStart(2, "0")}` }}
        aria-label={
          data
            ? t("recap.monthSummary", {
                month: name,
                posted: data.postedCount,
                onTime: data.onTimeCount,
              })
            : t("recap.loadingMonth", { month: name })
        }
        className={cn(frame, "pressable")}
        data-testid="recap-moment-month"
      >
        {head}
        {data ? (
          <span className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-1">
            {spreadDays(data.days, 4).map((day) => (
              <span
                key={day.date}
                className="relative overflow-hidden rounded-md bg-surface-3"
                style={{ background: day.back?.dominantColor || undefined }}
              >
                {day.back?.url && (
                  <img
                    src={pictureUrl(day.back, 56)}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover"
                  />
                )}
              </span>
            ))}
          </span>
        ) : (
          <Skeleton className="min-h-0 flex-1 rounded-md" />
        )}
      </Link>
    </li>
  );
}
