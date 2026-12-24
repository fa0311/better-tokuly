import { type Month, monthGrid, monthOfDay, shiftMonth } from "@tokuly/core/history";
import { momentDayLabel } from "@tokuly/core/moments";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { cn } from "#/lib/cn";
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
  const [month, setMonth] = useState<Month>(() => monthOfDay(date));
  const last = monthOfDay(today);
  const calendar = useVlogCalendar(month);
  const days = new Map(calendar.data?.map((day) => [day.date, day]));
  const weeks = monthGrid(month);
  return (
    <div data-testid="vlog-calendar">
      <div className="flex items-center gap-2">
        <h3 className="flex-1 text-lg font-black">
          {new Date(month.year, month.month - 1, 1).toLocaleDateString(i18n.language, {
            year: "numeric",
            month: "long",
          })}
        </h3>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("calendar.previous")}
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          <ChevronLeft className="size-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("calendar.next")}
          disabled={month.year === last.year && month.month === last.month}
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          <ChevronRight className="size-5" />
        </Button>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: 7 }, (_, index) => (
          <span key={index} className="pb-1 text-xs font-black text-ink-faint">
            {new Date(2023, 0, 1 + index).toLocaleDateString(i18n.language, { weekday: "narrow" })}
          </span>
        ))}
        {/* Six weeks for every month, so that the arrows stay where they are. */}
        {[...weeks, ...Array.from({ length: 6 - weeks.length }, () => Array(7).fill(null))]
          .flat()
          .map((day: string | null, index) => {
            const vlogs = day ? days.get(day) : undefined;
            if (!day || !vlogs)
              return (
                <span
                  key={day ?? `pad:${index}`}
                  className={cn(
                    "grid aspect-square place-items-center rounded-xl border-2 border-transparent text-sm font-bold text-ink-faint",
                    day === today && "border-dashed border-line",
                  )}
                >
                  {day && Number(day.slice(8))}
                </span>
              );
            const poster = pictureUrl(vlogs.poster, 56);
            return (
              <button
                key={day}
                type="button"
                onClick={() => onChoose(day)}
                aria-current={day === date ? "date" : undefined}
                aria-label={t("vlog.calendarDay", {
                  date: momentDayLabel(day, i18n.language),
                  count: vlogs.count,
                })}
                className={cn(
                  "pressable relative aspect-square overflow-hidden rounded-xl border-2 border-transparent bg-surface-3 text-sm font-black text-white",
                  day === date && "border-brand",
                )}
                style={{ backgroundColor: vlogs.poster?.dominantColor || undefined }}
                data-testid={`vlog-calendar-${day}`}
              >
                {poster && (
                  <img src={poster} alt="" className="absolute inset-0 size-full object-cover" />
                )}
                <span className="absolute inset-0 grid place-items-center bg-black/35">
                  {Number(day.slice(8))}
                </span>
              </button>
            );
          })}
      </div>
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
