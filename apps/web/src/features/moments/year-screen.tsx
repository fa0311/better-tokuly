import { useQueries } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type moments, toDate } from "@tokuly/api";
import { momentQueries } from "@tokuly/core/moments";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { LoadFailed } from "#/components/ui/load-failed";
import { Page, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { pictureUrl } from "#/lib/picture";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { momentClient } from "./api";

/**
 * The caller's own year of moments: how many days they shared, how many on
 * time, and each month as a tile of a few of its pictures that opens the
 * month in the calendar. Reads the months the calendar reads, under the same
 * keys, so a month looked at there is not fetched again.
 */
export function MomentYearScreen() {
  const { t, i18n } = useTranslation("moments");
  const today = useAccountToday();
  const [yearNow, monthNow] = today.split("-").map(Number) as [number, number];
  const firstYear = Math.min(toDate(useMe()?.createdAt)?.getFullYear() ?? yearNow, yearNow);
  const [year, setYear] = useState(yearNow);
  const monthCount = year < yearNow ? 12 : monthNow;
  const months = useQueries({
    queries: Array.from({ length: monthCount }, (_, index) => ({
      ...momentQueries.calendar(momentClient, year, index + 1),
      staleTime: 60_000,
    })),
  });
  const failed = months.find((month) => month.isLoadingError);
  const ready = months.every((month) => month.data !== undefined);
  const loaded = months.flatMap((month) => (month.data ? [month.data] : []));
  const posted = ready ? loaded.reduce((sum, month) => sum + month.postedCount, 0) : undefined;
  const onTime = ready ? loaded.reduce((sum, month) => sum + month.onTimeCount, 0) : undefined;
  const active = ready ? loaded.filter((month) => month.postedCount > 0).length : undefined;

  return (
    <Page title={t("recap.title")} back={{ fallback: "/moments/calendar" }}>
      <section className="sticker rounded-card bg-surface p-4" data-testid="moment-year">
        <div className="flex items-center gap-2">
          <h2 className="flex-1 text-lg font-black" aria-live="polite">
            {new Date(year, 0, 1).toLocaleDateString(i18n.language, { year: "numeric" })}
          </h2>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("recap.previousYear")}
            disabled={year <= firstYear}
            onClick={() => setYear(year - 1)}
          >
            <ChevronLeft className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("recap.nextYear")}
            disabled={year >= yearNow}
            onClick={() => setYear(year + 1)}
          >
            <ChevronRight className="size-5" />
          </Button>
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Stat label={t("recap.posted")} value={posted} testId="moment-year-posted" />
          <Stat label={t("recap.onTime")} value={onTime} testId="moment-year-on-time" />
          <Stat label={t("recap.activeMonths")} value={active} testId="moment-year-months" />
        </dl>
      </section>

      {failed ? (
        <LoadFailed
          error={failed.error}
          retry={() => {
            for (const month of months) if (readFailed(month)) void month.refetch();
          }}
          namespace="moments"
        />
      ) : (
        <>
          {posted === 0 && <Nothing of="momentsYear" />}
          <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Array.from({ length: 12 }, (_, index) => (
              <MonthTile
                key={index}
                year={year}
                month={index + 1}
                available={index < monthCount}
                data={months[index]?.data}
              />
            ))}
          </ul>
        </>
      )}
    </Page>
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
        to="/moments/calendar"
        search={{ month: `${year}-${String(month).padStart(2, "0")}` }}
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
        data-testid="moment-year-month"
      >
        {head}
        {data ? (
          <span className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-1">
            {sample(data.days, 4).map((day) => (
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

/** Up to `count` days spread evenly over the month, first and last included. */
export function sample<T extends { date: string }>(days: readonly T[], count: number): T[] {
  const ordered = [...days].sort((left, right) => left.date.localeCompare(right.date));
  if (ordered.length <= count) return ordered;
  return Array.from(
    { length: count },
    (_, index) => ordered[Math.round((index * (ordered.length - 1)) / (count - 1))] as T,
  );
}
