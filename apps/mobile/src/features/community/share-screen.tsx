import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { useEmojiText } from "#/features/emoji/emoji-text";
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
  const withEmoji = useEmojiText();
  if (notRead(mine)) return <NotRead query={mine} loading={<Spinner />} namespace="community" />;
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
              {withEmoji(item.name, 18)}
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
