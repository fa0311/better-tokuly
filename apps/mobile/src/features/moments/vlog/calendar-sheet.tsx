import { type Month, monthGrid, monthOfDay, shiftMonth } from "@tokuly/core/history";
import { momentDayLabel } from "@tokuly/core/moments";
import { formatterLocale } from "@tokuly/i18n/language";
import { Image } from "expo-image";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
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
    <Sheet visible={visible} onClose={onClose} testID="vlog-calendar">
      <VlogCalendar {...calendar} />
    </Sheet>
  );
}

function VlogCalendar({ date, today, onChoose }: VlogCalendarProps) {
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const [month, setMonth] = useState<Month>(() => monthOfDay(date));
  const last = monthOfDay(today);
  const isLast = month.year === last.year && month.month === last.month;
  const calendar = useVlogCalendar(month);
  const days = new Map(calendar.data?.map((day) => [day.date, day]));
  const weeks = monthGrid(month);
  const locale = formatterLocale(i18n.language, Intl.DateTimeFormat);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  return (
    <View className="gap-1 px-4 pb-4">
      <View className="flex-row items-center">
        <Text accessibilityRole="header" className="flex-1 text-lg font-black text-ink">
          {new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }).format(
            new Date(month.year, month.month - 1, 1),
          )}
        </Text>
        <IconButton
          testID="vlog-calendar-previous"
          label={t("calendar.previous")}
          icon={<ChevronLeft size={22} color={colors.ink} />}
          onPress={() => setMonth(shiftMonth(month, -1))}
        />
        <IconButton
          testID="vlog-calendar-next"
          label={t("calendar.next")}
          disabled={isLast}
          icon={<ChevronRight size={22} color={isLast ? colors["ink-faint"] : colors.ink} />}
          onPress={() => setMonth(shiftMonth(month, 1))}
        />
      </View>
      <View className="flex-row">
        {Array.from({ length: 7 }, (_, index) => (
          <Text key={index} className="flex-1 text-center text-xs font-black text-ink-faint">
            {weekday.format(new Date(2023, 0, 1 + index))}
          </Text>
        ))}
      </View>
      {/* Six weeks for every month, so that the arrows stay where they are. */}
      {Array.from({ length: 6 }, (_, row) => (
        <View key={row} className="flex-row">
          {(weeks[row] ?? Array<null>(7).fill(null)).map((day, column) => {
            const vlogs = day ? days.get(day) : undefined;
            if (!day || !vlogs)
              return (
                <View
                  key={day ?? `pad:${column}`}
                  className="aspect-square flex-1 items-center justify-center"
                >
                  <Text className="text-sm font-bold text-ink-faint">
                    {day ? Number(day.slice(8)) : ""}
                  </Text>
                </View>
              );
            const poster = pictureUrl(vlogs.poster, 56);
            return (
              <View key={day} className="aspect-square flex-1 p-0.5">
                <Pressable
                  testID={`vlog-calendar-${day}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: day === date }}
                  accessibilityLabel={t("vlog.calendarDay", {
                    date: momentDayLabel(day, i18n.language),
                    count: vlogs.count,
                  })}
                  onPress={() => onChoose(day)}
                  className={`flex-1 items-center justify-center overflow-hidden rounded-xl border-2 ${
                    day === date ? "border-brand" : "border-transparent"
                  }`}
                  style={{ backgroundColor: vlogs.poster?.dominantColor || colors["surface-3"] }}
                >
                  {poster && (
                    <Image
                      source={{ uri: poster }}
                      contentFit="cover"
                      style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
                    />
                  )}
                  <View className="absolute inset-0 items-center justify-center bg-black/35">
                    <Text className="text-sm font-black text-white">{Number(day.slice(8))}</Text>
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}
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
