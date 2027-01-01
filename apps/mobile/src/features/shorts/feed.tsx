import { useQueryClient } from "@tanstack/react-query";
import type { shorts } from "@tokuly/api";
import {
  type FeedContext,
  type FeedSlide,
  type ListOptions,
  pageOf,
  playbackSource,
  slideLoad,
  slidesOf,
} from "@tokuly/core/shorts";
import { useFocusEffect } from "expo-router";
import {
  type ReactElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, NotRead, Spinner } from "#/components/page";
import { FlatList, type FlatListRef } from "#/components/scroll-view";
import { useIsCurrentPage } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useAppInFront } from "#/lib/app-state";
import { listQuery, useShortList } from "./data";
import { ShortSlide } from "./slide";
import { ToForYou } from "./to-for-you";

/** After the last short: what comes next, or that this was all. */
const END = "end";
type Page = FeedSlide | typeof END;

/**
 * A swipe feed: one short a screen, the one on screen playing and the next
 * loading ahead (`slideLoad`). The list behind it is a feed context, so a
 * short tapped in a grid opens inside the list already loaded.
 */
export function ShortsFeed({
  context,
  options,
  startId,
  pinned,
  underHeader = false,
}: {
  context: FeedContext;
  /** The order the list was in, where it has several. */
  options?: ListOptions;
  startId?: string;
  pinned?: shorts.Short;
  /** It begins under a header, and not at the top of the window under the system's bar. */
  underHeader?: boolean;
}) {
  // The feeds of who the viewer follows and of their friends begin with what they have not seen.
  const startsUnseen = context.kind === "following" || context.kind === "friends";
  const [skipSeen, setSkipSeen] = useState(startsUnseen);
  const [round, setRound] = useState(0);
  const queryClient = useQueryClient();
  const list = useShortList(context, { ...options, skipSeen });
  const pages = (list.data?.pages ?? []).map((page, index) => ({
    param: list.data?.pageParams[index] as string,
    entries: page.entries,
  }));
  const slides = slidesOf(
    pages,
    pinned && { short: pinned, own: pageOf(pages, pinned.id) },
  ).flatMap((page) => page.slides);
  if (!pinned && (list.isPending || list.isLoadingError))
    return (
      <View className="flex-1 justify-center">
        <NotRead query={list} namespace="shorts" testID="shorts-feed" />
      </View>
    );
  const caughtUp = skipSeen && !list.hasNextPage;
  if (slides.length === 0 && !caughtUp)
    return (
      <View className="flex-1 justify-center" testID="shorts-empty">
        <NoShorts of={context.kind} />
      </View>
    );
  const start = startId
    ? slides.findIndex(({ entry: { short } }) => short.id === startId || short.shortId === startId)
    : 0;
  return (
    <Pager
      key={`${skipSeen}-${round}`}
      slides={slides}
      context={context}
      start={Math.max(0, start)}
      canLoadMore={list.hasNextPage}
      underHeader={underHeader}
      onEnd={() => {
        if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage();
      }}
      end={
        list.hasNextPage || list.isPending ? (
          <Spinner />
        ) : (
          <FeedEnd
            context={context}
            onShowSeen={caughtUp ? () => setSkipSeen(false) : undefined}
            onAgain={() => {
              setRound((before) => before + 1);
              void queryClient.resetQueries({ queryKey: listQuery({ kind: "forYou" }).queryKey });
            }}
          />
        )
      }
    />
  );
}

/** A feed with nothing in it yet: who would fill it. */
function NoShorts({ of }: { of: FeedContext["kind"] }) {
  const { t } = useTranslation("shorts");
  if (of === "following")
    return (
      <EmptyState
        emoji="📡"
        title={t("feed.emptyFollowing")}
        body={t("feed.emptyFollowingBody")}
        action={<ToForYou />}
      />
    );
  return <Nothing of={of === "friends" ? "friendsShorts" : "shorts"} />;
}

