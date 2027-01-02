import type { moments } from "@tokuly/api";
import { type VlogHour, vlogHourLabel, vlogTime } from "@tokuly/core/moments";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { FitText } from "#/components/fit-text";
import { UserFace, useNameOf } from "#/components/identity";
import { useAccountToday } from "#/features/history/data";
import { useTheme } from "#/lib/theme";
import { vlogPoster } from "./data";

/** One hour's clips under its heading, each of which `onPlay` plays; `dated` names the day too (others' hours span two). */
export function HourBlock({
  hour,
  dated = false,
  onPlay,
}: {
  hour: VlogHour;
  dated?: boolean;
  onPlay(vlog: moments.Vlog): void;
}) {
  const { i18n } = useTranslation("moments");
  const today = useAccountToday();
  return (
    <View className="gap-2">
      <Heading level={4}>{vlogHourLabel(i18n, hour, dated ? today : undefined)}</Heading>
      <View className="-m-1 flex-row flex-wrap">
        {hour.vlogs.map((vlog) => (
          <View key={vlog.id} className="w-1/3 p-1">
            <VlogTile vlog={vlog} onPlay={() => onPlay(vlog)} />
          </View>
        ))}
      </View>
    </View>
  );
}

/** A vlog of a list, with its time on it: a press plays it there (`onPlay`), or opens its page. */
export function VlogTile({ vlog, onPlay }: { vlog: moments.Vlog; onPlay?(): void }) {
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
      accessibilityLabel={
        vlog.mine ? t("vlog.ownCard", { time }) : t("vlog.openCard", { name, time })
      }
      onPress={onPlay ?? (() => router.push({ pathname: "/vlog/[id]", params: { id: vlog.id } }))}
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
      <View className="absolute inset-x-0 bottom-0 gap-0.5 bg-black/55 px-1.5 py-1">
        <FitText
          size={18}
          smallest={12}
          className="font-black text-white"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {time}
        </FitText>
        {!vlog.mine && (
          <View className="flex-row items-center gap-1">
            <UserFace link={false} user={vlog.author} size="xs" />
            <Text numberOfLines={1} className="min-w-0 flex-1 text-xs font-bold text-white">
              {name}
            </Text>
          </View>
        )}
        {vlog.caption ? (
          <Text numberOfLines={1} className="text-[11px] text-white">
            {vlog.caption}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
