import { FlashList } from "@shopify/flash-list";
import { formatCount } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { UserRow } from "#/components/identity";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { useSubscriptions } from "./data";

/** Every channel the viewer subscribes to; a tap opens its page. */
export function SubscriptionsScreen() {
  const { t, i18n } = useTranslation("video");
  const subscriptions = useSubscriptions();
  const rows = subscriptions.data?.pages.flatMap((page) => page.subscriptions) ?? [];
  return (
    <View className="flex-1 bg-bg" testID="video-subscriptions">
      <FlashList
        data={rows}
        keyExtractor={(row) => row.channel?.id ?? ""}
        onEndReached={() => subscriptions.hasNextPage && void subscriptions.fetchNextPage()}
        ListEmptyComponent={
          notRead(subscriptions) ? (
            <NotRead query={subscriptions} />
          ) : (
            <EmptyState
              emoji="📺"
              title={t("subscriptions.empty")}
              body={t("subscriptions.emptyBody")}
            />
          )
        }
        renderItem={({ item }) =>
          item.channel ? (
            <UserRow
              testID={`subscription-${item.channel.handle}`}
              channel={item.channel}
              detail={t("channel.subscribers", {
                count: Number(item.channel.subscriberCount),
                formatted: formatCount(i18n.language, item.channel.subscriberCount),
              })}
            />
          ) : null
        }
      />
    </View>
  );
}
