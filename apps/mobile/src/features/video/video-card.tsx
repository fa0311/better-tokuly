import { toMillis, video } from "@tokuly/api";
import { formatAge, formatClock, formatCount } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Image } from "expo-image";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { BeingChecked } from "#/components/being-checked";
import { type NameOf, UserFace, useNameOf } from "#/components/identity";
import i18n from "#/lib/i18n";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useOwnPicture } from "#/lib/withheld";
import { useSaveTo } from "./data";
import { openSaveSheet } from "./save-sheet";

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

/** "チャンネル · 1.2万回視聴 · 3日前" (the channel where `nameOf` is given) — or what state one's own unpublished video is in. */
export function videoMeta(summary: video.VideoSummary, nameOf?: NameOf): string {
  const parts: string[] = [];
  if (nameOf && summary.channel) parts.push(nameOf({ channel: summary.channel }));
  if (summary.status === VideoStatus.SCHEDULED && summary.scheduledAt) {
    const date = new Date(toMillis(summary.scheduledAt)).toLocaleString(i18n.language, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    parts.push(i18n.t("video:card.scheduled", { date }));
    return parts.join(" · ");
  }
  parts.push(
    i18n.t("video:card.views", {
      count: Number(summary.viewCount),
      formatted: formatCount(i18n.language, summary.viewCount),
    }),
  );
  if (summary.publishedAt) parts.push(formatAge(i18n, toMillis(summary.publishedAt)));
  return parts.join(" · ");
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
      {!withheld && summary.durationSeconds > 0 && (
        <Text className="absolute right-1.5 bottom-1.5 rounded-md bg-black/75 px-1.5 text-xs leading-5 font-black text-white">
          {formatClock(summary.durationSeconds)}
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
 * A video in a list: tap to watch, hold for the menu (watch later, save, and
 * what the list adds: "not interested", remove from history…). `layout`
 * "large" is the feeds' full-width card, "row" a compact line.
 */
export function VideoCard({
  summary,
  source,
  list,
  layout = "row",
  width,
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
  menu?: SheetAction[];
  /** Before the row card's picture: a playlist's grip. */
  leading?: ReactNode;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const [open, setOpen] = useState(false);
  const saveTo = useSaveTo();
  const actions: SheetAction[] = [
    {
      key: "watch-later",
      label: t("save.watchLater"),
      onPress: () =>
        void saveTo("WL", summary, true, () => say(VIDEO_ANSWERS, "save.addedWatchLater")),
    },
    { key: "save", label: t("save.toPlaylist"), onPress: () => openSaveSheet(summary) },
    ...menu,
  ];
  const testID = `video-card-${summary.shortId || summary.id}`;
  const onPress = () => openVideo(summary, source, list);
  const sheet = (
    <ActionSheet
      visible={open}
      title={summary.title}
      actions={actions}
      onClose={() => setOpen(false)}
    />
  );

  if (layout === "large") {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={summary.title}
        onPress={onPress}
        onLongPress={() => setOpen(true)}
        className="gap-2.5 pb-5"
      >
        <Thumbnail summary={summary} width={width ?? 328} />
        <View className="flex-row gap-3">
          <UserFace channel={summary.channel} size="md" />
          <View className="flex-1 gap-0.5">
            <Text numberOfLines={2} className="text-base leading-snug font-black text-ink">
              {summary.title}
            </Text>
            <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
              {videoMeta(summary, nameOf)}
            </Text>
          </View>
        </View>
        {sheet}
      </Pressable>
    );
  }
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={summary.title}
      onPress={onPress}
      onLongPress={() => setOpen(true)}
      className={`flex-row gap-3 py-2 ${leading ? "pr-4 pl-1" : "px-4"}`}
    >
      {leading}
      <Thumbnail summary={summary} width={leading ? 144 : 160} />
      <View className="flex-1 gap-1">
        <Text numberOfLines={2} className="text-sm leading-snug font-black text-ink">
          {summary.title}
        </Text>
        <Text numberOfLines={2} className="text-xs font-bold text-ink-soft">
          {videoMeta(summary, nameOf)}
        </Text>
      </View>
      {sheet}
    </Pressable>
  );
}
