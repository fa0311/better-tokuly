import { errorReason } from "@tokuly/api";
import type { FirstRead } from "@tokuly/core/query";
import { type SpanOfAYear, spanStart } from "@tokuly/core/span";
import { ChartCard } from "#/components/ui/charts";
import { NotRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { useAccountToday } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";

/** What the reports of つくる's numbers share: the days they cover, and what stands in place of one. */

/** The days of a span up to today. Days are the channel owner's: the account's calendar, not the device's. */
export function useSpanDays(span: SpanOfAYear): { startDate: string; endDate: string } {
  const endDate = useAccountToday();
  return { startDate: spanStart(span, endDate), endDate };
}

/** A day of a report as its charts name it: short under the axis, whole where it is read out. */
export function reportDay(iso: string, language: string) {
  const date = new Date(`${iso}T00:00:00`);
  return {
    label: date.toLocaleDateString(language, { month: "numeric", day: "numeric" }),
    longLabel: date.toLocaleDateString(language, {
      month: "long",
      day: "numeric",
      weekday: "short",
    }),
  };
}

/** In place of a report that is not there: on its way, not to be had on this server, or not read. */
export function NoReport({
  report,
  namespace,
}: {
  report: FirstRead | readonly FirstRead[];
  namespace: "video" | "shorts";
}) {
  const { t } = useTranslation("video");
  const reads = [report].flat();
  return reads.some((read) => errorReason(read.error) === "ANALYTICS_UNAVAILABLE") ? (
    <EmptyState
      emoji="🛠️"
      title={t("studio.analytics.unavailable")}
      body={t("studio.analytics.unavailableBody")}
    />
  ) : (
    <NotRead query={report} namespace={namespace} loading={<ReportSkeleton />} />
  );
}

function ReportSkeleton() {
  return (
    <div aria-busy>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((tile) => (
          <Skeleton key={tile} className="h-20" />
        ))}
      </div>
      <Skeleton className="mt-4 h-64 rounded-card" />
    </div>
  );
}

/** What a channel has the most of: its best, first to last, or that there is nothing yet. */
export function TopCard({
  title,
  empty,
  children,
}: {
  title: string;
  empty: boolean;
  children: React.ReactNode;
}) {
  const { t } = useTranslation("video");
  return (
    <ChartCard title={title}>
      {empty ? (
        <p className="py-6 text-center text-sm font-bold text-ink-faint">
          {t("studio.analytics.noData")}
        </p>
      ) : (
        <ol className="flex flex-col gap-1">{children}</ol>
      )}
    </ChartCard>
  );
}
