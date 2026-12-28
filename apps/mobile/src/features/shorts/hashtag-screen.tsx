import { useQuery } from "@tanstack/react-query";
import { shorts } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import type { FeedContext } from "@tokuly/core/shorts";
import { shortKeys } from "@tokuly/core/shorts";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, NotRead, notRead, Spinner } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { discoveryClient, useHashtag, useShortList } from "./data";
import { ShortGrid, watch } from "./grid";

const { HashtagSort } = shorts;

/** A hashtag: how much it is used, and its shorts, the best ranked first or the newest. */
export function HashtagScreen({ tag }: { tag: string }) {
  const { t, i18n } = useTranslation("shorts");
  const context: FeedContext = { kind: "hashtag", key: tag };
  const hashtag = useHashtag(tag);
  const [sort, setSort] = useState<shorts.HashtagSort>(HashtagSort.TOP);
  const list = useShortList(context, { sort });
  const items = list.data?.pages.flatMap((page) => page.entries.map((entry) => entry.short)) ?? [];
  return (
    <View className="flex-1 bg-bg" testID={`hashtag-${tag}`}>
      <ShortGrid
        shorts={items}
        onPress={(short) => watch(context, short, sort)}
        onEnd={() => loadMore(list)}
        header={
          <View className="gap-2 px-4 py-4">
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
            <ChoiceChips
              testID="hashtag-sort"
              label={t("hashtag.sortLabel")}
              value={sort}
              onChange={setSort}
              options={[
                { value: HashtagSort.TOP, label: t("hashtag.sort.top") },
                { value: HashtagSort.RECENT, label: t("hashtag.sort.recent") },
              ]}
            />
          </View>
        }
        empty={
          notRead(list) ? (
            <NotRead query={list} namespace="shorts" testID="hashtag" />
          ) : (
            <EmptyState
              emoji="🏷️"
              title={t("hashtag.empty", { tag })}
              body={t("hashtag.emptyBody")}
              action={
                <Button
                  testID="hashtag-post"
                  onPress={() => router.push({ pathname: "/shorts/new", params: { tag } })}
                >
                  {t("hashtag.post")}
                </Button>
              }
            />
          )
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
      ListEmptyComponent={<Nothing of="shortTags" />}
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
