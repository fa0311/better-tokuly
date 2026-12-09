import { feed, toMillis } from "@tokuly/api";
import { groupByDay } from "@tokuly/core/wallet";
import { Image } from "expo-image";
import { ChevronRight, Globe, Lock, UsersRound } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { openPath } from "#/features/history/open";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";

/** The emoji that leads an activity, by what kind of thing happened (as the web's). */
const KIND_EMOJI: [prefix: string, emoji: string][] = [
  ["social.bumped", "👊"],
  ["social.friend_added", "🤝"],
  ["account.joined", "🎉"],
  ["geo.new_region", "🗺️"],
  ["note", "📝"],
  ["story", "📸"],
  ["video", "🎬"],
  ["short", "⚡"],
  ["live", "🔴"],
  ["clip", "✂️"],
  ["playlist", "🎶"],
  ["channel", "📺"],
  ["stamp", "🧸"],
  ["chat", "💬"],
  ["wallet", "🪙"],
  ["geo", "📍"],
  ["social", "💜"],
  ["account", "🙋"],
];

export function kindEmoji(kind: string): string {
  return (
    KIND_EMOJI.find(([prefix]) => kind === prefix || kind.startsWith(`${prefix}.`))?.[1] ?? "✨"
  );
}

/** "今日" / "昨日" / "11月20日(金)", with the year once it is not this one. */
export function dayLabel(
  date: Date,
  language: string,
  t: (key: "days.today" | "days.yesterday") => string,
  now = new Date(),
): string {
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(date, now)) return t("days.today");
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (same(date, yesterday)) return t("days.yesterday");
  return date.toLocaleDateString(
    language,
    date.getFullYear() === now.getFullYear()
      ? { month: "long", day: "numeric", weekday: "short" }
      : { year: "numeric", month: "long", day: "numeric", weekday: "short" },
  );
}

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

/** A log by day, newest first, each day under its label. */
export function ActivityDays({
  activities,
  row,
}: {
  activities: feed.Activity[];
  row(activity: feed.Activity): ReactNode;
}) {
  const { t, i18n } = useTranslation("notes");
  return (
    <View className="gap-4">
      {groupByDay(activities, (activity) =>
        activity.occurredAt ? new Date(toMillis(activity.occurredAt)) : undefined,
      ).map((day) => (
        <View key={day.day} className="gap-1.5">
          <Text className="px-1 text-sm font-black text-ink-soft">
            {day.date ? dayLabel(day.date, i18n.language, t) : ""}
          </Text>
          {day.items.map((activity) => (
            <View key={activity.id}>{row(activity)}</View>
          ))}
        </View>
      ))}
    </View>
  );
}
