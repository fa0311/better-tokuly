import { useQuery } from "@tanstack/react-query";
import { type live, toMillis } from "@tokuly/api";
import { formatDate, formatNumber } from "@tokuly/core/format";
import { liveQueries } from "@tokuly/core/live";
import { UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Coins } from "#/components/ui/coins";
import { StatTile, StatTiles } from "#/components/ui/facts";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page } from "#/components/ui/page";
import { accountTimeZone } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";
import { analyticsClient } from "../api";
import { formatCount, formatMoment } from "../parts";
import { clock } from "../player/live-player";
import { Section } from "./shared";

/** Viewers over time as an area chart. The numbers at its ends and its peak are written out next to it. */
export function ViewerChart({ samples, label }: { samples: live.ViewerSample[]; label: string }) {
  const { t, i18n } = useTranslation("live");
  const values = samples.map((sample) => Number(sample.viewers));
  const peak = Math.max(1, ...values);
  const width = 600;
  const height = 120;
  const step = values.length > 1 ? width / (values.length - 1) : width;
  const points = values.map(
    (value, index) =>
      `${(index * step).toFixed(1)},${(height - (value / peak) * (height - 8)).toFixed(1)}`,
  );
  const time = (sample: live.ViewerSample | undefined) =>
    sample?.at ? formatDate(i18n.language, toMillis(sample.at), "time", accountTimeZone()) : "";
  return (
    <figure data-testid="viewer-chart">
      <figcaption className="mb-1 flex justify-between text-xs font-bold text-ink-faint">
        <span>{label}</span>
        <span className="tabular-nums">
          {t("analytics.peakMark", { formatted: formatNumber(i18n.language, peak) })}
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-28 w-full rounded-xl bg-surface-2"
        role="img"
        aria-label={label}
      >
        <polygon
          points={`0,${height} ${points.join(" ")} ${width},${height}`}
          className="fill-brand-soft"
        />
        <polyline
          points={points.join(" ")}
          fill="none"
          className="stroke-brand"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="mt-1 flex justify-between text-xs font-bold text-ink-faint tabular-nums">
        <span>{time(samples[0])}</span>
        <span>{time(samples.at(-1))}</span>
      </div>
    </figure>
  );
}

/** `/studio/live/<id>/analytics`: how a stream of the caller went. */
export function StreamAnalyticsScreen({ streamId }: { streamId: string }) {
  const { t, i18n } = useTranslation("live");
  const query = useQuery(liveQueries.analytics(analyticsClient, streamId));
  const analytics = query.data;
  const report = analytics?.report;
  const count = (value: bigint | number) => formatCount(value, i18n.language);
  return (
    <Page title={t("analytics.title")} back={`/studio/live/${streamId}`}>
      {notRead(query) ? (
        <NotRead query={query} namespace="live" />
      ) : !analytics || !report ? (
        <EmptyState
          emoji="📈"
          title={t("analytics.unavailableTitle")}
          body={t("analytics.unavailableBody")}
        />
      ) : (
        <div className="flex flex-col gap-4" data-testid="stream-analytics">
          <Section
            title={report.stream?.title ?? ""}
            lead={
              report.stream?.startedAt
                ? formatMoment(toMillis(report.stream.startedAt), i18n.language)
                : undefined
            }
          >
            <StatTiles>
              <StatTile
                label={t("analytics.duration")}
                value={clock(Number(report.durationSeconds))}
              />
              <StatTile label={t("analytics.peak")} value={count(report.peakViewers)} />
              <StatTile label={t("analytics.average")} value={report.averageViewers.toFixed(1)} />
              <StatTile label={t("analytics.unique")} value={count(analytics.uniqueViewers)} />
              <StatTile
                label={t("analytics.watchTime")}
                value={t("analytics.minutes", {
                  count: Math.round(Number(analytics.watchSeconds) / 60),
                })}
              />
              <StatTile
                label={t("analytics.averageWatch")}
                value={clock(analytics.averageWatchSeconds)}
              />
              <StatTile label={t("analytics.chat")} value={count(report.chatMessageCount)} />
              <StatTile label={t("analytics.chatters")} value={count(analytics.uniqueChatters)} />
              <StatTile label={t("analytics.likes")} value={count(report.likeCount)} />
              <StatTile label={t("analytics.subscribers")} value={count(report.newSubscribers)} />
              <StatTile label={t("analytics.gifts")} value={count(report.giftCount)} />
              <StatTile
                label={t("analytics.giftCoins")}
                value={
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <Coins amount={report.giftCoins} />
                    <span className="text-xs font-bold text-ink-faint">
                      {t("analytics.net", { coins: count(report.giftNetCoins) })}
                    </span>
                  </span>
                }
              />
            </StatTiles>
          </Section>
          {analytics.viewerSamples.length > 1 && (
            <Section title={t("analytics.viewers")}>
              <ViewerChart samples={analytics.viewerSamples} label={t("analytics.viewersChart")} />
            </Section>
          )}
          {analytics.topSupporters.length > 0 && (
            <Section title={t("supporters.title")}>
              <ol className="flex flex-col gap-2">
                {analytics.topSupporters.map((supporter, index) => (
                  <li key={supporter.user?.id ?? index} className="flex items-center gap-3">
                    <span className="w-5 text-center font-black text-ink-faint">{index + 1}</span>
                    <Avatar user={supporter.user} size="sm" />
                    <span className="min-w-0 flex-1 truncate font-bold">
                      <UserName user={supporter.user} link={false} />
                    </span>
                    <Coins amount={supporter.coins} size="sm" />
                  </li>
                ))}
              </ol>
            </Section>
          )}
        </div>
      )}
    </Page>
  );
}
