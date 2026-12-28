import { plans, toDate } from "@tokuly/api";
import { calendarKindOf, entryTitle, formatTime } from "@tokuly/core/plans";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { openPath } from "#/features/history/open";
import { usePlanZone } from "#/features/plans/data";
import { RsvpChip } from "#/features/plans/parts";
import { sticker, useTheme } from "#/lib/theme";

/** A plan of a day gone by, which opens the plan. */
export function PlanRow({ entry }: { entry: plans.CalendarEntry }) {
  const { t, i18n } = useTranslation("lookback");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const start = toDate(entry.startAt);
  return (
    <Pressable
      testID={`lookback-plan-${entry.refId}`}
      accessibilityRole="button"
      onPress={() => openPath(entry.path)}
      className="flex-row items-center gap-3 rounded-card bg-surface p-3"
      style={sticker(colors, "sm")}
    >
      <View className="size-12 items-center justify-center rounded-2xl bg-surface-2">
        <Text className="text-2xl leading-8">{entry.emoji || calendarKindOf(entry).emoji}</Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-black text-ink">
          {entryTitle(entry, i18n.language)}
        </Text>
        <Text className="text-sm font-bold text-ink-soft">
          {start ? formatTime(start, i18n.language, zone) : t("day.allDay")}
        </Text>
      </View>
      {entry.rsvp !== plans.Rsvp.UNSPECIFIED && <RsvpChip rsvp={entry.rsvp} />}
      <ChevronRight size={16} color={colors["ink-faint"]} />
    </Pressable>
  );
}
