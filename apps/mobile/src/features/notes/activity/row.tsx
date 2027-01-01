import { feed, toMillis } from "@tokuly/api";
import { kindEmoji } from "@tokuly/core/feed";
import { dayHeading, formatDate, groupByDay } from "@tokuly/core/format";
import { Image } from "expo-image";
import { Globe, Lock, UsersRound } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Row, RowBlock } from "#/components/page";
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
    <RowBlock card>
      <Row
        testID={`activity-${activity.id}`}
        onPress={activity.path ? () => openPath(activity.path) : undefined}
        leads={Boolean(activity.path)}
        leading={<ActivityThumb activity={activity} />}
        title={activity.summary}
        twoLines
        below={
          <View className="mt-0.5 flex-row items-center gap-1.5">
            <Text className="text-xs font-bold text-ink-faint">
              {formatDate(i18n.language, when, "time")}
              {" · "}
              {activity.kindLabel}
            </Text>
            {showAudience && (
              <View className="flex-row items-center gap-0.5">
                <AudienceIcon
                  size={13}
                  color={hidden ? colors["word-coral"] : colors["ink-faint"]}
                />
                <Text className={`text-xs font-bold ${hidden ? "text-coral" : "text-ink-faint"}`}>
                  {hidden ? t("activity.audience.hidden") : t(`audience:who.${audience.key}.label`)}
                </Text>
              </View>
            )}
          </View>
        }
      >
        {trailing}
      </Row>
    </RowBlock>
  );
}

/** A row of a log drawn by day: the day's label, or an entry of it. */
export type ActivityListRow =
  { key: string; day: Date | undefined } | { key: string; activity: feed.Activity };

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
    <View className="px-1 pt-2.5">
      <Heading level={4}>
        {day
          ? dayHeading(day, i18n.language, {
              today: t("days.today"),
              yesterday: t("days.yesterday"),
            })
          : ""}
      </Heading>
    </View>
  );
}
