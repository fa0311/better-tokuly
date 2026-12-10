import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { useMyCommunities } from "./data";
import { CommunityIcon } from "./parts";

/**
 * `/share-thread?url=`: sharing a link as a new thread. The person picks one
 * of their communities; its composer opens with the link, which the thread
 * draws as a card once posted.
 */
export function ShareToThreadScreen({ url }: { url: string }) {
  const { t } = useTranslation("community");
  const mine = useMyCommunities();
  if (mine.isPending) return <Spinner />;
  if (mine.isLoadingError)
    return (
      <LoadFailed error={mine.error} namespace="community" retry={() => void mine.refetch()} />
    );
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="share-thread-screen">
      <FlashList
        data={mine.communities ?? []}
        keyExtractor={(each) => each.id}
        renderItem={({ item }) => (
          <Pressable
            testID={`share-community-${item.handle}`}
            accessibilityRole="button"
            // The composer takes this screen's place: back from it leaves the share.
            onPress={() =>
              router.replace(`/g/${item.handle}/new?share=${encodeURIComponent(url)}` as never)
            }
            className="flex-row items-center gap-3 border-b border-line bg-surface px-4 py-3 active:bg-surface-2"
          >
            <CommunityIcon community={item} />
            <Text numberOfLines={1} className="flex-1 text-base font-black text-ink">
              {item.name}
            </Text>
          </Pressable>
        )}
        onEndReached={() => loadMore(mine)}
        ListFooterComponent={<LoadMore query={mine} />}
        ListEmptyComponent={<EmptyState emoji="🏘️" title={t("shareTo.none")} />}
      />
    </SafeAreaView>
  );
}