/** What stands after the last short, as on the web: the way on. */
function FeedEnd({
  context,
  onShowSeen,
  onAgain,
}: {
  context: FeedContext;
  /** The feed left out what was seen already, and can show it. */
  onShowSeen?: () => void;
  onAgain(): void;
}) {
  const { t } = useTranslation("shorts");
  if (onShowSeen)
    return (
      <EmptyState
        testID="shorts-caught-up"
        emoji="✨"
        title={t("feed.caughtUp")}
        body={t("feed.caughtUpBody")}
        action={
          <View className="items-center gap-2">
            <Button testID="shorts-show-seen" variant="lime" center onPress={onShowSeen}>
              {t("feed.showSeen")}
            </Button>
            <ToForYou />
          </View>
        }
      />
    );
  const recommended = context.kind === "forYou" || context.kind === "link";
  return (
    <EmptyState
      testID="shorts-end"
      emoji="🎉"
      title={t("feed.end")}
      body={recommended ? t("feed.endBody") : undefined}
      action={
        recommended ? (
          <Button testID="shorts-again" variant="lime" center onPress={onAgain}>
            {t("feed.again")}
          </Button>
        ) : (
          <ToForYou />
        )
      }
    />
  );
}

function Pager({
  slides,
  context,
  start,
  canLoadMore,
  underHeader,
  onEnd,
  end,
}: {
  slides: FeedSlide[];
  context: FeedContext;
  start: number;
  canLoadMore: boolean;
  underHeader: boolean;
  onEnd(): void;
  /** The page after the last short. */
  end: ReactElement;
}) {
  const [height, setHeight] = useState(0);
  const [current, setCurrent] = useState(start);
  const pages = useRef<FlatListRef<Page>>(null);
  const shown = useRef(start);
  shown.current = current;
  // The slides are as tall as the feed: in a window of another height the same short stays on screen.
  useLayoutEffect(() => {
    if (height > 0)
      pages.current?.scrollToOffset({ offset: height * shown.current, animated: false });
  }, [height]);
  const inFront = useAppInFront();
  const [focused, setFocused] = useState(true);
  const source = playbackSource(context);

  // Nothing plays while the app is in the background, or another screen is in front.
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  const onViewable = useRef(
    ({ viewableItems }: { viewableItems: { index?: number | null; isViewable: boolean }[] }) => {
      const shown = viewableItems.find((item) => item.isViewable)?.index;
      if (typeof shown === "number") setCurrent(shown);
    },
  ).current;
  // A feed beside the one on screen (`TabPages`) is drawn, so a swipe shows it, but plays nothing.
  const onScreen = useIsCurrentPage();
  const watching = inFront && focused && onScreen;

  // Two shorts before the end, the next page is asked for (whatever the list's own scrolling says).
  const ahead = useRef(onEnd);
  ahead.current = onEnd;
  const nearEnd = current >= slides.length - 2;
  useEffect(() => {
    if (nearEnd && canLoadMore) ahead.current();
  }, [nearEnd, canLoadMore]);

  return (
    <View
      testID="shorts-feed"
      className="flex-1 bg-black"
      onLayout={(event) => setHeight(Math.round(event.nativeEvent.layout.height))}
    >
      {height > 0 && (
        <FlatList
          ref={pages}
          data={[...slides, END] satisfies Page[]}
          keyExtractor={(page) => (page === END ? END : page.key)}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          initialScrollIndex={start}
          getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
          windowSize={5}
          initialNumToRender={3}
          maxToRenderPerBatch={3}
          viewabilityConfig={{ itemVisiblePercentThreshold: 80 }}
          onViewableItemsChanged={onViewable}
          onEndReachedThreshold={2}
          onEndReached={onEnd}
          renderItem={({ item, index }) => {
            if (item === END)
              return (
                <View style={{ height }} className="justify-center">
                  {end}
                </View>
              );
            const load = slideLoad(index, current);
            return (
              <ShortSlide
                entry={item.entry}
                index={index}
                height={height}
                source={source}
                underHeader={underHeader}
                load={load === "playing" && !watching ? "preloading" : load}
              />
            );
          }}
        />
      )}
    </View>
  );
}
