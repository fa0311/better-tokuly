import { useQuery } from "@tanstack/react-query";
import { shorts } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { shiftDate } from "@tokuly/core/format";
import {
  playbackSourceKey,
  SHORT_DAILY_METRICS,
  type ShortDailyMetric,
  shortKeys,
} from "@tokuly/core/shorts";
import { ANALYTICS_RANGES, type AnalyticsRange } from "@tokuly/core/video";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { ChartCard, ColumnChart, RankedBars, StatTile, StatTiles } from "#/components/charts";
import { ChoiceChips } from "#/components/choice-chips";
import { EmptyState, LoadFailed, Page, Skeleton } from "#/components/page";
import { useAccountToday } from "#/features/history/data";
import { ChannelPicker } from "#/features/video/studio/channel-picker";
import { useStudioChannel } from "#/features/video/studio/data";
import { webScreenHref } from "#/features/web/handoff";
import { api } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { ShortCover } from "./cover";
import { useShort } from "./data";

const analyticsClient = () => api().service(shorts.ShortAnalyticsService);

interface Report {
  totals?: shorts.ShortAnalyticsTotals;
  daily: shorts.DailyShortAnalytics[];
  trafficSources: shorts.PlaybackSourceStats[];
  topShorts?: shorts.ShortStats[];
  shortCount?: bigint;
}

/**
 * `/shorts/studio/analytics`: how the shorts of a channel (or one short, `?short=`) are doing
 * over a range of days: counts as they are now, how people watched (once enough of them did),
 * and where they came from.
 */
export function ShortAnalyticsScreen({ shortId }: { shortId?: string }) {
  const { t } = useTranslation("shorts");
  const { query: channelsQuery, channels, channel, select } = useStudioChannel();
  const [days, setDays] = useState<AnalyticsRange>(28);
  const short = useShort(shortId);
  // Days are the channel owner's days: the account's calendar, not the device's.
  const today = useAccountToday();
  const start = shiftDate(today, -(days - 1));
  const range = { startDate: start, endDate: today };
  const subjectId = shortId ? (short.data?.id ?? "") : (channel?.summary?.id ?? "");
  const report = useQuery({
    queryKey: shortKeys.analytics(shortId ? "short" : "channel", subjectId, start, today),
    queryFn: (): Promise<Report> =>
      shortId
        ? analyticsClient().getShortAnalytics({ shortId: subjectId, range })
        : analyticsClient().getChannelShortsAnalytics({ channelId: subjectId, range }),
    enabled: Boolean(subjectId),
  });

  if (!shortId && channelsQuery.isSuccess && channels.length === 0)
    return (
      <Page testID="short-analytics">
        <EmptyState
          emoji="📊"
          title={t("create.needChannel")}
          action={
            <Button onPress={() => router.push(webScreenHref("/studio/channels/new") as never)}>
              {t("create.makeChannel")}
            </Button>
          }
        />
      </Page>
    );
  const failed = [report, shortId ? short : channelsQuery].find((query) => query.isLoadingError);
  return (
    <Page testID="short-analytics">
      {shortId ? (
        <Card className="flex-row items-center gap-3 p-3">
          <ShortCover short={short.data} width={48} />
          <Text numberOfLines={2} className="min-w-0 flex-1 font-bold text-ink">
            {short.data?.caption || t("studio.noCaption")}
          </Text>
          <Button
            testID="short-analytics-channel"
            size="sm"
            variant="secondary"
            onPress={() => router.push("/shorts/studio/analytics")}
          >
            {t("analytics.wholeChannel")}
          </Button>
        </Card>
      ) : (
        <View className="-mx-4">
          <ChannelPicker channels={channels} selectedId={channel?.summary?.id} onSelect={select} />
        </View>
      )}
      <ChoiceChips<AnalyticsRange>
        testID="short-analytics-range"
        label={t("analytics.rangeLabel")}
        value={days}
        onChange={setDays}
        options={ANALYTICS_RANGES.map((value) => ({
          value,
          label: t("analytics.range", { count: value }),
        }))}
      />
      {failed ? (
        <LoadFailed
          compact
          testID="short-analytics-failed"
          namespace="shorts"
          error={failed.error}
          retry={() => void failed.refetch()}
        />
      ) : report.data ? (
        <ReportView report={report.data} />
      ) : (
        <>
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-40 w-full" />
        </>
      )}
    </Page>
  );
}

