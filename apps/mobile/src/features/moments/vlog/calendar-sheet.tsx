import { monthOf } from "@tokuly/core/format";
import { momentDayLabel } from "@tokuly/core/moments";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { MonthGrid } from "#/components/month-grid";
import { LoadFailed } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { useVlogCalendar } from "./data";

interface VlogCalendarProps {
  /** The day shown now, and the account's today: no day after it can be chosen. */
  date: string;
  today: string;
  onChoose(date: string): void;
}

/** The caller's own days with vlogs, a month at a time, to go to one of them; as the web's. */
export function VlogCalendarSheet({
  visible,
  onClose,
  ...calendar
}: VlogCalendarProps & { visible: boolean; onClose(): void }) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="vlog-calendar-sheet">
      <VlogCalendar {...calendar} />
    </Sheet>
  );
}

function VlogCalendar({ date, today, onChoose }: VlogCalendarProps) {
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const [month, setMonth] = useState(() => monthOf(date));
  const calendar = useVlogCalendar(month);
  const days = new Map(calendar.data?.map((day) => [day.date, day]));
  return (
    <View className="gap-1 px-4 pb-4">
      <MonthGrid
        testID="vlog-calendar"
        month={month}
        onMonthChange={setMonth}
        today={today}
        lastMonth={monthOf(today)}
        day={(day) => {
          const vlogs = days.get(day);
          if (!vlogs) return undefined;
          return {
            label: t("vlog.calendarDay", {
              date: momentDayLabel(day, i18n.language),
              count: vlogs.count,
            }),
            onPress: () => onChoose(day),
            chosen: day === date,
            active: true,
            picture: pictureUrl(vlogs.poster, 56),
            paper: vlogs.poster?.dominantColor || colors["surface-3"],
            color: vlogs.poster?.dominantColor,
          };
        }}
      />
      {calendar.isLoadingError && (
        <LoadFailed
          error={calendar.error}
          namespace="moments"
          retry={() => void calendar.refetch()}
        />
      )}
    </View>
  );
}
