import { listed } from "@tokuly/core/format";
import { useState } from "react";
import { MonthGrid } from "#/components/ui/month-grid";
import { useTranslation } from "#/lib/use-translation";
import { formatDay, monthOf, todayYmd } from "../dates";

/**
 * Candidate days picked on a month page: tap a day to add it, tap again to
 * take it out. Days that have passed cannot be chosen.
 */
export function DatePicker({
  value,
  onChange,
  taken,
}: {
  value: string[];
  onChange(days: string[]): void;
  /** Days that are candidates already (shown, not selectable). */
  taken?: string[];
}) {
  const { t, i18n } = useTranslation("plans");
  const today = todayYmd();
  const [month, setMonth] = useState(() => monthOf(value[0] ?? today));
  const picked = new Set(value);
  const existing = new Set(taken ?? []);
  return (
    <MonthGrid
      month={month}
      onMonthChange={setMonth}
      today={today}
      firstMonth={monthOf(today)}
      testId="poll-day-picker"
      day={(day) => {
        const chosen = picked.has(day);
        const already = existing.has(day);
        const name = formatDay(day, i18n.language);
        return {
          label: already ? listed(i18n.language, [name, t("poll.form.already")]) : name,
          onPick: () =>
            onChange(chosen ? value.filter((other) => other !== day) : [...value, day].sort()),
          chosen,
          disabled: day < today || already,
          className: chosen ? "bg-lime text-[#17122b]" : already ? "bg-surface-3" : undefined,
          mark: chosen && <span className="text-xs font-black">✓</span>,
        };
      }}
    />
  );
}
