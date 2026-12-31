import { useQuery } from "@tanstack/react-query";
import type { common, video } from "@tokuly/api";
import { formatCount, videoKeys } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Heading } from "#/components/block";
import { UserRow, useHeldChannel } from "#/components/identity";
import { channelClient } from "./data";
import { SubscribeButton } from "./subscribe-button";

/** A channel in a list: face, name, subscribers, and the subscribe button. */
export function ChannelRow({
  channel: given,
  subscribed,
  notificationLevel,
  testID,
}: {
  channel: common.ChannelSummary;
  subscribed: boolean;
  notificationLevel?: video.NotificationLevel;
  testID?: string;
}) {
  const { t, i18n } = useTranslation("video");
  const channel = useHeldChannel(given);
  return (
    <UserRow
      testID={testID}
      channel={channel}
      outlined
      // On a line of its own: after a long handle it would be cut.
      note={t("channel.subscribers", {
        count: Number(channel.subscriberCount),
        formatted: formatCount(i18n.language, channel.subscriberCount),
      })}
    >
      <SubscribeButton
        channel={channel}
        subscribed={subscribed}
        notificationLevel={notificationLevel}
      />
    </UserRow>
  );
}

const RECOMMENDED = 12;

/** Popular channels the viewer does not subscribe to yet; nothing while there are none. */
export function RecommendedChannels() {
  const { t } = useTranslation("video");
  // Unread is quiet: suggestions, under a list that says its own.
  const { data } = useQuery({
    queryKey: [...videoKeys.recommendedChannels, RECOMMENDED],
    queryFn: () => channelClient().listRecommendedChannels({ limit: RECOMMENDED }),
  });
  if (!data?.channels.length) return null;
  return (
    <View testID="recommended-channels" className="gap-2 pt-6">
      <View className="px-4">
        <Heading>{t("subscriptions.recommended")}</Heading>
      </View>
      <View>
        {data.channels.map((channel) => (
          <ChannelRow
            key={channel.id}
            testID={`recommended-${channel.handle}`}
            channel={channel}
            subscribed={false}
          />
        ))}
      </View>
    </View>
  );
}
