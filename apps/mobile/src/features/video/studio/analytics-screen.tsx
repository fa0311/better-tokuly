import type { AnalyticsRange } from "@tokuly/core/video";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, LoadFailed, Page, Skeleton } from "#/components/page";
import { webScreenHref } from "#/features/web/handoff";
import { ChannelAnalytics, RangePicker } from "./analytics";
import { ChannelPicker } from "./channel-picker";
import { useStudioChannel } from "./data";

/** `/studio/analytics`: how a channel is doing; the channel and the period lead everything below. */
export function AnalyticsScreen() {
  const { t } = useTranslation("video");
  const { query, channels, channel, select } = useStudioChannel();
  const [days, setDays] = useState<AnalyticsRange>(28);
  const channelId = channel?.summary?.id;
  if (query.isLoadingError)
    return <LoadFailed namespace="video" error={query.error} retry={() => void query.refetch()} />;
  return (
    <Page testID="studio-analytics">
      {query.isPending ? (
        <Skeleton className="h-96 w-full" />
      ) : !channelId ? (
        <EmptyState
          emoji="📊"
          title={t("studio.analytics.needChannel")}
          action={
            <Button onPress={() => router.push(webScreenHref("/studio/channels/new") as never)}>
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
