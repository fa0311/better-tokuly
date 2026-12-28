import { FlashList } from "@shopify/flash-list";
import type { admin } from "@tokuly/api";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChoiceChips } from "#/components/choice-chips";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Skeleton } from "#/components/page";
import { tilesAcross, useLayout } from "#/lib/layout";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { ANNOUNCEMENT_CATEGORIES, categoryKey, NS, useAnnouncements } from "./data";
import { AnnouncementCard } from "./parts";

/** Two columns as soon as each is as wide as the narrowest phone. */
const COLUMNS = { phone: 1, tile: 320 };

/**
 * `/announcements`: the product update log, pinned announcements first, as on the web. The
 * category is the route's parameter, so a link to one category opens it here.
 */
export function AnnouncementsScreen({ category }: { category?: admin.AnnouncementCategory }) {
  const { t, i18n } = useTranslation(NS);
  const list = useAnnouncements(i18n.language, category);
  const announcements = list.data?.pages.flatMap((page) => page.announcements) ?? [];
  const two = tilesAcross(useLayout().width, COLUMNS) > 1;
  // The first and the pinned ones have the whole width; of the others the last one too, when it
  // would stand alone. As on the web.
  const leads = announcements.filter(({ pinned }, index) => pinned || index === 0).length;
  const spansRow = (index: number) =>
    index < leads ||
    (!list.hasNextPage &&
      index === announcements.length - 1 &&
      (announcements.length - leads) % 2 === 1);

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <FlashList
        testID="announcements"
        data={announcements}
        keyExtractor={(announcement) => announcement.id}
        numColumns={two ? 2 : 1}
        overrideItemLayout={(layout, _item, index) => {
          layout.span = two && spansRow(index) ? 2 : 1;
        }}
        extraData={`${two} ${announcements.length} ${list.hasNextPage}`}
        renderItem={({ item, index }) => (
          <View
            className="pb-4"
            style={
              two && !spansRow(index)
                ? (index - leads) % 2 === 0
                  ? { paddingRight: 8 }
                  : { paddingLeft: 8 }
                : undefined
            }
          >
            <AnnouncementCard announcement={item} />
          </View>
        )}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
        refreshControl={<PullRefreshControl refresh={() => list.refetch()} />}
        onEndReached={() => loadMore(list)}
        ListHeaderComponent={
          <View className="gap-4 pb-4">
            <Text className="text-sm leading-5 font-bold text-ink-soft">{t("lead")}</Text>
            <ChoiceChips<string>
              label={t("common:choose.show")}
              rail
              testID="announcement-category"
              value={String(category ?? "")}
              onChange={(value) => router.setParams({ category: value || undefined })}
              options={[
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
              {two ? (
                <View className="flex-row gap-4">
                  <Skeleton className="h-44 flex-1 rounded-card" />
                  <Skeleton className="h-44 flex-1 rounded-card" />
                </View>
              ) : (
                <Skeleton className="h-44 w-full rounded-card" />
              )}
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
