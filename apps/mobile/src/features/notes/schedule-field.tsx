import { combine, timeOf, ymd } from "@tokuly/core/plans";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { PickerSheet } from "#/components/picker-sheet";
import { deviceZone } from "#/platform/device";

const MINUTE = 60_000;
const DAY = 86_400_000;
/** The server takes a note for 5 minutes from now up to 90 days ahead. */
const EARLIEST = 5 * MINUTE;
const LATEST = 90 * DAY;

/** The time first proposed: the next full hour that is at least half an hour away. */
export function proposedTime(now = Date.now()): number {
  const hour = 60 * MINUTE;
  return Math.ceil((now + 30 * MINUTE) / hour) * hour;
}

export const canSchedule = (at: number, now = Date.now()) =>
  at >= now + EARLIEST && at <= now + LATEST;

/** Choosing when a note goes out by itself, on the phone's clock. */
export function ScheduleField({
  value,
  onChange,
  onRemove,
}: {
  value: number;
  onChange(value: number): void;
  onRemove(): void;
}) {
  const { t, i18n } = useTranslation("notes");
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const zone = deviceZone();
  const at = new Date(value);
  const choose = (picked: Date) => {
    const next =
      picking === "time"
        ? combine(ymd(at, zone), timeOf(picked, zone), zone)
        : combine(ymd(picked, zone), timeOf(at, zone), zone);
    if (next) onChange(next.getTime());
  };
  const part = (mode: "date" | "time", label: string) => (
    <Pressable
      testID={`note-schedule-${mode}`}
      accessibilityRole="button"
      onPress={() => setPicking(mode)}
      className="h-11 justify-center rounded-control border-2 border-line bg-surface px-3 active:bg-surface-2"
    >
      <Text className="font-bold text-ink">{label}</Text>
    </Pressable>
  );
  return (
    <View
      testID="note-schedule"
      className="gap-2 rounded-2xl border-2 border-dashed border-line px-3 py-2"
    >
      <View className="flex-row items-center justify-between">
        <Text className="font-black text-ink">{t("compose.schedule.label")}</Text>
        <Pressable
          testID="note-schedule-remove"
          accessibilityRole="button"
          onPress={onRemove}
          className="min-h-11 justify-center px-2"
        >
          <Text className="text-sm font-black text-danger">{t("compose.schedule.cancel")}</Text>
        </Pressable>
      </View>
      <View className="flex-row flex-wrap gap-2">
        {part(
          "date",
          at.toLocaleDateString(i18n.language, {
            month: "short",
            day: "numeric",
            weekday: "short",
          }),
        )}
        {part("time", at.toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" }))}
      </View>
      {/* A time of today that has passed can still be picked. */}
      {!canSchedule(value) && (
        <Text accessibilityRole="alert" className="text-sm font-bold text-danger">
          {t("errors.INVALID_SCHEDULE")}
        </Text>
      )}
      <PickerSheet
        testID="note-schedule"
        visible={picking !== null}
        title={t("compose.schedule.label")}
        value={at}
        zone={zone}
        mode={picking ?? "date"}
        minimumDate={new Date(Date.now() + EARLIEST)}
        maximumDate={new Date(Date.now() + LATEST)}
        confirmLabel={t("common:actions.ok")}
        onSelect={choose}
        onClose={() => setPicking(null)}
      />
    </View>
  );
}
