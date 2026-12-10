import { FlashList } from "@shopify/flash-list";
import type { admin } from "@tokuly/api";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Skeleton } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { ANNOUNCEMENT_CATEGORIES, categoryKey, NS, useAnnouncements } from "./data";
import { AnnouncementCard } from "./parts";

/**
 * `/announcements`: the product update log, pinned announcements first, as on the web. The
 * category is the route's parameter, so a link to one category opens it here.
 */
export function AnnouncementsScreen({ category }: { category?: admin.AnnouncementCategory }) {
  const { t, i18n } = useTranslation(NS);
  const list = useAnnouncements(i18n.language, category);
  const announcements = list.data?.pages.flatMap((page) => page.announcements) ?? [];

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <FlashList
        testID="announcements"
        data={list.isSuccess ? announcements : []}
        keyExtractor={(announcement) => announcement.id}
        renderItem={({ item }) => (
          <View className="pb-4">
            <AnnouncementCard announcement={item} />
          </View>
        )}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
        refreshControl={<PullRefreshControl refresh={() => list.refetch()} />}
        onEndReached={() => loadMore(list)}
        ListHeaderComponent={
          <View className="gap-4 pb-4">
            <Text className="text-sm leading-5 font-bold text-ink-soft">{t("lead")}</Text>
            <Tabs<string>
              testID="announcement-category"
              value={String(category ?? "")}
              onChange={(value) => router.setParams({ category: value || undefined })}
              items={[
                { value: "", label: t("all") },
                ...ANNOUNCEMENT_CATEGORIES.map((option) => ({
                  value: String(option),
                  label: t(categoryKey(option)),
                })),
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          list.isPending ? (
            <View className="gap-4" testID="announcements-loading">
              <Skeleton className="h-44 w-full rounded-card" />
              <Skeleton className="h-44 w-full rounded-card" />
            </View>
          ) : list.isLoadingError ? (
            <LoadFailed
              testID="announcements-failed"
              error={list.error}
              retry={() => void list.refetch()}
            />
          ) : (
            <EmptyState
              emoji="📭"
              title={t(category ? "emptyCategory" : "empty")}
              body={category ? undefined : t("emptyBody")}
            />
          )
        }
        ListFooterComponent={<LoadMore query={list} showEnd={announcements.length > 6} />}
      />
    </SafeAreaView>
  );
}
