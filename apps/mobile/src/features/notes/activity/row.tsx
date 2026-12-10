import { feed, toMillis } from "@tokuly/api";
import { dayLabel, kindEmoji } from "@tokuly/core/feed";
import { groupByDay } from "@tokuly/core/format";
import { Image } from "expo-image";
import { ChevronRight, Globe, Lock, UsersRound } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { openPath } from "#/features/history/open";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";

const AUDIENCE: Record<feed.ActivityAudience, { key: string; Icon: typeof Globe }> = {
  [feed.ActivityAudience.UNSPECIFIED]: { key: "private", Icon: Lock },
  [feed.ActivityAudience.PRIVATE]: { key: "private", Icon: Lock },
  [feed.ActivityAudience.FRIENDS]: { key: "friends", Icon: UsersRound },
  [feed.ActivityAudience.PUBLIC]: { key: "public", Icon: Globe },
};

/** The picture of an activity, else the emoji of its kind. */
export function ActivityThumb({ activity, size = 44 }: { activity: feed.Activity; size?: number }) {
  const uri = mediaUrl(activity.imageUrl);
  return uri ? (
    <Image
      source={uri}
      style={{ width: size, height: size, borderRadius: 12 }}
      contentFit="cover"
    />
  ) : (
    <View
      style={{ width: size, height: size }}
      className="items-center justify-center rounded-xl bg-surface-2"
    >
      <Text className="text-xl">{kindEmoji(activity.kind)}</Text>
    </View>
  );
}

/**
 * One entry of an activity log (the viewer's own, or a profile's), as the
 * web's: the time, what happened, who may see it, and a way to the thing.
 */
export function ActivityRow({
  activity,
  showAudience,
  trailing,
}: {
  activity: feed.Activity;
  /** Say who may see the entry (the viewer's own log). */
  showAudience?: boolean;
  trailing?: ReactNode;
}) {
  const { t, i18n } = useTranslation("notes");
  const { colors } = useTheme();
  const when = new Date(toMillis(activity.occurredAt));
  const audience = AUDIENCE[activity.audience] ?? AUDIENCE[feed.ActivityAudience.PRIVATE];
  const hidden = activity.hiddenFromOthers;
  const AudienceIcon = hidden ? Lock : audience.Icon;
  return (
    <View
      testID={`activity-${activity.id}`}
      className="flex-row items-center gap-1 rounded-2xl bg-surface pr-1"
    >
      <Pressable
        accessibilityRole={activity.path ? "link" : undefined}
        disabled={!activity.path}
        onPress={() => openPath(activity.path)}
        className="min-w-0 flex-1 flex-row items-center gap-3 rounded-2xl px-3 py-2.5"
      >
        <ActivityThumb activity={activity} />
        <View className="min-w-0 flex-1">
          <Text numberOfLines={2} className="text-[15px] font-bold leading-snug text-ink">
            {activity.summary}
          </Text>
          <View className="mt-0.5 flex-row items-center gap-1.5">
            <Text className="text-xs font-bold text-ink-faint">
              {when.toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" })}
              {" · "}
              {activity.kindLabel}
            </Text>
            {showAudience && (
              <View className="flex-row items-center gap-0.5">
                <AudienceIcon size={13} color={hidden ? colors.coral : colors["ink-faint"]} />
                <Text className={`text-xs font-bold ${hidden ? "text-coral" : "text-ink-faint"}`}>
                  {hidden ? t("activity.audience.hidden") : t(`activity.audience.${audience.key}`)}
                </Text>
              </View>
            )}
          </View>
        </View>
        {activity.path ? <ChevronRight size={18} color={colors["ink-faint"]} /> : null}
      </Pressable>
      {trailing}
    </View>
  );
}

/** A row of a log drawn by day: the day's label, or an entry of it. */
export type ActivityListRow =
  | { key: string; day: Date | undefined }
  | { key: string; activity: feed.Activity };

/** A newest-first log as the rows of a list: each day's label, then its entries. */
export function activityRows(activities: readonly feed.Activity[]): ActivityListRow[] {
  return groupByDay(activities, (activity) =>
    activity.occurredAt ? new Date(toMillis(activity.occurredAt)) : undefined,
  ).flatMap((day) => [
    { key: `day:${day.day}`, day: day.date },
    ...day.items.map((activity) => ({ key: activity.id, activity })),
  ]);
}

/** The label over a day of a log. */
export function ActivityDayLabel({ day }: { day: Date | undefined }) {
  const { t, i18n } = useTranslation("notes");
  return (
    <Text accessibilityRole="header" className="px-1 pt-2.5 text-sm font-black text-ink-soft">
      {day
        ? dayLabel(day, i18n.language, { today: t("days.today"), yesterday: t("days.yesterday") })
        : ""}
    </Text>
  );
}

/** A log by day, newest first, inside a page that scrolls as a whole (a profile's tab). */
export function ActivityDays({
  activities,
  row,
}: {
  activities: readonly feed.Activity[];
  row(activity: feed.Activity): ReactNode;
}) {
  return (
    <View className="gap-1.5">
      {activityRows(activities).map((each) =>
        "activity" in each ? (
          <View key={each.key}>{row(each.activity)}</View>
        ) : (
          <ActivityDayLabel key={each.key} day={each.day} />
        ),
      )}
    </View>
  );
}
