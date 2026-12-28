import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { video } from "@tokuly/api";
import { relativeTime } from "@tokuly/core/format";
import { DEFAULT_SPAN, SPANS_OF_A_YEAR, type SpanOfAYear } from "@tokuly/core/span";
import { trafficSourceKey } from "@tokuly/core/video";
import { type ReactNode, useState } from "react";
import {
  ChartCard,
  type ChartPoint,
  ColumnChart,
  RankedBars,
  StatTile,
  TrendChart,
} from "#/components/ui/charts";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Held } from "#/components/ui/held";
import { notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { SpanPicker } from "#/components/ui/span-picker";
import { NoReport, reportDay, TopCard, useSpanDays } from "#/features/creator-studio/report";
import { useAccountTimeZone } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { analyticsClient, videoKeys } from "../api";
import { formatClock, formatCount, formatWatchTime } from "../format";
import { Thumbnail } from "../video-card";

type Metric = "views" | "watchTime" | "subscribers";

interface Report {
  totals?: video.AnalyticsTotals;
  daily: video.DailyAnalytics[];
  trafficSources: video.TrafficSourceStats[];
}

/** Headline numbers, the daily trend and where viewers came from: the part channel and video analytics share. */
function ReportView({
  report,
  stale,
  subscriberCount,
  children,
}: {
  report: Report /** A newer period is loading: hold this one, dimmed. */;
  stale: boolean;
  subscriberCount?: bigint;
  children?: ReactNode;
}) {
  const { t, i18n } = useTranslation("video");
  const [metric, setMetric] = useState<Metric>("views");
  const totals = report.totals;
  const number = (value: number | bigint) => Number(value).toLocaleString(i18n.language);

  const points: ChartPoint[] = report.daily.map((entry) => ({
    value:
      metric === "views"
        ? Number(entry.views)
        : metric === "watchTime"
          ? entry.watchTimeSeconds
          : Number(entry.subscribersGained),
    ...reportDay(entry.date, i18n.language),
  }));
  const format = (value: number) =>
    metric === "watchTime"
      ? formatWatchTime(value)
      : value >= 10_000
        ? formatCount(value)
        : number(Math.round(value));
  const totalViews = report.trafficSources.reduce((sum, source) => sum + Number(source.views), 0);

  return (
    <div className={cn("flex flex-col gap-4 transition-opacity", stale && "opacity-50")}>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile
          label={t("studio.analytics.views")}
          value={formatCount(totals?.views ?? 0n)}
          detail={t("studio.analytics.uniqueViewers", {
            count: Number(totals?.uniqueViewers ?? 0n),
            formatted: formatCount(totals?.uniqueViewers ?? 0n),
          })}
        />
        <StatTile
          label={t("studio.analytics.watchTime")}
          value={formatWatchTime(totals?.watchTimeSeconds ?? 0)}
          detail={t("studio.analytics.averageView", {
            time: formatClock(totals?.averageViewDurationSeconds ?? 0),
          })}
        />
        <StatTile
          label={t("studio.analytics.subscribers")}
          value={`+${number(totals?.subscribersGained ?? 0n)}`}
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
          value={formatCount(totals?.likes ?? 0n)}
          detail={t("studio.analytics.dislikes", {
            count: Number(totals?.dislikes ?? 0n),
            formatted: formatCount(totals?.dislikes ?? 0n),
          })}
        />
      </div>

      <ChartCard title={t(`studio.analytics.daily.${metric}`)}>
        <ChoiceChips<Metric>
          label={t("common:choose.show")}
          className="mb-4"
          value={metric}
          onChange={setMetric}
          options={[
            { value: "views", label: t("studio.analytics.views") },
            { value: "watchTime", label: t("studio.analytics.watchTime") },
            { value: "subscribers", label: t("studio.analytics.newSubscribers") },
          ]}
        />
        <TrendChart
          title={t(`studio.analytics.daily.${metric}`)}
          points={points}
          format={format}
          emptyText={t("studio.analytics.noData")}
          positionHeader={t("studio.analytics.date")}
          keyboardLabel={t("studio.analytics.keyboard")}
        />
      </ChartCard>

      {children}

      <ChartCard title={t("studio.analytics.traffic")}>
        <RankedBars
          title={t("studio.analytics.traffic")}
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
    </div>
  );
}

/** A channel's analytics over the chosen period: totals, trend, traffic, its most watched videos, and what is happening right now. */
export function ChannelAnalytics({ channelId, span }: { channelId: string; span: SpanOfAYear }) {
  const { t, i18n } = useTranslation("video");
  const timeZone = useAccountTimeZone();
  const days = useSpanDays(span);
  const report = useQuery({
    queryKey: videoKeys.channelAnalytics(channelId, days.startDate, days.endDate),
    queryFn: () =>
      analyticsClient().getChannelAnalytics({ channelId, range: { ...days, timeZone } }),
    // While another period loads, the previous one stays on screen.
    placeholderData: (previous) => previous,
  });
  if (notRead(report)) return <NoReport report={report} namespace="video" />;
  const data = report.data;

  return (
    <div className="flex flex-col gap-4">
      <RealtimeCard target={{ case: "channelId", value: channelId }} />
      <ReportView
        report={data}
        stale={report.isPlaceholderData}
        subscriberCount={data.subscriberCount}
      >
        <TopCard title={t("studio.analytics.topVideos")} empty={data.topVideos.length === 0}>
          {data.topVideos.map(
            (entry, index) =>
              entry.video && (
                <TopVideo
                  key={entry.video.id}
                  rank={index + 1}
                  entry={entry}
                  language={i18n.language}
                />
              ),
          )}
        </TopCard>
      </ReportView>
    </div>
  );
}

function TopVideo({
  rank,
  entry,
  language,
}: {
  rank: number;
  entry: video.VideoStats;
  language: string;
}) {
  const { t } = useTranslation("video");
  const summary = entry.video;
  if (!summary) return null;
  return (
    <li>
      <Link
        to="/studio/videos/$videoId"
        params={{ videoId: summary.shortId }}
        search={{ tab: "analytics" }}
        className="flex items-center gap-3 rounded-2xl p-1.5 hover:bg-surface-2"
      >
        <span className="w-5 shrink-0 text-center text-sm font-black text-ink-faint tabular-nums">
          {rank}
        </span>
        <Thumbnail video={summary} sizes={96} className="w-24 shrink-0 rounded-lg" />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-sm leading-snug font-bold">{summary.title}</span>
          <span className="block truncate text-xs text-ink-soft">
            {t("card.views", {
              count: Number(entry.views),
              formatted: Number(entry.views).toLocaleString(language),
            })}
            ・{formatWatchTime(entry.watchTimeSeconds)}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** One video's analytics: the shared report plus how much of the audience is still watching at each moment. */
export function VideoAnalytics({
  videoId,
  durationSeconds,
}: {
  videoId: string;
  durationSeconds: number;
}) {
  const [span, setSpan] = useState<SpanOfAYear>(DEFAULT_SPAN);
  return (
    <div className="flex flex-col gap-4">
      <SpanPicker spans={SPANS_OF_A_YEAR} value={span} onChange={setSpan} />
      <VideoReport videoId={videoId} durationSeconds={durationSeconds} span={span} />
    </div>
  );
}

function VideoReport({
  videoId,
  durationSeconds,
  span,
}: {
  videoId: string;
  durationSeconds: number;
  span: SpanOfAYear;
}) {
  const { t } = useTranslation("video");
  const timeZone = useAccountTimeZone();
  const days = useSpanDays(span);
  const report = useQuery({
    queryKey: videoKeys.videoAnalytics(videoId, days.startDate, days.endDate),
    queryFn: () => analyticsClient().getVideoAnalytics({ videoId, range: { ...days, timeZone } }),
    placeholderData: (previous) => previous,
  });
  if (notRead(report)) return <NoReport report={report} namespace="video" />;
  const data = report.data;
  // A hundred values: the share of sessions that watched each hundredth of the video.
  const retention: ChartPoint[] = data.retention.map((share, index) => {
    const at = formatClock((index / 100) * durationSeconds);
    return { value: share, label: at, longLabel: t("studio.analytics.retentionAt", { time: at }) };
  });

  return (
    <div className="flex flex-col gap-4">
      <RealtimeCard target={{ case: "videoId", value: videoId }} />
      <ReportView report={data} stale={report.isPlaceholderData}>
        <ChartCard
          title={t("studio.analytics.retention")}
          figure={retention.length > 0 ? t("studio.analytics.retentionLead") : undefined}
        >
          {retention.length === 0 ? (
            <p className="py-6 text-center text-sm font-bold text-ink-faint">
              {t("studio.analytics.noRetention")}
            </p>
          ) : (
            <TrendChart
              title={t("studio.analytics.retention")}
              points={retention}
              max={1}
              format={(share) => `${Math.round(share * 100)}%`}
              emptyText={t("studio.analytics.noRetention")}
              positionHeader={t("studio.analytics.position")}
              keyboardLabel={t("studio.analytics.keyboard")}
            />
          )}
        </ChartCard>
      </ReportView>
    </div>
  );
}

/** Views of the last 48 hours and the last hour, refreshed every minute while the page is open. */
function RealtimeCard({ target }: { target: { case: "channelId" | "videoId"; value: string } }) {
  const { t, i18n } = useTranslation("video");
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
        <Skeleton className="h-56 rounded-card" />
      </Held>
    );
  // The period report below says what is wrong; a second apology would only be noise.
  if (realtime.isLoadingError) return null;
  const data = realtime.data;
  const now = Date.now();
  const time = (at: number) =>
    new Date(at).toLocaleTimeString(i18n.language, { hour: "2-digit", minute: "2-digit" });
  const hours: ChartPoint[] = data.viewsPerHour.map((views, index, all) => {
    const start = now - (all.length - 1 - index) * 3_600_000;
    const ago = all.length - 1 - index;
    return {
      value: Number(views),
      label: ago === 0 ? t("studio.analytics.now") : relativeTime(i18n.language, ago, "hour"),
      longLabel: new Date(start).toLocaleString(i18n.language, {
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
      }),
    };
  });
  const minutes: ChartPoint[] = data.viewsPerMinute.map((views, index, all) => {
    const ago = all.length - 1 - index;
    return {
      value: Number(views),
      label: ago === 0 ? t("studio.analytics.now") : relativeTime(i18n.language, ago, "minute"),
      longLabel: time(now - ago * 60_000),
    };
  });
  const count = (value: number) =>
    t("card.views", { count: value, formatted: value.toLocaleString(i18n.language) });

  return (
    <ChartCard
      title={t("studio.analytics.realtime")}
      figure={
        <span className="inline-flex items-center gap-1.5">
          <span className="relative flex size-2.5" aria-hidden>
            <span className="absolute inline-flex size-full animate-pulse-ring rounded-full bg-live" />
            <span className="relative inline-flex size-2.5 rounded-full bg-live" />
          </span>
          {t("studio.analytics.live")}
        </span>
      }
    >
      <div className="grid gap-6 md:grid-cols-2" data-testid="realtime-analytics">
        <div>
          <p className="text-3xl leading-tight font-black">{formatCount(data.viewsLast48Hours)}</p>
          <p className="mb-2 text-xs font-bold text-ink-soft">
            {t("studio.analytics.last48Hours")}
          </p>
          <ColumnChart
            compact
            title={t("studio.analytics.last48Hours")}
            points={hours}
            format={count}
            emptyText={t("studio.analytics.noViewsYet")}
            positionHeader={t("studio.analytics.hour")}
            keyboardLabel={t("studio.analytics.keyboard")}
          />
        </div>
        <div>
          <p className="text-3xl leading-tight font-black">
            {formatCount(data.viewsLast60Minutes)}
          </p>
          <p className="mb-2 text-xs font-bold text-ink-soft">
            {t("studio.analytics.last60Minutes")}
          </p>
          <ColumnChart
            compact
            title={t("studio.analytics.last60Minutes")}
            points={minutes}
            format={count}
            emptyText={t("studio.analytics.noViewsYet")}
            positionHeader={t("studio.analytics.minute")}
            keyboardLabel={t("studio.analytics.keyboard")}
          />
        </div>
      </div>
    </ChartCard>
  );
}
