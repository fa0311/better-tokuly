import { Link } from "@tanstack/react-router";
import { monthOf } from "@tokuly/core/format";
import { latenessText, momentDayLabel } from "@tokuly/core/moments";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { MonthGrid } from "#/components/ui/month-grid";
import { NotRead } from "#/components/ui/not-read";
import { Page } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { useMomentCalendar } from "./api";

/** The caller's own moments, a month at a time: only they ever see past days. */
export function MomentCalendarScreen({ open }: { open?: string }) {
  const { t, i18n } = useTranslation("moments");
  const today = useAccountToday();
  // `open` (`YYYY-MM`): the month the year's page sent the person to; never a month to come.
  const [month, setMonth] = useState(() =>
    open && open <= monthOf(today) ? open : monthOf(today),
  );
  const calendar = useMomentCalendar(month);
  const days = new Map(calendar.data?.days.map((day) => [day.date, day]));

  return (
    <Page title={t("calendar.title")} back={{ fallback: "/moments" }}>
      <p className="mb-3 text-sm font-bold text-ink-soft">{t("calendar.lead")}</p>
      <section className="sticker rounded-card bg-surface p-4">
        <MonthGrid
          month={month}
          onMonthChange={setMonth}
          today={today}
          lastMonth={monthOf(today)}
          testId="moment-calendar"
          day={(date) => {
            const day = days.get(date);
            if (!day) return undefined;
            return {
              link: { to: "/moments/$momentId", params: { momentId: day.momentId } },
              label: `${t("calendar.day", { date: momentDayLabel(date, i18n.language) })} (${latenessText(i18n, day.lateSeconds)})`,
              active: true,
              picture: pictureUrl(day.back, 56),
              color: day.back?.dominantColor,
              corner: Number(day.lateSeconds) <= 0 && <span className="text-[10px]">⚡</span>,
            };
          }}
        />
        {/* Its line is there for a month that is still being read. */}
        {calendar.isLoadingError && <NotRead query={calendar} compact />}
        <p
          className={cn(
            "mt-2 text-center text-xs font-black text-ink-soft",
            !calendar.data && "invisible",
          )}
          data-testid="moment-calendar-summary"
        >
          {t("calendar.summary", {
            posted: calendar.data?.postedCount ?? 0,
            onTime: calendar.data?.onTimeCount ?? 0,
          })}
        </p>
        {calendar.isLoading && <Held />}
        {calendar.data && calendar.data.days.length === 0 && <Nothing of="momentsMonth" />}
      </section>
      <div className="mt-3 flex justify-center">
        <Link to="/moments/year" data-testid="moment-year-link">
          <Button variant="secondary">{t("calendar.recap")}</Button>
        </Link>
      </div>
    </Page>
  );
}
