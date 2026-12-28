import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { liveQueries } from "@tokuly/core/live";
import { BarChart3 } from "lucide-react";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { EmojiText } from "#/features/emoji";
import { useTranslation } from "#/lib/use-translation";
import { analyticsClient } from "../api";
import { formatCount } from "../parts";
import { clock } from "../player/live-player";

/**
 * The streams of a channel that went on air, with their headline numbers; each leads to its report.
 * The server counts them stream by stream, not over a span.
 */
export function StreamReports({ channelId }: { channelId: string }) {
  const { t, i18n } = useTranslation("live");
  const query = useInfiniteQuery(liveQueries.reports(analyticsClient, channelId));
  const reports = query.data?.pages.flatMap((page) => page.reports) ?? [];
  if (notRead(query))
    return (
      <NotRead
        query={query}
        namespace="live"
        loading={<Skeleton className="h-64 rounded-card" />}
      />
    );
  if (reports.length === 0) return <Nothing of="ownStreams" />;
  const count = (value: bigint) => formatCount(value, i18n.language);
  return (
    <section data-testid="stream-reports">
      <h2 className="mb-2 flex items-center gap-2 text-lg font-black">
        <BarChart3 className="size-5" />
        {t("studio.reports")}
      </h2>
      <div className="overflow-x-auto rounded-2xl border-2 border-line">
        <table className="w-full min-w-[32rem] text-sm">
          <thead>
            <tr className="bg-surface-2 text-left text-xs font-black text-ink-soft">
              <th className="px-3 py-2">{t("studio.report.stream")}</th>
              <th className="px-3 py-2 text-right">{t("studio.report.duration")}</th>
              <th className="px-3 py-2 text-right">{t("studio.report.peak")}</th>
              <th className="px-3 py-2 text-right">{t("studio.report.chat")}</th>
              <th className="px-3 py-2 text-right">{t("studio.report.gifts")}</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report) => (
              <tr key={report.stream?.id} className="border-t-2 border-line">
                <td className="max-w-56 px-3 py-2">
                  <Link
                    to="/studio/live/$streamId/analytics"
                    params={{ streamId: report.stream?.shortId ?? "" }}
                    className="block truncate font-bold hover:underline"
                  >
                    <EmojiText text={report.stream?.title ?? ""} />
                  </Link>
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {clock(Number(report.durationSeconds))}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{count(report.peakViewers)}</td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {count(report.chatMessageCount)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{count(report.giftCoins)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <LoadMore query={query} />
    </section>
  );
}
