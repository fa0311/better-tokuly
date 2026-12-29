import { geo } from "@tokuly/api";
import { flagEmoji } from "@tokuly/core/footprints";
import { compactDuration, formatNumber, kmh } from "@tokuly/core/format";
import { activityMeta } from "@tokuly/core/history";
import { placeEmoji } from "@tokuly/core/places";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Card } from "#/components/card";
import { NotRead, notRead, Row, Section, Spinner } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useFormatDistance } from "#/features/settings/preferences";
import { sticker, useTheme } from "#/lib/theme";
import { NS, useMyPlaces, useStats } from "./data";
import { openPath } from "./open";

/**
 * The numbers of a stretch of time: how far, how many places, how the person got around, where they
 * keep going. `children` stand below them once they are all there, so that nothing pushes them down.
 */
export function StatsPanel({
  from,
  to,
  children,
}: {
  from?: Date;
  to?: Date;
  children?: ReactNode;
}) {
  const { t, i18n } = useTranslation(NS);
  const formatDistance = useFormatDistance();
  const stats = useStats({ from, to });
  // Unread is quiet: the numbers stand without the list of favourite places.
  const places = useMyPlaces();
  const top = [...(places.data?.places ?? [])]
    .filter((place) => place.myVisitCount > 0)
    .sort((a, b) => b.myVisitCount - a.myVisitCount)
    .slice(0, 5);
  const data = stats.data;
  const nothing =
    data && data.distanceMeters < 1 && data.visitCount === 0 && Number(data.cellCount) === 0;
  const moving = (data?.byActivity ?? [])
    .filter(
      (entry) =>
        entry.activity !== geo.Activity.STILL &&
        entry.activity !== geo.Activity.UNSPECIFIED &&
        entry.distanceMeters > 0,
    )
    .sort((a, b) => b.distanceMeters - a.distanceMeters);
  const longest = moving[0]?.distanceMeters ?? 1;

  return (
    <View className="gap-4">
      {notRead(stats) ? (
        <NotRead query={stats} loading={<Spinner />} namespace={NS} />
      ) : !data || nothing ? (
        <Nothing of="historyStats" />
      ) : (
        <>
          <Card tone="brand" className="p-5">
            <Text className="text-sm font-black text-on-brand opacity-80">
              {t("stats.distance")}
            </Text>
            <Text testID="history-stats-distance" className="text-4xl font-black text-on-brand">
              {formatDistance(data.distanceMeters)}
            </Text>
            {data.maxSpeedMps > 0.5 && (
              <Text className="mt-1 text-sm font-bold text-on-brand opacity-80">
                {t("stats.maxSpeed", { speed: kmh(data.maxSpeedMps) })}
              </Text>
            )}
          </Card>
          <View className="flex-row flex-wrap gap-3">
            <Tile emoji="📍" value={data.visitCount} label={t("stats.visits")} />
            <Tile emoji="🏷️" value={data.placeCount} label={t("stats.places")} />
            <Tile emoji="✨" value={Number(data.cellCount)} label={t("stats.cells")} />
            <Tile emoji="🗾" value={data.regionCount} label={t("stats.regions")} />
            <Tile emoji="🌙" value={data.nightsAway} label={t("stats.nightsAway")} />
            <Tile emoji="🤜" value={data.bumpCount} label={t("stats.bumps")} />
          </View>
          {data.countryCodes.length > 0 && (
            <Card className="gap-2 p-5">
              <Text className="font-black text-ink">
                {t("stats.countriesCount", { count: data.countryCount })}
              </Text>
              <Text className="text-3xl">{data.countryCodes.map(flagEmoji).join(" ")}</Text>
            </Card>
          )}
          {moving.length > 0 && (
            <Card className="gap-3 p-5">
              <Text className="font-black text-ink">{t("stats.byActivity")}</Text>
              {moving.map((entry) => {
                const meta = activityMeta(entry.activity);
                return (
                  <View key={entry.activity} className="gap-1">
                    <View className="flex-row justify-between gap-2">
                      <Text className="text-sm font-bold text-ink">
                        {meta.emoji} {t(`activity.${meta.key}`)}
                      </Text>
                      <Text className="text-sm font-bold text-ink-soft">
                        {formatDistance(entry.distanceMeters)}・
                        {compactDuration(i18n.language, Number(entry.durationSeconds) * 1000)}
                      </Text>
                    </View>
                    <View className="h-3 overflow-hidden rounded-full bg-surface-3">
                      <View
                        className="h-full rounded-full bg-lime"
                        style={{ width: `${Math.max(3, (entry.distanceMeters / longest) * 100)}%` }}
                      />
                    </View>
                  </View>
                );
              })}
            </Card>
          )}
          {top.length > 0 && (
            <Section title={t("stats.topPlaces")}>
              {top.map((place) => (
                <Row
                  key={place.id}
                  testID={`history-top-place-${place.id}`}
                  leading={<Text className="text-2xl">{placeEmoji(place)}</Text>}
                  title={place.name}
                  note={t("places:row.visits", { count: place.myVisitCount })}
                  onPress={() => openPath(`/places/${place.id}`)}
                />
              ))}
            </Section>
          )}
        </>
      )}
      {!stats.isPending && !places.isPending && children}
    </View>
  );
}

function Tile({ emoji, value, label }: { emoji: string; value: number; label: string }) {
  const { i18n } = useTranslation();
  const { colors } = useTheme();
  return (
    <View
      className="min-w-[29%] flex-1 items-center rounded-2xl bg-surface p-3"
      style={sticker(colors, "sm")}
    >
      <Text className="text-xl">{emoji}</Text>
      <Text className="text-xl font-black text-ink">{formatNumber(i18n.language, value)}</Text>
      <Text className="text-[11px] font-bold text-ink-faint">{label}</Text>
    </View>
  );
}
