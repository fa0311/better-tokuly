import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { video } from "@tokuly/api";
import { formatDate, formatNumber, relativeTime } from "@tokuly/core/format";
import { DEFAULT_SPAN, reportDay, SPANS_OF_A_YEAR, type SpanOfAYear } from "@tokuly/core/span";
import {
  formatClock,
  formatCount,
  formatWatchTime,
  trafficSourceKey,
  videoKeys,
  writtenViews,
} from "@tokuly/core/video";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import {
  ChartCard,
  type ChartPoint,
  ColumnChart,
  RankedBars,
  TrendChart,
} from "#/components/charts";
import { ChoiceChips } from "#/components/choice-chips";
import { StatTile, StatTiles } from "#/components/facts";
import { FillsDown, Held } from "#/components/held";
import { Skeleton } from "#/components/page";
import { SpanPicker } from "#/components/span-picker";
import { useAccountTimeZone } from "#/features/history/data";
import { api } from "#/lib/api";
import { Thumbnail } from "../video-card";
import { NoReport, useSpanDays } from "./report";

const analyticsClient = () => api().service(video.StudioAnalyticsService);

type Metric = "views" | "watchTime" | "subscribers";

interface Report {
  totals?: video.AnalyticsTotals;
  daily: video.DailyAnalytics[];
  trafficSources: video.TrafficSourceStats[];
}

/** Headline numbers, the daily trend and where viewers came from: what a channel and a video share. */
function ReportView({
  report,
  stale,
  subscriberCount,
  children,
}: {
  report: Report;
  /** A newer period is loading: hold this one, dimmed. */
  stale: boolean;
  subscriberCount?: bigint;
  children?: ReactNode;
}) {
  const { t, i18n } = useTranslation("video");
  const [metric, setMetric] = useState<Metric>("views");
  const totals = report.totals;
  const number = (value: number | bigint) => formatNumber(i18n.language, Number(value));
  const count = (value: number | bigint) => formatCount(i18n.language, value);
  const points: ChartPoint[] = report.daily.map((entry) => ({
    value:
      metric === "views"
        ? Number(entry.views)
        : metric === "watchTime"
          ? entry.watchTimeSeconds
          : Number(entry.subscribersGained),
    ...reportDay(entry.date, i18n.language),
  }));
  const totalViews = report.trafficSources.reduce((sum, source) => sum + Number(source.views), 0);
  return (
    <View className={`gap-4 ${stale ? "opacity-50" : ""}`}>
      <StatTiles>
        <StatTile
          testID="analytics-views"
          label={t("studio.analytics.views")}
          value={count(totals?.views ?? 0n)}
          detail={t("studio.analytics.uniqueViewers", {
            count: Number(totals?.uniqueViewers ?? 0n),
            formatted: count(totals?.uniqueViewers ?? 0n),
          })}
        />
        <StatTile
          label={t("studio.analytics.watchTime")}
          value={formatWatchTime(i18n, totals?.watchTimeSeconds ?? 0)}
          detail={t("studio.analytics.averageView", {
            time: formatClock(totals?.averageViewDurationSeconds ?? 0),
          })}
        />
        <StatTile
          label={t("studio.analytics.subscribers")}
          before="+"
          value={totals?.subscribersGained ?? 0n}
          detail={
            subscriberCount === undefined
              ? t("studio.analytics.subscribersLost", {
                  formatted: number(totals?.subscribersLost ?? 0n),
                })
              : t("studio.analytics.subscribersNow", {
                  formatted: number(subscriberCount),
                  lost: number(totals?.subscribersLost ?? 0n),
                })
          }
        />
        <StatTile
          label={t("studio.analytics.likes")}
          value={count(totals?.likes ?? 0n)}
          detail={t("studio.analytics.dislikes", {
            count: Number(totals?.dislikes ?? 0n),
            formatted: count(totals?.dislikes ?? 0n),
          })}
        />
      </StatTiles>

      <ChartCard title={t(`studio.analytics.daily.${metric}`)}>
        <ChoiceChips<Metric>
          testID="analytics-metric"
          label={t("common:choose.show")}
          value={metric}
          onChange={setMetric}
          options={[
            { value: "views", label: t("studio.analytics.views") },
            { value: "watchTime", label: t("studio.analytics.watchTime") },
            { value: "subscribers", label: t("studio.analytics.newSubscribers") },
          ]}
        />
        <TrendChart
          testID="analytics-trend"
          title={t(`studio.analytics.daily.${metric}`)}
          points={points}
          format={(value) =>
            metric === "watchTime"
              ? formatWatchTime(i18n, value)
              : value >= 10_000
                ? count(value)
                : number(Math.round(value))
          }
          emptyText={t("studio.analytics.noData")}
        />
      </ChartCard>

      {children}

      <ChartCard title={t("studio.analytics.traffic")}>
        <RankedBars
          testID="analytics-traffic"
          emptyText={t("studio.analytics.noData")}
          bars={report.trafficSources.map((source) => ({
            key: String(source.source),
            label: t(`traffic.${trafficSourceKey(source.source)}`),
            value: Number(source.views),
            valueText: t("studio.analytics.viewsShare", {
              formatted: number(source.views),
              percent: totalViews > 0 ? Math.round((Number(source.views) / totalViews) * 100) : 0,
            }),
          }))}
        />
      </ChartCard>
    </View>
  );
}

