import type { moments } from "@tokuly/api";
import { latenessText, momentDayLabel } from "@tokuly/core/moments";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Play } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { DayVideo } from "./vlog/day-video";
import { VlogPlayer } from "./vlog/player";
import { VlogTile } from "./vlog/tile";

/** The caller's own moments as tiles, a day each. */
export function OwnMoments({ days }: { days: readonly moments.CalendarDay[] }) {
  return (
    <View testID="own-moments" className="-m-1 flex-row flex-wrap">
      {days.map((day) => (
        <View key={day.date} className="w-1/3 p-1">
          <DayMoment day={day} />
        </View>
      ))}
    </View>
  );
}

/** The caller's own moment of a day as a tile that opens it: there it is shared or deleted. */
function DayMoment({ day }: { day: moments.CalendarDay }) {
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const late = latenessText(i18n, day.lateSeconds);
  return (
    <Pressable
      testID={`day-moment-${day.date}`}
      accessibilityRole="button"
      accessibilityLabel={`${t("calendar.day", { date: momentDayLabel(day.date, i18n.language) })} (${late})`}
      onPress={() =>
        router.push({
          pathname: "/moments/friends/[momentId]",
          params: { momentId: day.momentId },
        })
      }
      className="aspect-[3/4] overflow-hidden rounded-control active:opacity-80"
      style={{ backgroundColor: day.back?.dominantColor || colors["surface-2"] }}
    >
      <Image
        source={{ uri: pictureUrl(day.back, 180) }}
        placeholder={day.back?.thumbhash ? { thumbhash: day.back.thumbhash } : undefined}
        contentFit="cover"
        style={{ width: "100%", height: "100%" }}
      />
      <View className="absolute inset-x-0 bottom-0 bg-black/45 px-1.5 py-1">
        <Text numberOfLines={1} className="text-xs font-bold text-white">
          {Number(day.lateSeconds) <= 0 ? "⚡ " : ""}
          {late}
        </Text>
      </View>
    </Pressable>
  );
}

/** The caller's own vlogs of a day: played through, made one video, each opened. */
export function DayVlogs({ date, vlogs }: { date: string; vlogs: moments.Vlog[] }) {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  const [playing, setPlaying] = useState<moments.Vlog[]>();
  return (
    <View testID="day-vlogs" className="gap-2">
      <View className="-m-1 flex-row flex-wrap">
        {vlogs.map((vlog) => (
          <View key={vlog.id} className="w-1/3 p-1">
            <VlogTile vlog={vlog} />
          </View>
        ))}
      </View>
      <Button
        testID="vlog-play-day"
        variant="secondary"
        block
        icon={<Play size={16} color={colors.ink} />}
        onPress={() => setPlaying(vlogs)}
      >
        {t("vlog.playDay")}
      </Button>
      <DayVideo date={date} empty={false} />
      {playing && (
        <VlogPlayer
          vlogs={playing}
          label={t("vlog.playDay")}
          onClose={() => setPlaying(undefined)}
        />
      )}
    </View>
  );
}
