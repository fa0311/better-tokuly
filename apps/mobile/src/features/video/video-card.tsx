import { common, toMillis, video } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { formatAge, formatClock, writtenViews } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Clock3, ListPlus } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { BeingChecked } from "#/components/being-checked";
import { UserFace, UserName } from "#/components/identity";
import { useRowMenu } from "#/components/row";
import { useSubjectMenu } from "#/features/engagement/subject-menu";
import i18n from "#/lib/i18n";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useOwnPicture } from "#/lib/withheld";
import { useSaveTo } from "./data";
import { openSaveSheet } from "./save-sheet";
import { useMyChannels } from "./studio/data";

const { ProcessingState, TrafficSource, VideoOrigin, VideoStatus } = video;

/** Opens a video's watch screen, saying where the viewer came from (and the playlist it plays in). */
export function openVideo(
  summary: Pick<video.VideoSummary, "id" | "shortId">,
  source: video.TrafficSource,
  list?: string,
): void {
  router.push({
    pathname: "/watch/[videoId]",
    params: {
      videoId: summary.shortId || summary.id,
      via: String(source),
      ...(list ? { list } : {}),
    },
  });
}

/** The traffic source a watch link carries in `via`; anything else is a direct visit. */
export function sourceOf(via: string | undefined): video.TrafficSource {
  const value = Number(via);
  return Number.isInteger(value) && value in TrafficSource && value !== 0
    ? (value as video.TrafficSource)
    : TrafficSource.DIRECT;
}

/** "1.2万回視聴 · 3日前" — or what state one's own unpublished video is in. */
export function videoMeta(summary: video.VideoSummary): string {
  if (summary.status === VideoStatus.SCHEDULED && summary.scheduledAt)
    return i18n.t("video:card.scheduled", {
      date: formatDate(i18n.language, toMillis(summary.scheduledAt), "dayTime"),
    });
  if (summary.status === VideoStatus.DRAFT) return i18n.t("video:card.draft");
  const views = i18n.t("video:card.views", {
    count: Number(summary.viewCount),
    formatted: writtenViews(i18n.language, summary.viewCount, "line"),
  });
  return summary.publishedAt
    ? `${views} · ${formatAge(i18n, toMillis(summary.publishedAt))}`
    : views;
}

/** The picture: thumbnail, length, how far the viewer got, and a live archive's mark. */
export function Thumbnail({
  summary,
  width,
  mine = false,
}: {
  summary: video.VideoSummary;
  width: number;
  /** The viewer's own video, in the studio: a withheld picture says so. */
  mine?: boolean;
}) {
  const { t } = useTranslation("video");
  const uri = pictureUrl(summary.thumbnail, width);
  const { withheld, onError } = useOwnPicture(summary.thumbnail, mine);
  const progress =
    summary.durationSeconds > 0
      ? summary.watched
        ? 1
        : Math.min(1, summary.resumePositionSeconds / summary.durationSeconds)
      : 0;
  return (
    <View
      testID="video-picture"
      className="aspect-video overflow-hidden rounded-2xl bg-surface-3"
      style={{ width }}
    >
      {withheld ? (
        <BeingChecked />
      ) : uri ? (
        <Image source={uri} onError={onError} style={{ flex: 1 }} contentFit="cover" />
      ) : (
        // One's own upload in the home before it has a picture: what state it is in.
        <View className="flex-1 items-center justify-center">
          <Text className="text-xs font-bold text-ink-soft">
            {summary.processing === ProcessingState.PROCESSING
              ? t("card.processing")
              : summary.processing === ProcessingState.FAILED
                ? t("card.failed")
                : ""}
          </Text>
        </View>
      )}
      {summary.origin === VideoOrigin.LIVE_ARCHIVE && (
        <Text className="absolute top-1.5 left-1.5 rounded-md bg-live px-1.5 text-[10px] leading-5 font-black text-white">
          {t("card.liveArchive")}
        </Text>
      )}
      {summary.adultsOnly && (
        <Text className="absolute top-1.5 right-1.5 rounded-md bg-danger px-1.5 text-[11px] leading-5 font-black text-white">
          18+
        </Text>
      )}
      {!withheld && summary.durationSeconds > 0 && (
        <Text className="absolute right-1.5 bottom-1.5 rounded-md bg-black/75 px-1.5 text-xs leading-5 font-black text-white">
          {summary.watched ? t("card.watched") : formatClock(summary.durationSeconds)}
        </Text>
      )}
      {!withheld && progress > 0 && (
        <View className="absolute inset-x-0 bottom-0 h-1 bg-white/40">
          <View
            testID="video-progress"
            className="h-1 bg-live"
            style={{ width: `${progress * 100}%` }}
          />
        </View>
      )}
    </View>
  );
}