function ReportView({ report }: { report: Report }) {
  const { t, i18n } = useTranslation("shorts");
  const { colors } = useTheme();
  const [metric, setMetric] = useState<ShortDailyMetric>("views");
  const totals = report.totals;
  const count = (value: bigint | undefined) => compactCount(Number(value ?? 0n), i18n.language);
  // How people watched is only reported for finished days with enough viewers: until then there is
  // nothing to show, not a zero.
  const watched = totals && totals.plays > 0n ? totals : undefined;
  const sourceTotal = report.trafficSources.reduce((sum, entry) => sum + Number(entry.views), 0);
  const watchTime = (seconds: number) => {
    const minutes = Math.round(seconds / 60);
    return minutes >= 60
      ? t("analytics.hours", { hours: (minutes / 60).toFixed(1) })
      : minutes >= 1
        ? t("analytics.minutes", { minutes })
        : t("analytics.seconds", { seconds: Math.round(seconds) });
  };
  return (
    <>
      <ChartCard title={t("analytics.counts")}>
        <StatTiles>
          <StatTile
            testID="short-analytics-views"
            label={t("analytics.metric.views")}
            value={count(totals?.views)}
          />
          {(
            ["uniqueViewers", "likes", "comments", "shares", "saves", "followersGained"] as const
          ).map((key) => (
            <StatTile key={key} label={t(`analytics.metric.${key}`)} value={count(totals?.[key])} />
          ))}
          {report.shortCount !== undefined && (
            <StatTile label={t("analytics.metric.shortCount")} value={count(report.shortCount)} />
          )}
        </StatTiles>
      </ChartCard>

      <ChartCard title={t("analytics.watch")}>
        {watched ? (
          <StatTiles>
            <StatTile
              label={t("analytics.metric.watchRatio")}
              value={`${Math.round(watched.averageWatchRatio * 100)}%`}
            />
            <StatTile label={t("analytics.metric.loops")} value={count(watched.loops)} />
            <StatTile
              label={t("analytics.metric.watchTime")}
              value={watchTime(watched.watchTimeSeconds)}
            />
            <StatTile label={t("analytics.metric.plays")} value={count(watched.plays)} />
          </StatTiles>
        ) : (
          <Text
            testID="short-analytics-not-enough"
            className="rounded-2xl border-2 border-dashed border-line px-4 py-5 text-center font-bold text-ink-soft"
          >
            {t("analytics.notEnough")}
          </Text>
        )}
        <Text className="text-sm text-ink-soft">{t("analytics.watchNote")}</Text>
      </ChartCard>

      <ChartCard title={t("analytics.daily")}>
        <ChoiceChips<ShortDailyMetric>
          testID="short-analytics-metric"
          label={t("analytics.metricLabel")}
          value={metric}
          onChange={setMetric}
          options={SHORT_DAILY_METRICS.map((value) => ({
            value,
            label: t(`analytics.metric.${value}`),
          }))}
        />
        <ColumnChart
          testID="short-analytics-daily"
          title={t("analytics.dailyLabel", { metric: t(`analytics.metric.${metric}`) })}
          points={report.daily.map((day) => {
            const label = day.date.slice(5).replace("-", "/");
            return { value: Number(day[metric]), label, longLabel: label };
          })}
          format={(value) => value.toLocaleString(i18n.language)}
          emptyText={t("analytics.notEnough")}
        />
      </ChartCard>

      <ChartCard title={t("analytics.sources")}>
        <RankedBars
          testID="short-analytics-sources"
          emptyText={t("analytics.noSources")}
          bars={report.trafficSources.map((entry) => {
            const views = Number(entry.views);
            const share = sourceTotal > 0 ? views / sourceTotal : 0;
            return {
              key: String(entry.source),
              label: t(`analytics.source.${playbackSourceKey(entry.source)}`),
              value: views,
              valueText: `${views.toLocaleString(i18n.language)} · ${Math.round(share * 100)}%`,
            };
          })}
        />
      </ChartCard>

      {report.topShorts && report.topShorts.length > 0 && (
        <ChartCard title={t("analytics.top")}>
          {report.topShorts.map(({ short, views }, index) =>
            short ? (
              <Pressable
                key={short.id}
                testID={`short-analytics-top-${short.shortId}`}
                accessibilityRole="link"
                onPress={() => router.push(`/shorts/studio/analytics?short=${short.shortId}`)}
                className="flex-row items-center gap-3"
              >
                <Text className="w-5 text-center font-black text-ink-faint">{index + 1}</Text>
                <ShortCover short={short} width={36} />
                <Text numberOfLines={1} className="min-w-0 flex-1 font-bold text-ink">
                  {short.caption || t("studio.noCaption")}
                </Text>
                <Text className="text-sm font-black text-ink-soft">
                  {t("analytics.viewsCount", { count: count(views) as never })}
                </Text>
                <ChevronRight size={16} color={colors["ink-faint"]} />
              </Pressable>
            ) : null,
          )}
        </ChartCard>
      )}
    </>
  );
}
