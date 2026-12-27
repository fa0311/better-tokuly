import { type community, toMillis } from "@tokuly/api";
import { placesLeft } from "@tokuly/core/community";
import { DEFAULT_TIME_ZONE, zonedTime } from "@tokuly/core/format";
import { formatterLocale } from "@tokuly/i18n/language";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useMe } from "#/features/session/store";
import { sticker, useTheme } from "#/lib/theme";
import { NS } from "./data";
import { EventActionRow } from "./event-actions";
import { MyAnswerChip } from "./event-parts";

/**
 * An event in a list: the date as a calendar leaf, then what, where and how full,
 * and what can be done with it.
 */
export function EventCard({
  event,
  handle,
  community: c,
  named,
}: {
  event: community.CalendarEvent;
  handle: string;
  /** The event's community, which decides what the viewer can do; a list may not hold it yet. */
  community?: community.Community;
  /** Says which community it is, in lists that mix them. */
  named?: boolean;
}) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const zone = useMe()?.timeZone || DEFAULT_TIME_ZONE;
  const start = event.startsAt ? toMillis(event.startsAt) : 0;
  const [, , day = ""] = zonedTime(start, zone).date.split("-");
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
      ...options,
      timeZone: zone,
    }).format(new Date(start));
  const month = part({ month: "short" });
  const weekday = part({ weekday: "short" });
  const time = new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: zone,
  }).format(new Date(start));
  const left = placesLeft(event);
  return (
    <View className="gap-3 rounded-card bg-surface p-3" style={sticker(colors, "sm")}>
      <Pressable
        testID={`event-${event.id}`}
        accessibilityRole="button"
        onPress={() => router.push(`/g/${handle}/e/${event.id}`)}
        className="flex-row gap-3 active:opacity-70"
      >
        <View className="w-14 items-center overflow-hidden rounded-2xl border-2 border-ink bg-surface">
          <Text className="w-full bg-coral py-0.5 text-center text-[11px] font-black text-white">
            {month}
          </Text>
          <Text className="text-2xl font-black text-ink">{String(Number(day))}</Text>
          <Text className="pb-1 text-[11px] font-bold text-ink-soft">{weekday}</Text>
        </View>
        <View className="flex-1 gap-1">
          {named && c && (
            <Text numberOfLines={1} className="text-xs font-black text-brand">
              {c.name}
            </Text>
          )}
          <Text
            numberOfLines={2}
            className={`font-black text-ink ${event.cancelled ? "line-through" : ""}`}
          >
            {event.title}
          </Text>
          <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
            {`${time} · ${event.online ? t("event.online") : (event.place?.name ?? "")}`}
          </Text>
          <View className="flex-row flex-wrap items-center gap-1.5">
            {event.cancelled && (
              <Text className="overflow-hidden rounded-full bg-coral px-2 py-0.5 text-[11px] font-black text-white">
                {t("event.cancelled")}
              </Text>
            )}
            <Text className="text-xs font-bold text-ink-soft">
              {t("event.going", { count: event.goingCount })}
            </Text>
            {left !== undefined && left > 0 && (
              <Text className="text-xs font-bold text-ink-soft">
                {t("event.placesLeft", { count: left })}
              </Text>
            )}
            {left === 0 && (
              <Text className="overflow-hidden rounded-full bg-sun px-2 py-0.5 text-[11px] font-black">
                {t("event.full")}
              </Text>
            )}
            <MyAnswerChip event={event} />
          </View>
        </View>
      </Pressable>
      {c && <EventActionRow event={event} community={c} />}
    </View>
  );
}