/**
 * A video in a list: tap to watch; its ⋯, or a long press, is the menu (watch later, save, what the
 * list adds, share and report), as on the web's card. `layout` "large" is the feeds' full-width
 * card, "row" a compact line.
 */
export function VideoCard({
  summary,
  source,
  list,
  layout = "row",
  width,
  hideChannel,
  menu = [],
  leading,
}: {
  summary: video.VideoSummary;
  source: video.TrafficSource;
  /** The playlist the card plays in. */
  list?: string;
  layout?: "large" | "row";
  /** How wide the large card's picture is. */
  width?: number;
  /** On the channel's own page. */
  hideChannel?: boolean;
  menu?: SheetAction[];
  /** Before the row card's picture: a playlist's grip. */
  leading?: ReactNode;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const saveTo = useSaveTo();
  const { channel } = summary;
  const testID = `video-card-${summary.shortId || summary.id}`;
  // One's own video cannot be reported.
  const mine = useMyChannels().data?.channels.some(({ summary: own }) => own?.id === channel?.id);
  const ending = useSubjectMenu(
    { type: common.SubjectType.VIDEO, id: summary.id },
    { title: summary.title, report: !mine },
  );
  const { open, more } = useRowMenu({
    name: summary.title,
    testID,
    menu: [
      {
        key: "watch-later",
        label: t("save.watchLater"),
        icon: <Clock3 size={20} color={colors.ink} />,
        onPress: () =>
          void saveTo("WL", summary, true, () => say(VIDEO_ANSWERS, "save.addedWatchLater")),
      },
      {
        key: "save",
        label: t("save.toPlaylist"),
        icon: <ListPlus size={20} color={colors.ink} />,
        onPress: () => openSaveSheet(summary),
      },
      ...menu,
      ...ending.actions,
    ],
  });
  const large = layout === "large";
  const words = (
    <View className="min-w-0 flex-1 gap-0.5">
      <Text
        numberOfLines={2}
        className={`leading-snug font-black text-ink ${large ? "text-base" : "text-sm"}`}
      >
        {summary.title}
      </Text>
      {channel && !hideChannel ? (
        <UserName channel={channel} link={false} size="xs" className="font-bold text-ink-soft" />
      ) : null}
      <Text numberOfLines={1} className="text-xs text-ink-soft">
        {videoMeta(summary)}
      </Text>
    </View>
  );
  // At the very edge of the card, level with the title.
  const dots = <View className="-my-2 -mr-3 -ml-2 self-start">{more}</View>;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={summary.title}
      onPress={() => openVideo(summary, source, list)}
      onLongPress={open}
      className={large ? "gap-2.5 pb-5" : `flex-row gap-3 py-2 ${leading ? "pr-4 pl-1" : "px-4"}`}
    >
      {leading ? <View className="self-center">{leading}</View> : null}
      {/* Beside a grip the words keep their room. */}
      <Thumbnail summary={summary} width={large ? (width ?? 328) : leading ? 112 : 160} />
      {large ? (
        <View className="flex-row gap-3">
          {channel && !hideChannel ? <UserFace channel={channel} size="md" /> : null}
          {words}
          {dots}
        </View>
      ) : (
        <>
          {words}
          {dots}
        </>
      )}
      {ending.sheets}
    </Pressable>
  );
}
