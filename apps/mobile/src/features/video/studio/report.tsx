import { errorReason } from "@tokuly/api";
import type { FirstRead } from "@tokuly/core/query";
import { type SpanOfAYear, spanDays } from "@tokuly/core/span";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { EmptyState, NotRead, Skeleton } from "#/components/page";
import { useAccountToday } from "#/features/history/data";

/** What the reports of つくる's numbers share: the days they cover, and what stands in place of one. */

/** The days of a span up to the account's today. */
export const useSpanDays = (span: SpanOfAYear) => spanDays(span, useAccountToday());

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
