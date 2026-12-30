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
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { View } from "react-native";
import { NotRead } from "#/components/page";
import { FlatList, type FlatListRef } from "#/components/scroll-view";
import { useIsCurrentPage } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useAppInFront } from "#/lib/app-state";
import { useShortList } from "./data";
import { ShortSlide } from "./slide";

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
  const list = useShortList(context, options);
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
  if (slides.length === 0)
    return (
      <View className="flex-1 justify-center" testID="shorts-empty">
        <Nothing of="shorts" />
      </View>
    );
  const start = startId
    ? slides.findIndex(({ entry: { short } }) => short.id === startId || short.shortId === startId)
    : 0;
  return (
    <Pager
      slides={slides}
      context={context}
      start={Math.max(0, start)}
      canLoadMore={list.hasNextPage}
      underHeader={underHeader}
      onEnd={() => {
        if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage();
      }}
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
}: {
  slides: FeedSlide[];
  context: FeedContext;
  start: number;
  canLoadMore: boolean;
  underHeader: boolean;
  onEnd(): void;
}) {
  const [height, setHeight] = useState(0);
  const [current, setCurrent] = useState(start);
  const pages = useRef<FlatListRef<FeedSlide>>(null);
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
          data={slides}
          keyExtractor={({ key }) => key}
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
