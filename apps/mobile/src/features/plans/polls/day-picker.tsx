import { monthOf } from "@tokuly/core/format";
import { formatDay } from "@tokuly/core/plans";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { MonthGrid } from "#/components/month-grid";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

/**
 * Candidate days picked on a month page: a tap adds a day, another takes it
 * out. Days before `today` cannot be chosen, nor the days that are candidates
 * already (`taken`, shown greyed). It opens on the month of the first day
 * picked, or of the first one taken.
 */
export function DayPicker({
  value,
  today,
  taken = [],
  onChange,
}: {
  value: string[];
  today: string;
  taken?: string[];
  onChange(days: string[]): void;
}) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const [month, setMonth] = useState(() =>
    monthOf([...value, ...taken].filter((day) => day >= today).sort()[0] ?? today),
  );
  return (
    <MonthGrid
      testID="poll-day-picker"
      month={month}
      onMonthChange={setMonth}
      today={today}
      firstMonth={monthOf(today)}
      day={(day) => {
        const chosen = value.includes(day);
        const already = taken.includes(day);
        const name = formatDay(day, i18n.language, today);
        return {
          label: already ? `${name}、${t("poll.form.already")}` : name,
          onPress: () =>
            onChange(chosen ? value.filter((other) => other !== day) : [...value, day].sort()),
          chosen,
          disabled: day < today || already,
          paper: chosen ? colors.lime : already ? colors["surface-3"] : undefined,
          ink: chosen ? INK_ON_BRIGHT : undefined,
          mark: chosen && (
            <Text className="text-[10px] leading-3 font-black" style={{ color: INK_ON_BRIGHT }}>
              ✓
            </Text>
          ),
        };
      }}
    />
  );
}
