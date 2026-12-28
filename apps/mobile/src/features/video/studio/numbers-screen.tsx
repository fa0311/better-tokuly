import { DEFAULT_SPAN, SPANS_OF_A_YEAR } from "@tokuly/core/span";
import {
  NUMBER_KINDS,
  type NumberKind,
  type NumbersSearch,
  parseNumbers,
} from "@tokuly/core/video/numbers";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, NotRead, notRead, Page, Skeleton } from "#/components/page";
import { SpanPicker } from "#/components/span-picker";
import { Tabs } from "#/components/tabs";
import { StreamReports } from "#/features/live/studio/reports";
import { ShortAnalytics, ShortSubject, ShortsAnalytics } from "#/features/shorts/analytics";
import { ChannelAnalytics } from "./analytics";
import { ChannelPicker } from "./channel-picker";
import { useStudioChannel } from "./data";

const LABELS = {
  videos: "common:nav.video",
  shorts: "common:nav.shorts",
  streams: "common:nav.live",
} as const satisfies Record<NumberKind, string>;

/**
 * `/studio/analytics`: how a channel is doing, its videos, its shorts and its streams on one page.
 * The channel and the span lead everything below them; streams are counted one by one and have no span.
 */
export function NumbersScreen() {
  const { t } = useTranslation(["video", "common"]);
  const { kind = "videos", short, span = DEFAULT_SPAN } = parseNumbers(useLocalSearchParams());
  const { query, channels, channel, select } = useStudioChannel();
  const channelId = channel?.summary?.id;
  const go = (next: NumbersSearch) =>
    router.setParams({ kind: next.kind, short: next.short, span: next.span });
  if (notRead(query))
    return (
      <Page testID="studio-analytics">
        <NotRead query={query} namespace="video" loading={<Skeleton className="h-96 w-full" />} />
      </Page>
    );
  if (!channelId)
    return (
      <Page testID="studio-analytics">
        <EmptyState
          emoji="📊"
          title={t("studio.analytics.needChannel")}
          action={
            <Button onPress={() => router.push("/studio/channels/new")}>
              {t("studio.welcome.action")}
            </Button>
          }
        />
      </Page>
    );
  return (
    <Page testID="studio-analytics">
      <Tabs<NumberKind>
        testID="analytics-kind"
        items={NUMBER_KINDS.map((value) => ({ value, label: t(LABELS[value]) }))}
        value={kind}
        onChange={(next) => go({ span, kind: next === "videos" ? undefined : next })}
      />
      {short ? (
        <ShortSubject short={short} onWhole={() => go({ span, kind: "shorts" })} />
      ) : (
        channels.length > 1 && (
          <View className="-mx-4">
            <ChannelPicker channels={channels} selectedId={channelId} onSelect={select} />
          </View>
        )
      )}
      {kind !== "streams" && (
        <SpanPicker
          testID="analytics-span"
          spans={SPANS_OF_A_YEAR}
          value={span}
          onChange={(next) => go({ kind: kind === "shorts" ? kind : undefined, short, span: next })}
        />
      )}
      {kind === "streams" ? (
        <StreamReports key={channelId} channelId={channelId} />
      ) : kind === "videos" ? (
        <ChannelAnalytics key={channelId} channelId={channelId} span={span} />
      ) : short ? (
        <ShortAnalytics key={short} short={short} span={span} />
      ) : (
        <ShortsAnalytics key={channelId} id={channelId} span={span} />
      )}
    </Page>
  );
}
