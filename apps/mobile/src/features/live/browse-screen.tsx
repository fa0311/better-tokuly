import { useQueryClient } from "@tanstack/react-query";
import { live, video } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { rereadOnWelcome } from "@tokuly/core/query";
import { router, Stack } from "expo-router";
import { Gift } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Heading } from "#/components/block";
import { CARD, EDGE, useCards } from "#/components/cards";
import { FillsDown, Held, HeldBack, HeldScope } from "#/components/held";
import { FlashList } from "#/components/list";
import { loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { Shelf } from "#/components/shelf";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { GenreChips } from "#/features/watch/genre-chips";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { realtime } from "#/lib/realtime";
import { useTheme } from "#/lib/theme";
import { useFriendStreams, useLiveNow, useSubscribedStreams, useUpcoming } from "./data";
import { StreamCard } from "./parts";

type Tab = "now" | "upcoming";

/** Streams of people the viewer knows. */
function StreamShelf({
  title,
  loading,
  streams,
  testID,
}: {
  title: string;
  loading: boolean;
  streams: live.StreamSummary[];
  testID: string;
}) {
  if (loading) return <Held />;
  return (
    <Shelf testID={testID} title={title} items={streams} keyOf={(stream) => stream.id}>
      {(stream) => <StreamCard summary={stream} width={240} />}
    </Shelf>
  );
}

/** Reads every list again on every Welcome of the connection: streams start and end all the time. */
function useListsOnWelcome() {
  const queryClient = useQueryClient();
  useEffect(() => rereadOnWelcome(queryClient, realtime(), [liveKeys.lists]), [queryClient]);
}

/**
 * `/live`: what is on air — friends first, then the channels the viewer
 * subscribes to, then everyone public — and what is scheduled.
 */
export function BrowseLiveScreen({ inWatchTab = false }: { inWatchTab?: boolean }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const [tab, setTab] = useState<Tab>("now");
  useListsOnWelcome();
  const actions = (
    <View className="flex-row items-center gap-1">
      <Pressable
        testID="live-gift-history"
        accessibilityRole="button"
        accessibilityLabel={t("giftHistory.title")}
        onPress={() => router.push("/live/gifts")}
        className="p-2"
      >
        <Gift size={22} color={colors.ink} />
      </Pressable>
    </View>
  );

  return (
    <View className="flex-1 bg-bg" testID="live-browse">
      {inWatchTab ? (
        <View className="items-end px-4">{actions}</View>
      ) : (
        <Stack.Screen options={{ headerRight: () => actions }} />
      )}
      <View className="flex-row px-4 pt-3 pb-2">
        <Tabs
          testID="live-tab"
          items={(["now", "upcoming"] as const).map((key) => ({
            value: key,
            label: t(`browse.tabs.${key}`),
          }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={["now", "upcoming"] as const} value={tab} onChange={setTab}>
        {(page) => (page === "now" ? <LiveNow /> : <Upcoming />)}
      </TabPages>
    </View>
  );
}

function LiveNow() {
  const { t } = useTranslation("live");
  const cards = useCards(300);
  // Unread is quiet: the same streams are in the list under it.
  const friends = useFriendStreams();
  // Unread is quiet: these too are in the list under it.
  const subscribed = useSubscribedStreams();
  const [category, setCategory] = useState(video.VideoCategory.UNSPECIFIED);
  const [gameText, setGameText] = useState("");
  const [game] = useDebounce(gameText.trim(), 300);
  const query = useLiveNow(category, game);
  const streams = query.data?.pages.flatMap((page) => page.streams) ?? [];
  // A friend's stream is not repeated under the channels the viewer subscribes to.
  const friendIds = new Set(friends.data?.map((stream) => stream.id));
  const onAirFriends = (friends.data ?? []).filter(
    (stream) => stream.status === live.StreamStatus.LIVE,
  );
  return (
    <HeldScope>
      <FlashList
        {...cards.list}
        testID="live-now-list"
        data={streams}
        keyExtractor={(stream) => stream.id}
        ListFooterComponent={<View className="h-12" />}
        refreshControl={
          <PullRefreshControl
            refresh={async () => {
              await Promise.all([friends.refetch(), subscribed.refetch(), query.refetch()]);
            }}
          />
        }
        ListHeaderComponent={
          <View className={`gap-5 pt-2 ${EDGE}`}>
            <FillsDown>
              <StreamShelf
                title={t("browse.friends")}
                loading={friends.isLoading}
                streams={onAirFriends}
                testID="friend-streams"
              />
              <StreamShelf
                title={t("browse.subscribed")}
                loading={subscribed.isLoading}
                streams={(subscribed.data ?? []).filter((stream) => !friendIds.has(stream.id))}
                testID="subscribed-streams"
              />
              <View>
                <View className="px-4 pb-2">
                  <Heading>{t("browse.liveNow")}</Heading>
                </View>
                <View className="pb-3">
                  <GenreChips testID="live-category" value={category} onChange={setCategory} />
                </View>
                <View className="px-4 pb-4">
                  <SearchField
                    testID="live-game"
                    value={gameText}
                    onChange={setGameText}
                    placeholder={t("browse.gamePlaceholder")}
                  />
                </View>
              </View>
            </FillsDown>
          </View>
        }
        renderItem={({ item }) => (
          <HeldBack className={`pb-5 ${CARD}`}>
            <StreamCard summary={item} />
          </HeldBack>
        )}
        ListEmptyComponent={
          <HeldBack>
            {notRead(query) ? (
              <NotRead query={query} />
            ) : game ? (
              <EmptyState emoji="📡" title={t("browse.emptyGameTitle", { game })} />
            ) : (
              <Nothing of="liveNow" />
            )}
          </HeldBack>
        }
        onEndReached={() => loadMore(query)}
      />
    </HeldScope>
  );
}

function Upcoming() {
  const { t } = useTranslation("live");
  const cards = useCards(300);
  // Unread is quiet: the same streams are in the list under it.
  const friends = useFriendStreams();
  const [category, setCategory] = useState(video.VideoCategory.UNSPECIFIED);
  const query = useUpcoming(category);
  const streams = query.data?.pages.flatMap((page) => page.streams) ?? [];
  return (
    <HeldScope>
      <FlashList
        {...cards.list}
        testID="live-upcoming-list"
        data={streams}
        keyExtractor={(stream) => stream.id}
        ListFooterComponent={<View className="h-12" />}
        refreshControl={<PullRefreshControl refresh={() => query.refetch()} />}
        ListHeaderComponent={
          <View className={`gap-5 pt-2 ${EDGE}`}>
            <FillsDown>
              <StreamShelf
                title={t("browse.friendsUpcoming")}
                loading={friends.isLoading}
                streams={(friends.data ?? []).filter(
                  (stream) => stream.status === live.StreamStatus.UPCOMING,
                )}
                testID="friend-upcoming"
              />
              <View className="pb-3">
                <GenreChips testID="live-category" value={category} onChange={setCategory} />
              </View>
            </FillsDown>
          </View>
        }
        renderItem={({ item }) => (
          <HeldBack className={`pb-5 ${CARD}`}>
            <StreamCard summary={item} />
          </HeldBack>
        )}
        ListEmptyComponent={
          <HeldBack>
            {notRead(query) ? <NotRead query={query} /> : <Nothing of="liveUpcoming" />}
          </HeldBack>
        }
        onEndReached={() => loadMore(query)}
      />
    </HeldScope>
  );
}
