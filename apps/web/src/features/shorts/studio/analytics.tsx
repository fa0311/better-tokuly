import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { shorts } from "@tokuly/api";
import {
  imageUrl,
  playbackSourceKey,
  SHORT_DAILY_METRICS,
  type ShortDailyMetric,
} from "@tokuly/core/shorts";
import type { SpanOfAYear } from "@tokuly/core/span";
import { useState } from "react";
import { ChartCard, RankedBars, StatTile, TrendChart } from "#/components/ui/charts";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { notRead } from "#/components/ui/not-read";
import { NoReport, reportDay, TopCard, useSpanDays } from "#/features/creator-studio/report";
import { EmojiText } from "#/features/emoji";
import { compactCount } from "#/features/engagement";
import { formatWatchTime } from "#/features/video/format";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { analyticsClient, shortKeys, useShort } from "../api";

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
  if (notRead(report)) return <NoReport report={report} namespace="shorts" />;
  return <ReportView report={report.data} stale={report.isPlaceholderData} span={span} />;
}

/** One short's numbers, under what it is and the way back to the whole channel's. */
export function ShortAnalytics({ short: name, span }: { short: string; span: SpanOfAYear }) {
  const short = useShort(name);
  const report = useReport("short", short.data?.id ?? "", span);
  if (notRead(short) || notRead(report))
    return <NoReport report={short.data ? report : short} namespace="shorts" />;
  return <ReportView report={report.data} stale={report.isPlaceholderData} span={span} />;
}

/** Which short the numbers are of, in the place of the choice of a channel. */
export function ShortSubject({ short: name, span }: { short: string; span?: SpanOfAYear }) {
  const { t } = useTranslation("shorts");
  const short = useShort(name);
  return (
    <section className="sticker flex items-center gap-3 rounded-card bg-surface p-3">
      <Cover short={short.data} width={48} className="w-12 rounded-xl" />
      <p className="line-clamp-2 min-w-0 flex-1 font-bold">
        {short.data && <EmojiText text={short.data.caption || t("studio.noCaption")} />}
      </p>
      <Link
        to="/studio/analytics"
        search={{ kind: "shorts", ...(span && { span }) }}
        replace
        className="pressable sticker-sm inline-flex h-9 shrink-0 items-center rounded-full bg-surface px-4 text-sm font-bold"
      >
        {t("analytics.wholeChannel")}
      </Link>
    </section>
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
    placeholderData: (previous) => previous,
  });
}

function Cover({
  short,
  width,
  className,
}: {
  short: shorts.Short | undefined;
  width: number;
  className: string;
}) {
  return (
    <span
      className={cn(
        "relative block aspect-[9/16] shrink-0 overflow-hidden border-2 border-ink bg-surface-3",
        className,
      )}
    >
      {short?.cover && (
        <img src={imageUrl(short.cover, width)} alt="" className="size-full object-cover" />
      )}
    </span>
  );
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
  // How people watched is only reported for finished days with enough viewers: until then there is nothing to show, not a zero.
  const watched = totals && totals.plays > 0n ? totals : undefined;
  const sourceTotal = report.trafficSources.reduce((sum, entry) => sum + Number(entry.views), 0);

  return (
    <div className={cn("flex flex-col gap-4 transition-opacity", stale && "opacity-50")}>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile
          label={t("analytics.metric.views")}
          value={count(totals?.views)}
          testId="analytics-views"
        />
        {(
          ["uniqueViewers", "likes", "comments", "shares", "saves", "followersGained"] as const
        ).map((key) => (
          <StatTile key={key} label={t(`analytics.metric.${key}`)} value={count(totals?.[key])} />
        ))}
        {report.shortCount !== undefined && (
          <StatTile label={t("analytics.metric.shortCount")} value={count(report.shortCount)} />
        )}
      </div>

      <ChartCard title={t("analytics.watch")}>
        {watched ? (
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatTile
              label={t("analytics.metric.watchRatio")}
              value={`${Math.round(watched.averageWatchRatio * 100)}%`}
            />
            <StatTile label={t("analytics.metric.loops")} value={count(watched.loops)} />
            <StatTile
              label={t("analytics.metric.watchTime")}
              value={formatWatchTime(watched.watchTimeSeconds)}
            />
            <StatTile label={t("analytics.metric.plays")} value={count(watched.plays)} />
          </div>
        ) : (
          <p
            className="rounded-2xl border-2 border-dashed border-line px-4 py-5 text-center font-bold text-ink-soft"
            data-testid="analytics-not-enough"
          >
            {t("analytics.notEnough")}
          </p>
        )}
        <p className="mt-3 text-sm text-ink-soft">{t("analytics.watchNote")}</p>
      </ChartCard>

      <ChartCard title={t("analytics.daily")}>
        <ChoiceChips
          className="mb-4"
          label={t("analytics.metricLabel")}
          value={metric}
          onChange={(next) => setMetric(next)}
          options={SHORT_DAILY_METRICS.map((value) => ({
            value,
            label: t(`analytics.metric.${value}`),
          }))}
        />
        <TrendChart
          title={t("analytics.dailyLabel", { metric: t(`analytics.metric.${metric}`) })}
          points={report.daily.map((day) => ({
            value: Number(day[metric]),
            ...reportDay(day.date, i18n.language),
          }))}
          format={(value) => compactCount(value, i18n.language)}
          emptyText={t("video:studio.analytics.noData")}
          positionHeader={t("video:studio.analytics.date")}
          keyboardLabel={t("video:studio.analytics.keyboard")}
        />
      </ChartCard>

      {report.topShorts && (
        <TopCard title={t("analytics.top")} empty={report.topShorts.length === 0}>
          {report.topShorts.map(
            ({ short, views }, index) =>
              short && (
                <li key={short.id}>
                  <Link
                    to="/studio/analytics"
                    search={{ kind: "shorts", short: short.shortId, span }}
                    className="flex items-center gap-3 rounded-2xl p-1.5 hover:bg-surface-2"
                  >
                    <span className="w-5 shrink-0 text-center text-sm font-black text-ink-faint tabular-nums">
                      {index + 1}
                    </span>
                    <Cover short={short} width={36} className="w-9 rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm leading-snug font-bold">
                        <EmojiText text={short.caption || t("studio.noCaption")} />
                      </span>
                      <span className="block truncate text-xs text-ink-soft">
                        {t("video:card.views", {
                          count: Number(views),
                          formatted: Number(views).toLocaleString(i18n.language),
                        })}
                      </span>
                    </span>
                  </Link>
                </li>
              ),
          )}
        </TopCard>
      )}

      <ChartCard title={t("analytics.sources")}>
        <div data-testid="analytics-sources">
          <RankedBars
            title={t("analytics.sources")}
            emptyText={t("analytics.noSources")}
            bars={report.trafficSources.map((entry) => ({
              key: String(entry.source),
              label: t(`analytics.source.${playbackSourceKey(entry.source)}`),
              value: Number(entry.views),
              valueText: t("video:studio.analytics.viewsShare", {
                formatted: Number(entry.views).toLocaleString(i18n.language),
                percent:
                  sourceTotal > 0 ? Math.round((Number(entry.views) / sourceTotal) * 100) : 0,
              }),
            }))}
          />
        </div>
      </ChartCard>
    </div>
  );
}