/** A channel's numbers over the period: right now, totals, trend, traffic and its most watched videos. */
export function ChannelAnalytics({ channelId, span }: { channelId: string; span: SpanOfAYear }) {
  const { t, i18n } = useTranslation("video");
  const days = useSpanDays(span);
  const timeZone = useAccountTimeZone();
  const report = useQuery({
    queryKey: videoKeys.channelAnalytics(channelId, days.startDate, days.endDate),
    queryFn: () =>
      analyticsClient().getChannelAnalytics({ channelId, range: { ...days, timeZone } }),
    // While another period loads, the previous one stays on screen.
    placeholderData: keepPreviousData,
  });
  const { data } = report;
  if (!data) return <NoReport report={report} namespace="video" />;
  return (
    <View className="gap-4">
      <FillsDown>
        <RealtimeCard target={{ case: "channelId", value: channelId }} />
        <ReportView
          report={data}
          stale={report.isPlaceholderData}
          subscriberCount={data.subscriberCount}
        >
          <ChartCard title={t("studio.analytics.topVideos")}>
            {data.topVideos.length === 0 ? (
              <Text className="py-6 text-center text-sm font-bold text-ink-faint">
                {t("studio.analytics.noData")}
              </Text>
            ) : (
              data.topVideos.map(({ video: summary, views, watchTimeSeconds }, index) =>
                summary ? (
                  <Pressable
                    key={summary.id}
                    testID={`analytics-top-${summary.shortId}`}
                    accessibilityRole="link"
                    onPress={() => router.push(`/studio/videos/${summary.shortId}?tab=analytics`)}
                    className="flex-row items-center gap-3"
                  >
                    <Text className="w-5 text-center text-sm font-black text-ink-faint">
                      {index + 1}
                    </Text>
                    <Thumbnail summary={summary} width={96} />
                    <View className="min-w-0 flex-1">
                      <Text numberOfLines={2} className="text-sm font-bold text-ink">
                        {summary.title}
                      </Text>
                      <Text numberOfLines={1} className="text-xs text-ink-soft">
                        {`${t("card.views", { count: Number(views), formatted: writtenViews(i18n.language, views, "analytics") })} · ${formatWatchTime(i18n, watchTimeSeconds)}`}
                      </Text>
                    </View>
                  </Pressable>
                ) : null,
              )
            )}
          </ChartCard>
        </ReportView>
      </FillsDown>
    </View>
  );
}

