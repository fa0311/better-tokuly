import { useInfiniteQuery } from "@tanstack/react-query";
import { miniAppPageHref, miniAppQueries } from "@tokuly/core/miniapps";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Heading } from "#/components/block";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { type dev, miniAppClient } from "./api";
import { RowContent } from "./parts";

type Line =
  | { key: string; heading: string }
  | { key: string; failed: true }
  | { key: string; more: true }
  | { key: string; miniApp: dev.MiniApp };

/** The mini apps the person uses, then every approved one, newest first, searched by name. */
export function StoreScreen({ query: initial = "" }: { query?: string }) {
  const { t } = useTranslation("miniapps");
  const [text, setText] = useState(initial);
  const [query] = useDebounce(text.trim(), 300);
  const mine = useInfiniteQuery(miniAppQueries.mine(miniAppClient));
  const store = useInfiniteQuery(miniAppQueries.store(miniAppClient, query));
  const own = query ? [] : (mine.data?.pages.flatMap((page) => page.miniApps) ?? []);
  const ownFailed = !query && mine.isLoadingError;
  const all = store.data?.pages.flatMap((page) => page.miniApps) ?? [];
  const lines: Line[] = [
    ...(own.length > 0 || ownFailed ? [{ key: "mine", heading: t("store.mine") }] : []),
    ...(ownFailed ? [{ key: "mine:failed", failed: true as const }] : []),
    ...own.map((miniApp) => ({ key: `mine:${miniApp.appId}`, miniApp })),
    ...(own.length > 0 && mine.hasNextPage ? [{ key: "mine:more", more: true as const }] : []),
    { key: "all", heading: t("store.all") },
    ...all.map((miniApp) => ({ key: miniApp.appId, miniApp })),
  ];
  return (
    <View className="flex-1 bg-bg" testID="mini-app-store">
      <View className="px-4 pt-3 pb-2">
        <SearchField
          testID="mini-app-search"
          value={text}
          onChange={setText}
          placeholder={t("store.search")}
          maxLength={50}
        />
      </View>
      {/* The person's own stand above the store: it waits until both are known. */}
      {mine.isPending || notRead(store) ? (
        <NotRead query={mine.isPending ? [mine, store] : store} />
      ) : (
        <FlashList
          testID="mini-app-list"
          data={lines}
          keyExtractor={(line) => line.key}
          getItemType={(line) =>
            "miniApp" in line ? "row" : "heading" in line ? "heading" : "other"
          }
          contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 24 }}
          refreshControl={
            <PullRefreshControl refresh={() => Promise.all([mine.refetch(), store.refetch()])} />
          }
          onEndReached={() => loadMore(store)}
          ListFooterComponent={
            all.length === 0 ? (
              <EmptyState emoji="✨" title={query ? t("store.noMatch") : t("store.empty")} />
            ) : (
              <LoadMore query={store} />
            )
          }
          renderItem={({ item }) =>
            "heading" in item ? (
              <View className="px-2 pt-4 pb-1">
                <Heading level={3}>{item.heading}</Heading>
              </View>
            ) : "failed" in item ? (
              <NotRead compact query={mine} />
            ) : "more" in item ? (
              <LoadMore button testID="my-mini-apps-more" query={mine} />
            ) : (
              <Pressable
                testID="mini-app-store-item"
                accessibilityRole="button"
                accessibilityLabel={item.miniApp.name}
                onPress={() => router.push(miniAppPageHref(item.miniApp.appId) as never)}
                className="flex-row items-center gap-3 rounded-2xl p-2 active:bg-surface-2"
              >
                <RowContent miniApp={item.miniApp} />
              </Pressable>
            )
          }
        />
      )}
    </View>
  );
}
