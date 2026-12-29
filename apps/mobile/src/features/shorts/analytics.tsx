import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { shorts } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { formatNumber } from "@tokuly/core/format";
import {
  playbackSourceKey,
  SHORT_DAILY_METRICS,
  type ShortDailyMetric,
  shortKeys,
} from "@tokuly/core/shorts";
import type { SpanOfAYear } from "@tokuly/core/span";
import { formatWatchTime } from "@tokuly/core/video";
import { numbersHref } from "@tokuly/core/video/numbers";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { ChartCard, RankedBars, StatTile, StatTiles, TrendChart } from "#/components/charts";
import { ChoiceChips } from "#/components/choice-chips";
import { NoReport, reportDay, useSpanDays } from "#/features/video/studio/report";
import { api } from "#/lib/api";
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
 * How the shorts of a channel are doing over a span: counts as they are now, how people watched
 * (once enough of them did), and where they came from. `id` is the channel's.
 */
export function ShortsAnalytics({ id, span }: { id: string; span: SpanOfAYear }) {
  const report = useReport("channel", id, span);
  if (!report.data) return <NoReport report={report} namespace="shorts" />;
  return <ReportView report={report.data} stale={report.isPlaceholderData} span={span} />;
}

/** One short's numbers, under what it is and the way back to the whole channel's. */
export function ShortAnalytics({ short: name, span }: { short: string; span: SpanOfAYear }) {
  const short = useShort(name);
  const report = useReport("short", short.data?.id ?? "", span);
  if (!report.data) return <NoReport report={short.data ? report : short} namespace="shorts" />;
  return <ReportView report={report.data} stale={report.isPlaceholderData} span={span} />;
}

/** Which short the numbers are of, in the place of the choice of a channel. */
export function ShortSubject({ short: name, onWhole }: { short: string; onWhole(): void }) {
  const { t } = useTranslation("shorts");
  const { data: short } = useShort(name);
  return (
    <Card className="flex-row items-center gap-3 p-3">
      <ShortCover short={short} width={48} />
      <Text numberOfLines={2} className="min-w-0 flex-1 font-bold text-ink">
        {short && (short.caption || t("studio.noCaption"))}
      </Text>
      <View className="self-center">
        <Button testID="short-analytics-channel" size="sm" variant="secondary" onPress={onWhole}>
          {t("analytics.wholeChannel")}
        </Button>
      </View>
    </Card>
  );
}

function useReport(of: "short" | "channel", id: string, span: SpanOfAYear) {
  const range = useSpanDays(span);
  return useQuery({
    queryKey: shortKeys.analytics(of, id, range.startDate, range.endDate),
    queryFn: (): Promise<Report> =>
      of === "short"
        ? analyticsClient().getShortAnalytics({ shortId: id, range })
        : analyticsClient().getChannelShortsAnalytics({ channelId: id, range }),
    enabled: Boolean(id),
    // While another span loads, the previous one stays on screen.
    placeholderData: keepPreviousData,
  });
}

function ReportView({
  report,
  stale,
  span,
}: {
  report: Report;
  /** Another span is loading: hold this one, dimmed. */
  stale: boolean;
  span: SpanOfAYear;
}) {
  const { t, i18n } = useTranslation(["shorts", "video"]);
  const [metric, setMetric] = useState<ShortDailyMetric>("views");
  const totals = report.totals;
  const count = (value: bigint | undefined) => compactCount(Number(value ?? 0n), i18n.language);
  // How people watched is only reported for finished days with enough viewers: until then there is
  // nothing to show, not a zero.
  const watched = totals && totals.plays > 0n ? totals : undefined;
  const sourceTotal = report.trafficSources.reduce((sum, entry) => sum + Number(entry.views), 0);
  return (
    <View className={`gap-4 ${stale ? "opacity-50" : ""}`}>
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
              value={formatWatchTime(i18n, watched.watchTimeSeconds)}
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
          rail
          testID="short-analytics-metric"
          label={t("analytics.metricLabel")}
          value={metric}
          onChange={setMetric}
          options={SHORT_DAILY_METRICS.map((value) => ({
            value,
            label: t(`analytics.metric.${value}`),
          }))}
        />
        <TrendChart
          testID="short-analytics-daily"
          title={t("analytics.dailyLabel", { metric: t(`analytics.metric.${metric}`) })}
          points={report.daily.map((day) => ({
            value: Number(day[metric]),
            ...reportDay(day.date, i18n.language),
          }))}
          format={(value) => compactCount(value, i18n.language)}
          emptyText={t("video:studio.analytics.noData")}
        />
      </ChartCard>

      {report.topShorts && (
        <ChartCard title={t("analytics.top")}>
          {report.topShorts.length === 0 && (
            <Text className="py-6 text-center text-sm font-bold text-ink-faint">
              {t("video:studio.analytics.noData")}
            </Text>
          )}
          {report.topShorts.map(({ short, views }, index) =>
            short ? (
              <Pressable
                key={short.id}
                testID={`short-analytics-top-${short.shortId}`}
                accessibilityRole="link"
                onPress={() =>
                  router.push(numbersHref({ kind: "shorts", short: short.shortId, span }))
                }
                className="flex-row items-center gap-3"
              >
                <Text className="w-5 text-center text-sm font-black text-ink-faint">
                  {index + 1}
                </Text>
                <ShortCover short={short} width={36} />
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={2} className="text-sm font-bold text-ink">
                    {short.caption || t("studio.noCaption")}
                  </Text>
                  <Text numberOfLines={1} className="text-xs text-ink-soft">
                    {t("video:card.views", {
                      count: Number(views),
                      formatted: formatNumber(i18n.language, Number(views)),
                    })}
                  </Text>
                </View>
              </Pressable>
            ) : null,
          )}
        </ChartCard>
      )}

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
              valueText: t("video:studio.analytics.viewsShare", {
                formatted: formatNumber(i18n.language, views),
                percent: Math.round(share * 100),
              }),
            };
          })}
        />
      </ChartCard>
    </View>
  );
}
