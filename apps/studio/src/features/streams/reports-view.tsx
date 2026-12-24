import { useInfiniteQuery } from "@tanstack/react-query";
import { type live, toMillis } from "@tokuly/api";
import { liveQueries } from "@tokuly/core/live";
import { formatClock, formatCount } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { LoadFailed } from "#/components/load-failed";
import { LoadMore } from "#/components/load-more";
import { useAccountTimeZone } from "#/lib/account";
import { analyticsClient } from "#/lib/api";
import { GiftsPane } from "../audience/gifts-pane";

/**
 * How the channel's streams went, one row each, and beside them every gift the channel received
 * with what they add up to. A row leads to its stream, whose page has the whole report.
 */
export function ReportsView({
  channelId,
  onOpen,
}: {
  channelId: string;
  onOpen(streamId: string): void;
}) {
  const { t } = useTranslation("live");
  const query = useInfiniteQuery(liveQueries.reports(analyticsClient, channelId));
  const reports = query.data?.pages.flatMap((page) => page.reports) ?? [];
  return (
    <div className="flex min-h-0 flex-1" data-testid="reports-view">
      <main className="min-w-0 flex-1 overflow-y-auto p-5">
        <h1 className="mb-4 text-xl font-black">{t("studio.reports")}</h1>
        {query.isPending ? (
          <div className="h-64 animate-pulse rounded-card bg-surface-2" />
        ) : query.isLoadingError ? (
          <LoadFailed query={query} />
        ) : reports.length === 0 ? (
          <div className="rounded-card bg-surface px-6 py-12 text-center">
            <p className="font-black">{t("analytics.unavailableTitle")}</p>
            <p className="mt-1 text-sm text-ink-soft">{t("analytics.unavailableBody")}</p>
          </div>
        ) : (
          <>
            <Reports reports={reports} onOpen={onOpen} />
            <LoadMore query={query} />
          </>
        )}
      </main>
      <aside
        className="flex w-80 shrink-0 flex-col border-l-2 border-line bg-surface"
        aria-label={t("giftHistory.received")}
      >
        <h2 className="border-b-2 border-line px-4 py-3 text-sm font-black">
          {t("giftHistory.received")}
        </h2>
        <GiftsPane channelId={channelId} />
      </aside>
    </div>
  );
}

function Reports({
  reports,
  onOpen,
}: {
  reports: live.StreamReport[];
  onOpen(streamId: string): void;
}) {
  const { t, i18n } = useTranslation("live");
  const timeZone = useAccountTimeZone();
  const count = (value: bigint) => formatCount(i18n.language, value);
  const columns = [
    [t("studio.report.duration"), (row) => formatClock(Number(row.durationSeconds))],
    [t("studio.report.peak"), (row) => count(row.peakViewers)],
    [t("studio.report.chat"), (row) => count(row.chatMessageCount)],
    [t("analytics.likes"), (row) => count(row.likeCount)],
    [t("analytics.subscribers"), (row) => count(row.newSubscribers)],
    [t("studio.report.gifts"), (row) => count(row.giftCoins)],
  ] satisfies [string, (row: live.StreamReport) => string][];
  return (
    <div className="overflow-x-auto rounded-card border-2 border-line bg-surface">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-surface-2 text-xs font-black text-ink-soft">
            <th scope="col" className="px-3 py-2 text-left">
              {t("studio.report.stream")}
            </th>
            {columns.map(([label]) => (
              <th key={label} scope="col" className="px-3 py-2 text-right">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr
              key={report.stream?.id}
              className="border-t-2 border-line"
              data-testid="report-row"
              data-stream-id={report.stream?.id}
            >
              <td className="p-0">
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left hover:bg-surface-2"
                  onClick={() => onOpen(report.stream?.id ?? "")}
                >
                  <span className="line-clamp-2 min-w-32 font-black">{report.stream?.title}</span>
                  <span className="text-xs font-bold text-ink-faint tabular-nums">
                    {report.stream?.startedAt &&
                      new Date(toMillis(report.stream.startedAt)).toLocaleString(i18n.language, {
                        dateStyle: "short",
                        timeStyle: "short",
                        timeZone,
                      })}
                  </span>
                </button>
              </td>
              {columns.map(([label, value]) => (
                <td key={label} className="px-3 py-2 text-right font-bold tabular-nums">
                  {value(report)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
