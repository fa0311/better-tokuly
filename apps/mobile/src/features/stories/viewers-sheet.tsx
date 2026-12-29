import { FlashList } from "@shopify/flash-list";
import { toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { useTranslation } from "react-i18next";
import { Text, useWindowDimensions, View } from "react-native";
import { Heading } from "#/components/block";
import { UserRow } from "#/components/identity";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { Sheet } from "#/components/sheet";
import i18n from "#/lib/i18n";
import { useStoryViewers } from "./data";

/** For the owner: who watched one of their stories and how they reacted, most recent first. */
export function ViewersSheet({
  storyId,
  visible,
  onClose,
}: {
  storyId: string;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("stories");
  const { height } = useWindowDimensions();
  const viewers = useStoryViewers(storyId, visible);
  const rows = viewers.data?.pages.flatMap((page) => page.viewers) ?? [];
  const first = viewers.data?.pages[0];
  return (
    <Sheet visible={visible} onClose={onClose} testID="story-viewers-sheet">
      <View className="-mx-2 flex-shrink" style={{ height: height * 0.6 }}>
        <View className="px-5 pb-2">
          <Heading
            lead={
              first &&
              t("viewers.summary", { views: first.viewCount, reactions: first.reactionCount })
            }
          >
            {t("viewers.title")}
          </Heading>
        </View>
        {notRead(viewers) ? (
          <NotRead query={viewers} compact />
        ) : rows.length === 0 ? (
          <EmptyState emoji="👀" title={t("viewers.empty")} body={t("viewers.emptyBody")} />
        ) : (
          <FlashList
            data={rows}
            keyExtractor={(row) => row.user?.id ?? ""}
            onEndReached={() => viewers.hasNextPage && void viewers.fetchNextPage()}
            renderItem={({ item }) => (
              <UserRow
                user={item.user}
                detail={compactAge(i18n, toMillis(item.viewedAt))}
                onOpen={onClose}
              >
                {item.reaction ? (
                  <Text
                    className="text-2xl"
                    accessibilityLabel={t("viewers.reacted", { emoji: item.reaction })}
                  >
                    {item.reaction}
                  </Text>
                ) : null}
              </UserRow>
            )}
          />
        )}
      </View>
    </Sheet>
  );
}
