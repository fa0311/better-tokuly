import { errorReason, toMillis } from "@tokuly/api";
import { compactDuration, kmh } from "@tokuly/core/format";
import { ownReplay, replaySpan } from "@tokuly/core/happenings";
import {
  activityMeta,
  buildTimeline,
  decodePolyline,
  toTrack,
  visitEmoji,
} from "@tokuly/core/history";
import { toLatLng } from "@tokuly/core/places";
import { serverNow } from "@tokuly/core/server/clock";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { useMe } from "#/features/session/store";
import { useFormatDistance } from "#/features/settings/preferences";
import { sticker, useTheme } from "#/lib/theme";
import { NS, useAccountTimeZone, useDay, useRoute } from "./data";
import { DayMap, type DayStop } from "./day-map";
import { Fact, GazetteerCredit, NamedFaces, VisitCard, VisitEmoji } from "./parts";

/** Where the caller was on one day (`YYYY-MM-DD`) and how they got around, as the web's. */
export function useOuting(date: string) {
  const zone = useAccountTimeZone();
  const day = useDay(date);
  // Unread is quiet: the day is shown by the path it has itself, without the replay.
  const route = useRoute(date);
  const track = useMemo(() => toTrack(route.data?.points ?? []), [route.data]);
  const visits = useMemo(() => day.data?.visits ?? [], [day.data]);
  // Visits are numbered in the order of the day, the same on the map and in the list.
  const { timeline, orderOf, stops } = useMemo(() => {
    const timeline = buildTimeline(visits, track);
    const orderOf = new Map(
      timeline
        .flatMap((item) => (item.kind === "visit" ? [item.visit.id] : []))
        .map((id, index) => [id, index + 1]),
    );
    const stops: DayStop[] = visits.flatMap((visit) => {
      const position = toLatLng(visit.center);
      return position
        ? [{ id: visit.id, position, order: orderOf.get(visit.id) ?? 0, emoji: visitEmoji(visit) }]
        : [];
    });
    return { timeline, orderOf, stops };
  }, [visits, track]);
  const me = useMe()?.user;
  // How far today has come is asked again with every reading of it.
  const replay = useMemo(() => {
    const span = me && replaySpan(date, zone, serverNow());
    const arrivals = visits.map((visit) => toMillis(visit.arrivedAt));
    return span && ownReplay({ span, user: me, track, arrivals });
  }, [date, zone, me, track, visits]);
  const path = useMemo(() => decodePolyline(day.data?.pathPolyline ?? ""), [day.data]);
  const hasRoute = track.length > 1 || path.length > 1;
  return {
    date,
    day,
    route,
    visits,
    timeline,
    orderOf,
    stops,
    path,
    replay,
    /** Read, and the caller went nowhere. */
    empty:
      day.isSuccess &&
      visits.length === 0 &&
      !hasRoute &&
      (day.data.summary?.distanceMeters ?? 0) < 1,
    routeMissing:
      !hasRoute && errorReason(route.error) === "HISTORY_UNAVAILABLE" && visits.length > 0,
  };
}
export type Outing = ReturnType<typeof useOuting>;

/** The day's way on the map, with its replay. */
export function OutingMap({ outing }: { outing: Outing }) {
  const { t } = useTranslation(NS);
  const { date, replay, path, stops } = outing;
  return (
    <>
      {replay && <DayMap date={date} replay={replay} path={path} stops={stops} />}
      {outing.routeMissing && (
        <Text className="px-1 text-sm font-bold text-ink-soft">{t("day.routeMissing")}</Text>
      )}
    </>
  );
}

/** The day in facts, whom the caller met, and the visits with the ways between them. */
export function OutingStory({ outing }: { outing: Outing }) {
  const { t, i18n } = useTranslation(NS);
  const formatDistance = useFormatDistance();
  const { colors } = useTheme();
  const { day, visits, timeline, orderOf } = outing;
  const summary = day.data?.summary;
  const friendsMet = day.data?.friendsMet ?? [];
  const maxSpeed = day.data?.maxSpeedMps ?? 0;
  return (
    <>
      <View testID="history-day-facts" className="flex-row flex-wrap gap-2">
        <Fact emoji="👟" text={formatDistance(summary?.distanceMeters ?? 0)} />
        <Fact emoji="📍" text={t("day.visits", { count: summary?.visitCount ?? visits.length })} />
        {(summary?.newCellCount ?? 0) > 0 && (
          <Fact
            emoji="✨"
            text={t("day.newCells", { count: summary?.newCellCount })}
            tint="bg-lime"
          />
        )}
        {maxSpeed > 0.5 && <Fact emoji="💨" text={t("day.maxSpeed", { speed: kmh(maxSpeed) })} />}
        {summary?.topLocality ? <Fact emoji="🗾" text={summary.topLocality} /> : null}
      </View>
      {friendsMet.length > 0 && (
        <View className="gap-2 rounded-card bg-lime p-4" style={sticker(colors)}>
          <Text className="font-black text-[#17122b]">
            {t("day.friendsMetCount", { count: friendsMet.length })}
          </Text>
          <NamedFaces users={friendsMet} />
        </View>
      )}
      <View className="gap-3">
        <Heading>{t("day.timeline")}</Heading>
        {visits.length === 0 ? (
          <Text className="px-1 text-sm text-ink-soft">{t("day.noVisits")}</Text>
        ) : (
          timeline.map((item) => {
            if (item.kind === "move") {
              const meta = activityMeta(item.activity);
              return (
                <View
                  key={`move-${item.from}`}
                  className="ml-5 border-l-[3px] border-dashed border-line py-1 pl-6"
                >
                  <Text className="text-sm font-bold text-ink-soft">
                    {meta.emoji} {t(`activity.${meta.key}`)} · {formatDistance(item.distanceMeters)}
                    · {compactDuration(i18n.language, item.to - item.from)}
                  </Text>
                </View>
              );
            }
            return (
              <VisitCard
                key={item.visit.id}
                visit={item.visit}
                leading={<VisitEmoji visit={item.visit} order={orderOf.get(item.visit.id)} />}
              />
            );
          })
        )}
      </View>
      <GazetteerCredit />
    </>
  );
}
