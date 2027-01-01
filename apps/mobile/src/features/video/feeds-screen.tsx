import { useQuery } from "@tanstack/react-query";
import { type common, video } from "@tokuly/api";
import {
  type Dismissal,
  FEED_SOURCES,
  FEEDS,
  type Feed,
  feedVideos,
  hasUploadsQuery,
} from "@tokuly/core/video";
import { router, Stack } from "expo-router";
import { Ban, Library, ThumbsDown, Undo2 } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { CARD, EDGE, useCards } from "#/components/cards";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { FlatList } from "#/components/scroll-view";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { GenreChips } from "#/features/watch/genre-chips";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { RecommendedChannels } from "./channel-row";
import { alertError, feedClient, useFeed, useSubscribedStrip, videoClient } from "./data";
import { VideoCard } from "./video-card";

const { VideoCategory } = video;

/**
 * The video feeds: recommendations, the channels the viewer subscribes to
 * and what is trending, with genre chips over them. A card's menu in the
 * home feed turns a video, or a whole channel, away (undone in place).
 */
export function FeedsScreen({ inWatchTab = false }: { inWatchTab?: boolean }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const cards = useCards(300);
  const [feed, setFeed] = useState<Feed>("home");
  const [category, setCategory] = useState<video.VideoCategory>(VideoCategory.UNSPECIFIED);
  const [dismissed, setDismissed] = useState<Record<string, Dismissal>>({});
  const query = useFeed(feed, category);
  const videos = feedVideos(query.data?.pages ?? [], feed, category, dismissed);
  // Unread is quiet: a way to the channels over the feed, which says itself when it was not read.
  const subscribed = useSubscribedStrip(feed === "subscriptions");

  const mark = async (summary: video.VideoSummary, entry: Dismissal | undefined) => {
    const client = feedClient();
    const kind = entry ?? dismissed[summary.id];
    if (!kind) return;
    const target =
      kind.kind === "video"
        ? { case: "videoId" as const, value: summary.id }
        : { case: "channelId" as const, value: kind.channelId };
    try {
      if (entry) await client.markNotInterested({ target });
      else await client.undoNotInterested({ target });
    } catch (error) {
      alertError(error);
    }
  };
  const dismiss = (summary: video.VideoSummary, kind: Dismissal["kind"]) => {
    const entry: Dismissal =
      kind === "video" ? { kind } : { kind, channelId: summary.channel?.id ?? "" };
    setDismissed((current) => ({ ...current, [summary.id]: entry }));
    void mark(summary, entry);
  };
  const restore = (summary: video.VideoSummary) => {
    void mark(summary, undefined);
    setDismissed(({ [summary.id]: _restored, ...rest }) => rest);
  };

  const library = (
    <Pressable
      testID="video-library"
      accessibilityRole="button"
      accessibilityLabel={t("app.library")}
      onPress={() => router.push("/watch/library")}
      className={
        inWatchTab ? "flex-row items-center gap-2 rounded-full bg-surface px-3 py-2" : "p-1"
      }
    >
      <Library color={colors.ink} size={inWatchTab ? 18 : 24} />
      {inWatchTab && <Text className="text-sm font-bold text-ink">{t("app.library")}</Text>}
    </Pressable>
  );

  return (
    <View className="flex-1 bg-bg" testID="video-feeds">
      {inWatchTab ? (
        <View className="items-end px-4">{library}</View>
      ) : (
        <Stack.Screen options={{ headerRight: () => library }} />
      )}
      <FlashList
        {...cards.list}
        // The faces over them come first: a video that is shown stays where it is.
        data={subscribed.isLoading ? [] : videos}
        keyExtractor={(summary) => summary.id}
        // Another feed is read from its start, also one that begins with a video of the last and has more over it.
        maintainVisibleContentPosition={{ disabled: true }}
        refreshControl={<PullRefreshControl refresh={() => query.refetch()} />}
        onEndReached={() => loadMore(query)}
        ListHeaderComponent={
          <View className={`gap-3 pt-3 pb-4 ${EDGE}`}>
            <View className="flex-row px-4">
              <Tabs
                testID="video-feed"
                items={FEEDS.map((key) => ({ value: key, label: t(`feeds.${key}`) }))}
                value={feed}
                onChange={setFeed}
              />
            </View>
            <GenreChips testID="video-genre" value={category} onChange={setCategory} />
            {feed === "subscriptions" && subscribed.data?.length ? (
              <SubscribedStrip channels={subscribed.data} />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          subscribed.isLoading ? (
            <Spinner />
          ) : notRead(query) ? (
            <NotRead query={query} />
          ) : (
            <FeedEmpty
              feed={feed}
              filtered={category !== VideoCategory.UNSPECIFIED}
              onHome={() => setFeed("home")}
            />
          )
        }
        renderItem={({ item }) => {
          const entry = dismissed[item.id];
          const card = (
            <VideoCard
              summary={item}
              source={FEED_SOURCES[feed]}
              layout="large"
              width={cards.picture}
              menu={
                feed === "home"
                  ? [
                      {
                        key: "not-interested",
                        label: t("feeds.notInterested"),
                        icon: <ThumbsDown size={20} color={colors.ink} />,
                        onPress: () => dismiss(item, "video"),
                      },
                      {
                        key: "hide-channel",
                        label: t("feeds.hideChannel"),
                        icon: <Ban size={20} color={colors.ink} />,
                        onPress: () => dismiss(item, "channel"),
                      },
                    ]
                  : []
              }
            />
          );
          return (
            <View className={CARD}>
              {entry ? (
                <Dismissed
                  words={
                    entry.kind === "video"
                      ? t("feeds.dismissedVideo")
                      : t("feeds.dismissedChannel", { name: nameOf({ channel: item.channel }) })
                  }
                  onUndo={() => restore(item)}
                >
                  {card}
                </Dismissed>
              ) : (
                card
              )}
            </View>
          );
        }}
        ListFooterComponent={<LoadMore query={query} showEnd={videos.length > 12} />}
      />
    </View>
  );
}

/** The channels the viewer subscribes to, as a row of faces above their feed, as on the web. */
function SubscribedStrip({ channels }: { channels: common.ChannelSummary[] }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("common");
  return (
    <FlatList
      horizontal
      testID="video-subscribed"
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="items-start gap-3 px-4"
      data={channels}
      keyExtractor={(channel) => channel.id}
      renderItem={({ item: channel }) => (
        // Own layout, not UserRow or UserByline: a strip of channels, the face above the name.
        <Pressable
          testID={`video-subscribed-${channel.handle}`}
          accessibilityRole="link"
          accessibilityLabel={nameOf({ channel })}
          onPress={() =>
            router.push({ pathname: "/c/[handle]", params: { handle: channel.handle } })
          }
          className="w-16 items-center gap-1 active:opacity-70"
        >
          <UserFace channel={channel} link={false} size="md" outlined />
          <UserName channel={channel} link={false} size="xs" className="font-bold text-ink-soft" />
        </Pressable>
      )}
      ListFooterComponent={
        <Pressable
          testID="video-all-subscriptions"
          accessibilityRole="link"
          onPress={() => router.push("/watch/channels")}
          className="h-11 justify-center rounded-full bg-surface-2 px-4 active:bg-surface-3"
        >
          <Text className="text-sm font-bold text-ink-soft">{t("seeAll")}</Text>
        </Pressable>
      }
    />
  );
}

/** A card that was turned away, with the way back in its place: its room stays, so no card moves. */
function Dismissed({
  words,
  onUndo,
  children,
}: {
  words: string;
  onUndo(): void;
  children: ReactNode;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  return (
    <View testID="video-dismissed">
      <View
        className="opacity-0"
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {children}
      </View>
      <View className="absolute inset-0 pb-5">
        <View className="flex-1 items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line p-4">
          <Text className="text-center text-sm font-bold text-ink-soft">{words}</Text>
          <Button
            size="sm"
            variant="secondary"
            center
            icon={<Undo2 size={16} color={colors.ink} />}
            onPress={onUndo}
          >
            {t("feeds.undo")}
          </Button>
        </View>
      </View>
    </View>
  );
}

function FeedEmpty({
  feed,
  filtered,
  onHome,
}: {
  feed: Feed;
  filtered: boolean;
  onHome: () => void;
}) {
  const { t } = useTranslation("video");
  if (filtered)
    return (
      <EmptyState emoji="🔍" title={t("feeds.emptyCategory")} body={t("feeds.emptyCategoryBody")} />
    );
  if (feed === "subscriptions")
    return (
      <>
        <Nothing of="subscribedVideos" runs={{ findVideos: onHome }} />
        <RecommendedChannels />
      </>
    );
  if (feed === "trending") return <EmptyState emoji="🎬" title={t("feeds.emptyTrending")} />;
  return <HomeEmpty />;
}

/** "Upload your first" only to someone who has none: anyone else's are in the studio. */
function HomeEmpty() {
  const { t } = useTranslation("video");
  const uploaded = useQuery(hasUploadsQuery(videoClient)).data ?? false;
  if (!uploaded) return <Nothing of="videos" />;
  return (
    <EmptyState
      emoji="🎬"
      title={t("feeds.emptyHomeOwn")}
      body={t("feeds.emptyHomeOwnBody")}
      action={
        <Button
          testID="video-home-studio"
          variant="secondary"
          onPress={() => router.push("/studio")}
        >
          {t("feeds.goStudio")}
        </Button>
      }
    />
  );
}
