import { FlashList } from "@shopify/flash-list";
import type { common } from "@tokuly/api";
import { formatCount } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { UserRow, useHeldChannel } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useSubscriptions } from "./data";

/** Every channel the viewer subscribes to; a tap opens its page. */
export function SubscriptionsScreen() {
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
            <Nothing of="subscriptions" />
          )
        }
        renderItem={({ item }) => (item.channel ? <Subscription channel={item.channel} /> : null)}
      />
    </View>
  );
}

function Subscription({ channel: given }: { channel: common.ChannelSummary }) {
  const { t, i18n } = useTranslation("video");
  const channel = useHeldChannel(given);
  return (
    <UserRow
      testID={`subscription-${channel.handle}`}
      channel={channel}
      detail={t("channel.subscribers", {
        count: Number(channel.subscriberCount),
        formatted: formatCount(i18n.language, channel.subscriberCount),
      })}
    />
  );
}
