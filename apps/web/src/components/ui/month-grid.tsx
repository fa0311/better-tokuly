import { Link, type LinkProps } from "@tanstack/react-router";
import { addMonths, formatMonth, monthGrid, monthOf, weekdayLabels } from "@tokuly/core/format";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** What one day of a month says and does; a day without one is its number alone. */
export interface MonthDay {
  /** The day's accessible name, e.g. "12月24日(火)、予定2件". */
  label: string;
  /** Where the day leads, or what a press of it does. */
  link?: Pick<LinkProps, "to" | "params">;
  onPick?(): void;
  disabled?: boolean;
  /** The day is picked (`aria-pressed`). */
  chosen?: boolean;
  /** Something happened or is on that day. */
  active?: boolean;
  /** A picture of the day behind its number, and the colour until it has loaded. */
  picture?: string;
  color?: string;
  /** The day's colours, when it has no picture. */
  className?: string;
  /** A mark at the foot of the cell: dots, a count, a tick, an emoji. */
  mark?: ReactNode;
  /** A mark in the cell's upper corner: a small emoji. The number is beside it, so nothing wider. */
  corner?: ReactNode;
}

/**
 * The one month of every calendar: its name between two arrows, the weekdays from Sunday and six
 * weeks of days, for every month, so that nothing under it moves from month to month. The days
 * of the neighbouring months are fainter. What a day shows and does is the caller's (`day`).
 */
export function MonthGrid({
  month,
  onMonthChange,
  today,
  firstMonth,
  lastMonth,
  day: describe,
  busy,
  testId,
}: {
  /** `YYYY-MM`. */
  month: string;
  onMonthChange(month: string): void;
  /** The account's today (`YYYY-MM-DD`), outlined. */
  today: string;
  /** The first and the last month that can be shown. */
  firstMonth?: string;
  lastMonth?: string;
  day(day: string, inMonth: boolean): MonthDay | undefined;
  /** The days are still being read. */
  busy?: boolean;
  /** Of the month; that of a day that says something is `<testId>-<YYYY-MM-DD>`. */
  testId?: string;
}) {
  const { t, i18n } = useTranslation();
  const arrow =
    "grid size-10 place-items-center rounded-full hover:bg-surface-2 disabled:opacity-30";
  return (
    <div data-testid={testId} aria-busy={busy}>
      <div className="mb-2 flex items-center gap-1">
        <button
          type="button"
          aria-label={t("month.previous")}
          disabled={Boolean(firstMonth && month <= firstMonth)}
          onClick={() => onMonthChange(addMonths(month, -1))}
          className={arrow}
        >
          <ChevronLeft className="size-5" />
        </button>
        {/* Drawn by hand: the month, between its two arrows. */}
        <h2 className="min-w-0 flex-1 text-center text-lg font-black" aria-live="polite">
          {formatMonth(month, i18n.language)}
        </h2>
        <button
          type="button"
          aria-label={t("month.next")}
          disabled={Boolean(lastMonth && month >= lastMonth)}
          onClick={() => onMonthChange(addMonths(month, 1))}
          className={arrow}
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div
        className="grid grid-cols-7 gap-1 text-center text-xs font-black text-ink-faint"
        aria-hidden
      >
        {weekdayLabels(i18n.language).map((label, index) => (
          <span
            key={index}
            className={cn("py-1", index === 0 && "text-pink", index === 6 && "text-sky")}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {monthGrid(month)
          .flat()
          .map((day) => {
            const inMonth = monthOf(day) === month;
            const said = describe(day, inMonth);
            return (
              <Day
                key={day}
                day={day}
                inMonth={inMonth}
                isToday={day === today}
                testId={said && testId && `${testId}-${day}`}
                {...said}
              />
            );
          })}
      </div>
    </div>
  );
}

function Day({
  day,
  inMonth,
  isToday,
  testId,
  label,
  link,
  onPick,
  disabled,
  chosen,
  active,
  picture,
  color,
  className,
  mark,
  corner,
}: Partial<MonthDay> & { day: string; inMonth: boolean; isToday: boolean; testId?: string }) {
  const pressable = Boolean(link || onPick);
  const shared = {
    "aria-label": label,
    "aria-current": isToday ? ("date" as const) : undefined,
    "data-active": active || undefined,
    "data-testid": testId,
    style: color ? { backgroundColor: color } : undefined,
    className: cn(
      "relative grid aspect-square min-w-0 place-items-center overflow-hidden rounded-xl border-2 border-transparent pb-1 text-sm font-bold transition-colors disabled:opacity-30",
      pressable ? "text-ink-soft" : "text-ink-faint",
      !inMonth && "opacity-40",
      pressable && !picture && !chosen && "hover:bg-surface-2",
      active && "font-black text-ink",
      className,
      picture && "bg-surface-3 text-white",
      isToday && "border-brand",
      chosen && "border-ink shadow-pop-sm",
    ),
  };
  const face = (
    <>
      {picture && (
        <>
          <img
            src={picture}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
          <span className="absolute inset-0 bg-black/55" />
        </>
      )}
      <span className="relative leading-none">{Number(day.slice(8))}</span>
      {mark && (
        <span
          className="absolute inset-x-0.5 bottom-px flex items-center justify-center gap-0.5 leading-none"
          aria-hidden
        >
          {mark}
        </span>
      )}
      {corner && (
        <span className="absolute top-0.5 right-0.5 leading-none" aria-hidden>
          {corner}
        </span>
      )}
    </>
  );
  if (link)
    return (
      <Link {...link} {...shared}>
        {face}
      </Link>
    );
  if (onPick)
    return (
      <button
        type="button"
        {...shared}
        aria-pressed={chosen ?? false}
        disabled={disabled}
        onClick={onPick}
      >
        {face}
      </button>
    );
  return <span {...shared}>{face}</span>;
}
