import { FlashList } from "@shopify/flash-list";
import { View } from "react-native";
import { LoadMore, loadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { ChannelRow, RecommendedChannels } from "./channel-row";
import { useSubscriptions } from "./data";

/**
 * Every channel the viewer subscribes to, each with its notification level, then channels worth a
 * look; a tap opens a channel's page.
 */
export function SubscriptionsScreen() {
  const subscriptions = useSubscriptions();
  const rows = subscriptions.data?.pages.flatMap((page) => page.subscriptions) ?? [];
  return (
    <View className="flex-1 bg-bg" testID="video-subscriptions">
      <FlashList
        data={rows}
        keyExtractor={(row) => row.channel?.id ?? ""}
        onEndReached={() => loadMore(subscriptions)}
        ListEmptyComponent={
          notRead(subscriptions) ? (
            <NotRead query={subscriptions} />
          ) : (
            <Nothing of="subscriptions" />
          )
        }
        renderItem={({ item }) =>
          item.channel ? (
            <ChannelRow
              testID={`subscription-${item.channel.handle}`}
              channel={item.channel}
              subscribed
              notificationLevel={item.notificationLevel}
            />
          ) : null
        }
        ListFooterComponent={
          <View className="pb-10">
            <LoadMore query={subscriptions} />
            <RecommendedChannels />
          </View>
        }
      />
    </View>
  );
}
