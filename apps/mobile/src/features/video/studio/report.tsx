import { errorReason } from "@tokuly/api";
import type { FirstRead } from "@tokuly/core/query";
import { type SpanOfAYear, spanStart } from "@tokuly/core/span";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { EmptyState, NotRead, Skeleton } from "#/components/page";
import { useAccountToday } from "#/features/history/data";

/** What the reports of つくる's numbers share: the days they cover, and what stands in place of one. */

/** The days of a span up to today, on the account's calendar. */
export function useSpanDays(span: SpanOfAYear): { startDate: string; endDate: string } {
  const endDate = useAccountToday();
  return { startDate: spanStart(span, endDate), endDate };
}

/** A day of a report as its charts name it: short under the axis, whole where it is read out. */
export function reportDay(iso: string, language: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  const say = (options: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString(language, { timeZone: "UTC", ...options });
  return {
    label: say({ month: "numeric", day: "numeric" }),
    longLabel: say({ month: "long", day: "numeric", weekday: "short" }),
  };
}

/** In place of a report that is not there: on its way, not to be had on this server, or not read. */
export function NoReport({
  report,
  namespace,
}: {
  report: FirstRead;
  namespace: "video" | "shorts";
}) {
  const { t } = useTranslation("video");
  return errorReason(report.error) === "ANALYTICS_UNAVAILABLE" ? (
    <EmptyState
      emoji="🛠️"
      title={t("studio.analytics.unavailable")}
      body={t("studio.analytics.unavailableBody")}
    />
  ) : (
    <NotRead
      compact
      testID="analytics-failed"
      query={report}
      namespace={namespace}
      loading={
        <View className="gap-4">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-64 w-full" />
        </View>
      }
    />
  );
}
