import type { school } from "@tokuly/api";
import { formatMinute } from "@tokuly/core/format";
import {
  cellName,
  entryColor,
  type GridEntry,
  layoutWeekdays,
  type Slot,
  slotKey,
  slots,
  weekdayOf,
} from "@tokuly/core/school";
import { inkOn } from "@tokuly/core/theme";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { FitText } from "#/components/fit-text";
import { Skeleton } from "#/components/page";
import { useTheme } from "#/lib/theme";
import { NS, useAccountNow } from "./data";

/**
 * Weekdays across, periods down; today's weekday is marked. A slot shows its class in the
 * subject's colour, with its room; in a term with A/B weeks a slot can hold two, drawn as halves.
 */
export function WeekGrid({
  term,
  entries,
  highlightToday = true,
  onCell,
}: {
  term: school.Term;
  /** Unset: they are on their way, and the grid's own room is kept. */
  entries: school.TimetableEntry[] | undefined;
  /** Off for a term that is not the one in use: today is not in it. */
  highlightToday?: boolean;
  /** Makes the slots buttons; a friend's grid is only looked at. */
  onCell?(weekday: school.Weekday, period: number, slot: Slot | undefined): void;
}) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const { date: today } = useAccountNow(60_000);
  const todayWeekday = weekdayOf(today);
  const weekdays = layoutWeekdays(term.layout);
  const periods = term.layout?.periods ?? [];
  const bySlot = slots(entries ?? []);
  return (
    <View className="gap-1" testID={entries && "timetable-grid"}>
      <View className="flex-row gap-1">
        <View className="w-12" />
        {weekdays.map((weekday) => (
          <Text
            key={weekday}
            className={`flex-1 text-center text-xs font-black ${highlightToday && weekday === todayWeekday ? "text-brand" : "text-ink-soft"}`}
          >
            {t(`weekdays.short.${weekday}`)}
          </Text>
        ))}
      </View>
      {periods.map((period) => (
        <View key={period.number} className="h-16 flex-row gap-1">
          <View className="w-12 items-center justify-center">
            <FitText size={14} smallest={10} lines={3} className="text-center font-black text-ink">
              {period.label || String(period.number)}
            </FitText>
            <Text numberOfLines={1} className="text-[9px] text-ink-faint">
              {formatMinute(i18n.language, period.startMinute)}
            </Text>
          </View>
          {!entries ? (
            <View className="flex-1">
              <Skeleton className="h-16 w-full" />
            </View>
          ) : (
            weekdays.map((weekday) => {
              const slot = bySlot.get(slotKey(weekday, period.number));
              const label = t("timetable.slotLabel", {
                weekday: t(`weekdays.short.${weekday}`),
                period: period.number,
              });
              const inIt =
                slot?.every?.subject?.name ??
                [
                  slot?.a && `${t("timetable.weekA")} ${slot.a.subject?.name ?? ""}`,
                  slot?.b && `${t("timetable.weekB")} ${slot.b.subject?.name ?? ""}`,
                ]
                  .filter(Boolean)
                  .join(" / ");
              return (
                <Pressable
                  key={weekday}
                  // Today's column is named for what it is, so a test can paint it whatever the date.
                  testID={
                    weekday === todayWeekday
                      ? `timetable-today-${period.number}`
                      : `timetable-cell-${weekday}-${period.number}`
                  }
                  accessibilityRole={onCell ? "button" : undefined}
                  accessibilityLabel={`${label} ${inIt || t("timetable.emptySlot")}`}
                  disabled={!onCell}
                  onPress={() => onCell?.(weekday, period.number, slot)}
                  className={`flex-1 overflow-hidden rounded-xl border-2 ${highlightToday && weekday === todayWeekday ? "border-brand" : "border-line"}`}
                  style={{ backgroundColor: colors.surface }}
                >
                  <SlotContent slot={slot} />
                </Pressable>
              );
            })
          )}
        </View>
      ))}
    </View>
  );
}

function SlotContent({ slot }: { slot: Slot | undefined }) {
  if (slot?.every) return <ClassTile entry={slot.every} />;
  if (!slot?.a && !slot?.b) return null;
  return (
    <>
      <HalfTile entry={slot.a} mark="A" />
      <HalfTile entry={slot.b} mark="B" />
    </>
  );
}

function ClassTile({ entry }: { entry: GridEntry }) {
  const fill = entryColor(entry);
  const room = entry.room || entry.subject?.room;
  return (
    <View className="flex-1 items-center justify-center px-0.5" style={{ backgroundColor: fill }}>
      <Text
        numberOfLines={2}
        className="text-center text-[11px] font-black"
        style={{ color: inkOn(fill) }}
      >
        {cellName(entry.subject)}
      </Text>
      {room ? (
        <Text numberOfLines={1} className="text-[9px] font-bold" style={{ color: inkOn(fill) }}>
          {room}
        </Text>
      ) : null}
    </View>
  );
}

/** The class of week A or of week B, or that week's empty half. */
function HalfTile({ entry, mark }: { entry: GridEntry | undefined; mark: "A" | "B" }) {
  const { colors } = useTheme();
  const fill = entry ? entryColor(entry) : colors.surface;
  const ink = entry ? inkOn(fill) : colors["ink-faint"];
  return (
    <View className="flex-1 flex-row items-center gap-0.5 px-0.5" style={{ backgroundColor: fill }}>
      <Text className="text-[9px] font-black" style={{ color: ink }}>
        {mark}
      </Text>
      <Text numberOfLines={1} className="shrink text-[10px] font-black" style={{ color: ink }}>
        {entry ? cellName(entry.subject) : ""}
      </Text>
    </View>
  );
}