/** One video's numbers: the shared report, and how much of the audience still watches at each moment. */
export function VideoAnalytics({
  videoId,
  durationSeconds,
}: {
  videoId: string;
  durationSeconds: number;
}) {
  const { t } = useTranslation("video");
  const [span, setSpan] = useState<SpanOfAYear>(DEFAULT_SPAN);
  const days = useSpanDays(span);
  const timeZone = useAccountTimeZone();
  const report = useQuery({
    queryKey: videoKeys.videoAnalytics(videoId, days.startDate, days.endDate),
    queryFn: () => analyticsClient().getVideoAnalytics({ videoId, range: { ...days, timeZone } }),
    placeholderData: keepPreviousData,
  });
  const { data } = report;
  // A hundred values: the share of sessions that watched each hundredth of the video.
  const retention: ChartPoint[] = (data?.retention ?? []).map((share, index) => {
    const at = formatClock((index / 100) * durationSeconds);
    return { value: share, label: at, longLabel: t("studio.analytics.retentionAt", { time: at }) };
  });
  return (
    <View testID="video-analytics" className="gap-4">
      <SpanPicker testID="analytics-span" spans={SPANS_OF_A_YEAR} value={span} onChange={setSpan} />
      {data ? (
        <FillsDown>
          <RealtimeCard target={{ case: "videoId", value: videoId }} />
          <ReportView report={data} stale={report.isPlaceholderData}>
            <ChartCard
              title={t("studio.analytics.retention")}
              figure={retention.length > 0 ? t("studio.analytics.retentionLead") : undefined}
            >
              {retention.length === 0 ? (
                <Text className="py-6 text-center text-sm font-bold text-ink-faint">
                  {t("studio.analytics.noRetention")}
                </Text>
              ) : (
                <TrendChart
                  testID="analytics-retention"
                  title={t("studio.analytics.retention")}
                  points={retention}
                  max={1}
                  format={(share) => `${Math.round(share * 100)}%`}
                  emptyText={t("studio.analytics.noRetention")}
                />
              )}
            </ChartCard>
          </ReportView>
        </FillsDown>
      ) : (
        <NoReport report={report} namespace="video" />
      )}
    </View>
  );
}

/** Views of the last 48 hours and the last hour, read again every minute while the page is open. */
function RealtimeCard({ target }: { target: { case: "channelId" | "videoId"; value: string } }) {
  const { t, i18n } = useTranslation("video");
  // Unread is quiet: the report below says what is wrong; a second apology would only be noise.
  const realtime = useQuery({
    queryKey: videoKeys.realtimeAnalytics(
      target.case === "channelId" ? "channel" : "video",
      target.value,
    ),
    queryFn: () => analyticsClient().getRealtimeAnalytics({ target }),
    refetchInterval: 60_000,
  });
  if (realtime.isPending)
    return (
      <Held>
        <Skeleton className="h-56 w-full" />
      </Held>
    );
  const { data } = realtime;
  if (!data) return null;
  const now = realtime.dataUpdatedAt;
  const series = (views: bigint[], unit: "hour" | "minute"): ChartPoint[] =>
    views.map((value, index) => {
      const ago = views.length - 1 - index;
      return {
        value: Number(value),
        label: ago === 0 ? t("studio.analytics.now") : relativeTime(i18n.language, ago, unit),
        longLabel: formatDate(
          i18n.language,
          now - ago * (unit === "hour" ? 3_600_000 : 60_000),
          unit === "hour" ? "dayNumericHour" : "time",
        ),
      };
    });
  const count = (value: number) =>
    t("card.views", { count: value, formatted: writtenViews(i18n.language, value, "analytics") });
  const parts = [
    {
      key: "hours",
      total: data.viewsLast48Hours,
      label: t("studio.analytics.last48Hours"),
      points: series(data.viewsPerHour, "hour"),
    },
    {
      key: "minutes",
      total: data.viewsLast60Minutes,
      label: t("studio.analytics.last60Minutes"),
      points: series(data.viewsPerMinute, "minute"),
    },
  ];
  return (
    <ChartCard
      testID="analytics-realtime"
      title={t("studio.analytics.realtime")}
      figure={
        <View className="flex-row items-center gap-1.5">
          <View className="size-2.5 rounded-full bg-live" />
          <Text className="text-sm font-bold text-ink-soft">{t("studio.analytics.live")}</Text>
        </View>
      }
    >
      {parts.map(({ key, total, label, points }) => (
        <View key={key}>
          <Text className="text-3xl font-black text-ink">{formatCount(i18n.language, total)}</Text>
          <Text className="mb-1 text-xs font-bold text-ink-soft">{label}</Text>
          <ColumnChart
            compact
            testID={`analytics-${key}`}
            title={label}
            points={points}
            format={count}
            emptyText={t("studio.analytics.noViewsYet")}
          />
        </View>
      ))}
    </ChartCard>
  );
}
