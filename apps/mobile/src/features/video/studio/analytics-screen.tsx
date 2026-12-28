import type { AnalyticsRange } from "@tokuly/core/video";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, NotRead, notRead, Page, Skeleton } from "#/components/page";
import { ChannelAnalytics, RangePicker } from "./analytics";
import { ChannelPicker } from "./channel-picker";
import { useStudioChannel } from "./data";

/** `/studio/analytics`: how a channel is doing; the channel and the period lead everything below. */
export function AnalyticsScreen() {
  const { t } = useTranslation("video");
  const { query, channels, channel, select } = useStudioChannel();
  const [days, setDays] = useState<AnalyticsRange>(28);
  const channelId = channel?.summary?.id;
  return (
    <Page testID="studio-analytics">
      {notRead(query) ? (
        <NotRead query={query} namespace="video" loading={<Skeleton className="h-96 w-full" />} />
      ) : !channelId ? (
        <EmptyState
          emoji="📊"
          title={t("studio.analytics.needChannel")}
          action={
            <Button onPress={() => router.push("/studio/channels/new")}>
              {t("studio.welcome.action")}
            </Button>
          }
        />
      ) : (
        <>
          <View className="-mx-4">
            <ChannelPicker channels={channels} selectedId={channelId} onSelect={select} />
          </View>
          <RangePicker days={days} onChange={setDays} />
          <ChannelAnalytics key={channelId} channelId={channelId} days={days} />
        </>
      )}
    </Page>
  );
}
