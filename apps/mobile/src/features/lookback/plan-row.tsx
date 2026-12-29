import { plans, toDate } from "@tokuly/api";
import { calendarKindOf, entryTitle, formatTime } from "@tokuly/core/plans";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Row } from "#/components/page";
import { openPath } from "#/features/history/open";
import { usePlanZone } from "#/features/plans/data";
import { RsvpChip } from "#/features/plans/parts";

/** A plan of a day gone by, which opens the plan. */
export function PlanRow({ entry }: { entry: plans.CalendarEntry }) {
  const { t, i18n } = useTranslation("lookback");
  const zone = usePlanZone();
  const start = toDate(entry.startAt);
  return (
    <Row
      card
      testID={`lookback-plan-${entry.refId}`}
      onPress={() => openPath(entry.path)}
      leading={
        <View className="size-12 items-center justify-center rounded-2xl bg-surface-2">
          <Text className="text-2xl leading-8">{entry.emoji || calendarKindOf(entry).emoji}</Text>
        </View>
      }
      title={entryTitle(entry, i18n.language)}
      note={start ? formatTime(start, i18n.language, zone) : t("day.allDay")}
      trailing={entry.rsvp !== plans.Rsvp.UNSPECIFIED && <RsvpChip rsvp={entry.rsvp} />}
    />
  );
}
