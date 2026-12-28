import { monthOf } from "@tokuly/core/format";
import { momentDayLabel } from "@tokuly/core/moments";
import { useState } from "react";
import { Dialog } from "#/components/ui/dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { MonthGrid } from "#/components/ui/month-grid";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { useVlogCalendar } from "./api";

interface VlogCalendarProps {
  /** The day shown now, and the account's today: no day after it can be chosen. */
  date: string;
  today: string;
  onChoose(date: string): void;
}

/** The caller's own days with vlogs, a month at a time, to go to one of them. */
export function VlogCalendarDialog({
  open,
  onClose,
  ...calendar
}: VlogCalendarProps & { open: boolean; onClose(): void }) {
  const { t } = useTranslation("moments");
  return (
    <Dialog open={open} onOpenChange={onClose} title={t("vlog.calendar")}>
      {open && <VlogCalendar {...calendar} />}
    </Dialog>
  );
}

function VlogCalendar({ date, today, onChoose }: VlogCalendarProps) {
  const { t, i18n } = useTranslation("moments");
  const [month, setMonth] = useState(() => monthOf(date));
  const calendar = useVlogCalendar(month);
  const days = new Map(calendar.data?.map((day) => [day.date, day]));
  return (
    <div>
      <MonthGrid
        month={month}
        onMonthChange={setMonth}
        today={today}
        lastMonth={monthOf(today)}
        testId="vlog-calendar"
        day={(day) => {
          const vlogs = days.get(day);
          if (!vlogs) return undefined;
          return {
            label: t("vlog.calendarDay", {
              date: momentDayLabel(day, i18n.language),
              count: vlogs.count,
            }),
            onPick: () => onChoose(day),
            chosen: day === date,
            active: true,
            picture: pictureUrl(vlogs.poster, 56),
            color: vlogs.poster?.dominantColor,
          };
        }}
      />
      {calendar.isLoadingError && (
        <LoadFailed
          error={calendar.error}
          retry={() => void calendar.refetch()}
          namespace="moments"
        />
      )}
    </div>
  );
}
