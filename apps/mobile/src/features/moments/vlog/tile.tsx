import type { moments } from "@tokuly/api";
import { type VlogHour, vlogHourLabel, vlogTime } from "@tokuly/core/moments";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserFace, useNameOf } from "#/components/identity";
import { useAccountToday } from "#/features/history/data";
import { useTheme } from "#/lib/theme";
import { vlogPoster } from "./data";

/** One hour's clips under its heading; `dated` names the day too (others' hours span two). */
export function HourBlock({ hour, dated = false }: { hour: VlogHour; dated?: boolean }) {
  const { i18n } = useTranslation("moments");
  const today = useAccountToday();
  return (
    <View className="gap-2">
      <Text accessibilityRole="header" className="text-sm font-black text-ink-soft">
        {vlogHourLabel(i18n, hour, dated ? today : undefined)}
      </Text>
      <View className="-m-1 flex-row flex-wrap">
        {hour.vlogs.map((vlog) => (
          <View key={vlog.id} className="w-1/3 p-1">
            <VlogTile vlog={vlog} />
          </View>
        ))}
      </View>
    </View>
  );
}

export function VlogTile({ vlog }: { vlog: moments.Vlog }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const poster = vlogPoster(vlog);
  const time = vlogTime(vlog, i18n.language);
  const name = nameOf({ user: vlog.author }) || t("vlog.someone");
  return (
    <Pressable
      testID={`vlog-${vlog.id}`}
      accessibilityRole="button"
      accessibilityLabel={vlog.mine ? t("vlog.ownCard", { time }) : t("vlog.openCard", { name })}
      onPress={() => router.push({ pathname: "/vlog/[id]", params: { id: vlog.id } })}
      className="aspect-[3/4] overflow-hidden rounded-control active:opacity-80"
      style={{ backgroundColor: vlog.video?.poster?.dominantColor || colors["surface-2"] }}
    >
      {poster && (
        <Image
          source={{ uri: poster }}
          placeholder={
            vlog.video?.poster?.thumbhash ? { thumbhash: vlog.video.poster.thumbhash } : undefined
          }
          contentFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      )}
      <View className="absolute inset-x-0 bottom-0 gap-0.5 bg-black/45 px-1.5 py-1">
        <View className="flex-row items-center gap-1">
          {!vlog.mine && <UserFace link={false} user={vlog.author} size="xs" />}
          <Text numberOfLines={1} className="min-w-0 flex-1 text-xs font-bold text-white">
            {vlog.mine ? time : name}
          </Text>
        </View>
        {vlog.caption ? (
          <Text numberOfLines={1} className="text-[11px] text-white">
            {vlog.caption}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
