import { live, toMillis } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { DEFAULT_TIME_ZONE } from "@tokuly/core/format";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Button } from "#/components/button";
import { ChartCard, TrendChart } from "#/components/charts";
import { EmptyState } from "#/components/page";
import { useMe } from "#/features/session/store";

const { StreamStatus } = live;

/** Streaming needs a channel: where to make one. */
export function NoChannel() {
  const { t } = useTranslation("live");
  return (
    <EmptyState
      emoji="📺"
      title={t("studio.noChannelTitle")}
      body={t("studio.noChannelBody")}
      action={
        <Button testID="live-create-channel" onPress={() => router.push("/studio/channels/new")}>
          {t("studio.createChannel")}
        </Button>
      }
    />
  );
}

/** Where a stream is in its life, spelled out; the colour only backs it up. */
export function StatusChip({ status }: { status: live.StreamStatus }) {
  const { t } = useTranslation("live");
  const [key, paper, ink] =
    status === StreamStatus.LIVE
      ? (["live", "bg-live", "text-white"] as const)
      : status === StreamStatus.ENDED
        ? (["ended", "bg-surface-3", "text-ink-soft"] as const)
        : (["upcoming", "bg-brand-soft", "text-brand-strong"] as const);
  return (
    <Text className={`overflow-hidden rounded-full px-2.5 py-1 text-xs font-black ${paper} ${ink}`}>
      {t(`status.${key}`)}
    </Text>
  );
}

/** How many watched over a stream, on the account's clock; the chart's title carries the peak. */
export function ViewerChart({ samples, title }: { samples: live.ViewerSample[]; title: string }) {
  const { t, i18n } = useTranslation("live");
  const zone = useMe()?.timeZone || DEFAULT_TIME_ZONE;
  if (samples.length < 2) return null;
  const points = samples.map((sample) => {
    const at = sample.at
      ? new Date(toMillis(sample.at)).toLocaleTimeString(i18n.language, {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: zone,
        })
      : "";
    return { value: Number(sample.viewers), label: at, longLabel: at };
  });
  const peak = Math.max(...points.map((point) => point.value));
  return (
    <ChartCard
      testID="viewer-chart"
      title={title}
      figure={t("analytics.peakMark", { formatted: peak.toLocaleString(i18n.language) })}
    >
      <TrendChart
        title={title}
        points={points}
        format={(value) => compactCount(value, i18n.language)}
        emptyText={t("analytics.unavailableTitle")}
      />
    </ChartCard>
  );
}
