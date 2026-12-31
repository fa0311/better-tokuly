import { addMonths, formatMonth, monthGrid, monthOf, weekdayLabels } from "@tokuly/core/format";
import { Image, type ImageProps } from "expo-image";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { useTheme } from "#/lib/theme";

/** What one day of a month says and does; a day without one is its number alone. */
export interface MonthDay {
  /** The day's accessible name, e.g. "12月24日(火)、予定2件". */
  label: string;
  /** Where the day leads, or what a press of it does. */
  onPress?(): void;
  disabled?: boolean;
  /** The day is picked. */
  chosen?: boolean;
  /** Something happened or is on that day. */
  active?: boolean;
  /** A picture of the day behind its number, and the colour until it has loaded. */
  picture?: string;
  placeholder?: ImageProps["placeholder"];
  color?: string;
  /** The day's paper and the colour of its number, when it has no picture. */
  paper?: string;
  ink?: string;
  /** A mark at the foot of the cell: dots, a count, a tick. */
  mark?: ReactNode;
  /** A mark in the cell's upper corner: a small emoji. The number is beside it, so nothing wider. */
  corner?: ReactNode;
}

/**
 * The one month of every calendar, as the web's: its name between two arrows, the weekdays from
 * Sunday and six weeks of days, for every month, so that nothing under it moves from month to
 * month. The days of the neighbouring months are fainter. What a day shows and does is the
 * caller's (`day`).
 */
export function MonthGrid({
  month,
  onMonthChange,
  today,
  firstMonth,
  lastMonth,
  day: describe,
  testID,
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
  /** Of the month; that of a day that says something is `<testID>-<YYYY-MM-DD>`. */
  testID: string;
}) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  return (
    <View testID={testID}>
      <View className="flex-row items-center">
        <IconButton
          testID={`${testID}-previous`}
          label={t("month.previous")}
          disabled={Boolean(firstMonth && month <= firstMonth)}
          icon={<ChevronLeft size={20} color={colors.ink} />}
          onPress={() => onMonthChange(addMonths(month, -1))}
        />
        {/* Drawn by hand: the month, between its two arrows. */}
        <Text
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
          className="flex-1 text-center text-lg font-black text-ink"
        >
          {formatMonth(month, i18n.language)}
        </Text>
        <IconButton
          testID={`${testID}-next`}
          label={t("month.next")}
          disabled={Boolean(lastMonth && month >= lastMonth)}
          icon={<ChevronRight size={20} color={colors.ink} />}
          onPress={() => onMonthChange(addMonths(month, 1))}
        />
      </View>
      <View className="mt-1 flex-row">
        {weekdayLabels(i18n.language).map((weekday, index) => (
          <Text
            key={index}
            className={`flex-1 py-1 text-center text-xs font-black ${index === 0 ? "text-pink" : index === 6 ? "text-sky" : "text-ink-faint"}`}
          >
            {weekday}
          </Text>
        ))}
      </View>
      {monthGrid(month).map((week) => (
        <View key={week[0]} className="flex-row">
          {week.map((day) => {
            const inMonth = monthOf(day) === month;
            const said = describe(day, inMonth);
            return (
              <View key={day} className="aspect-square flex-1 p-0.5">
                <Day
                  number={Number(day.slice(8))}
                  inMonth={inMonth}
                  isToday={day === today}
                  testID={said && `${testID}-${day}`}
                  {...said}
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function Day({
  number,
  inMonth,
  isToday,
  testID,
  label,
  onPress,
  disabled = false,
  chosen = false,
  active = false,
  picture,
  placeholder,
  color,
  paper,
  ink,
  mark,
  corner,
}: Partial<MonthDay> & { number: number; inMonth: boolean; isToday: boolean; testID?: string }) {
  const { colors } = useTheme();
  const plain = onPress ? colors["ink-soft"] : colors["ink-faint"];
  return (
    <Pressable
      testID={testID}
      accessible={Boolean(label)}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={onPress ? { selected: chosen, disabled } : undefined}
      accessibilityLabel={label}
      disabled={!onPress || disabled}
      onPress={onPress}
      className={`flex-1 items-center justify-center overflow-hidden rounded-xl border-2 pb-1 ${disabled || !inMonth ? "opacity-40" : "active:opacity-70"}`}
      style={{
        backgroundColor: picture ? color || colors["surface-3"] : paper,
        borderColor: chosen ? colors.ink : isToday ? colors.brand : "transparent",
      }}
    >
      {picture && (
        <>
          <Image
            source={{ uri: picture }}
            placeholder={placeholder}
            contentFit="cover"
            style={StyleSheet.absoluteFill}
          />
          <View className="absolute inset-0 bg-black/55" />
        </>
      )}
      <Text
        className={`text-sm ${active ? "font-black" : "font-bold"}`}
        style={{ color: picture ? "#ffffff" : (ink ?? (active ? colors.ink : plain)) }}
      >
        {number}
      </Text>
      {mark && (
        <View className="absolute inset-x-0 bottom-px flex-row items-center justify-center gap-0.5">
          {mark}
        </View>
      )}
      {corner && <View className="absolute top-0.5 right-0.5">{corner}</View>}
    </Pressable>
  );
}
