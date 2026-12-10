import { useQuery } from "@tanstack/react-query";
import { compactCount } from "@tokuly/core/engagement";
import type { FeedContext } from "@tokuly/core/shorts";
import { shortKeys } from "@tokuly/core/shorts";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, Text, View } from "react-native";
import { loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { discoveryClient, useHashtag, useShortList } from "./data";
import { ShortGrid, watch } from "./grid";

/** A hashtag: how much it is used, and its shorts, the best ranked first. */
export function HashtagScreen({ tag }: { tag: string }) {
  const { t, i18n } = useTranslation("shorts");
  const context: FeedContext = { kind: "hashtag", key: tag };
  const hashtag = useHashtag(tag);
  const list = useShortList(context);
  const items = list.data?.pages.flatMap((page) => page.entries.map((entry) => entry.short)) ?? [];
  if (list.isPending) return <Spinner />;
  if (list.isLoadingError && items.length === 0)
    return (
      <LoadFailed
        testID="hashtag-failed"
        error={list.error}
        namespace="shorts"
        retry={() => void list.refetch()}
      />
    );
  return (
    <View className="flex-1 bg-bg" testID={`hashtag-${tag}`}>
      <ShortGrid
        shorts={items}
        onPress={(short) => watch(context, short)}
        onEnd={() => loadMore(list)}
        header={
          <View className="gap-1 px-4 py-4">
            <Text className="text-2xl font-black text-ink">#{tag}</Text>
            {hashtag.data && (
              <Text className="text-sm text-ink-soft">
                {t("hashtag.counts", {
                  shorts: compactCount(Number(hashtag.data.shortCount), i18n.language),
                  views: compactCount(Number(hashtag.data.viewCount), i18n.language),
                })}
                {hashtag.data.trendingRank > 0
                  ? ` · ${t("hashtag.trending", { rank: hashtag.data.trendingRank })}`
                  : ""}
              </Text>
            )}
          </View>
        }
        empty={
          <EmptyState emoji="#️⃣" title={t("hashtag.empty", { tag })} body={t("hashtag.emptyBody")} />
        }
      />
    </View>
  );
}

/** `/shorts/tags`, as the web's: the hashtags most used right now, each leading to its shorts. */
export function TrendingTagsScreen() {
  const { t, i18n } = useTranslation("shorts");
  const query = useQuery({
    queryKey: shortKeys.trendingHashtags,
    queryFn: async () => (await discoveryClient().listTrendingHashtags({ limit: 50 })).hashtags,
  });
  if (query.isPending) return <Spinner />;
  if (query.isLoadingError)
    return (
      <LoadFailed
        testID="shorts-tags-failed"
        error={query.error}
        namespace="shorts"
        retry={() => void query.refetch()}
      />
    );
  return (
    <FlatList
      testID="shorts-tags"
      className="flex-1 bg-bg"
      data={query.data}
      keyExtractor={(hashtag) => hashtag.tag}
      contentContainerClassName="py-2"
      ListEmptyComponent={
        <EmptyState emoji="🌱" title={t("tags.empty")} body={t("tags.emptyBody")} />
      }
      renderItem={({ item, index }) => (
        <Pressable
          testID={`shorts-tag-${item.tag}`}
          accessibilityRole="link"
          onPress={() => router.push({ pathname: "/shorts/tag/[tag]", params: { tag: item.tag } })}
          className="min-h-16 flex-row items-center gap-3 px-4 py-2 active:bg-surface-2"
        >
          <View className="size-11 items-center justify-center rounded-2xl border-2 border-ink bg-sun">
            <Text className="font-black text-[#17122b]">{index + 1}</Text>
          </View>
          <View className="min-w-0 flex-1">
            <Text numberOfLines={1} className="font-black text-ink">
              #{item.tag}
            </Text>
            <Text className="text-sm text-ink-soft">
              {t("hashtag.counts", {
                shorts: compactCount(Number(item.shortCount), i18n.language),
                views: compactCount(Number(item.viewCount), i18n.language),
              })}
            </Text>
          </View>
        </Pressable>
      )}
    />
  );
}
