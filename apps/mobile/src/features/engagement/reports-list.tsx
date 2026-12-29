import { FlashList } from "@shopify/flash-list";
import { useInfiniteQuery } from "@tanstack/react-query";
import { engagement, toDate } from "@tokuly/api";
import { engagementKeys, isDeletedAccount, subjectTypeKey } from "@tokuly/core/engagement";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Chip } from "#/components/card";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Row, Skeleton } from "#/components/page";
import { openPath } from "#/features/history/open";
import { api } from "#/lib/api";

const STATUS: Record<engagement.ReportStatus, string> = {
  [engagement.ReportStatus.UNSPECIFIED]: "submitted",
  [engagement.ReportStatus.SUBMITTED]: "submitted",
  [engagement.ReportStatus.ACTION_TAKEN]: "actionTaken",
  [engagement.ReportStatus.NO_ACTION]: "noAction",
  [engagement.ReportStatus.SUPERSEDED]: "superseded",
  [engagement.ReportStatus.ACCOUNT_DELETED]: "accountDeleted",
};

/** "通報履歴", as the web's `ReportsList`: what the viewer reported, newest first, each with where it stands. */
export function ReportsList({ testID }: { testID?: string }) {
  const { t, i18n } = useTranslation("engagement");
  const query = useInfiniteQuery({
    queryKey: engagementKeys.reports,
    queryFn: ({ pageParam }) =>
      api()
        .service(engagement.ReportService)
        .listMyReports({ page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  if (query.isPending)
    return (
      <View className="gap-3 px-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </View>
    );
  if (query.isLoadingError)
    return (
      <View className="px-4">
        <LoadFailed error={query.error} retry={() => void query.refetch()} />
      </View>
    );
  const date = (value: Date) =>
    value.toLocaleDateString(i18n.language, { year: "numeric", month: "short", day: "numeric" });
  return (
    <FlashList
      testID={testID}
      data={query.data.pages.flatMap((page) => page.reports)}
      keyExtractor={(report) => report.id}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
      ItemSeparatorComponent={() => <View className="h-3" />}
      onEndReached={() => loadMore(query)}
      ListEmptyComponent={
        <EmptyState emoji="🕊️" title={t("report.mine.empty")} body={t("report.mine.emptyBody")} />
      }
      ListFooterComponent={<LoadMore query={query} />}
      renderItem={({ item: report }) => {
        const created = toDate(report.createdAt);
        const resolved = toDate(report.resolvedAt);
        const category = engagement.ReportCategory[report.category];
        return (
          <View
            testID={`report-${report.id}`}
            className="gap-3 rounded-card border-2 border-line bg-surface p-4"
          >
            <View className="flex-row flex-wrap items-center gap-2">
              <Chip>{t(`report.status.${STATUS[report.status] ?? "submitted"}`)}</Chip>
              {category && category !== "UNSPECIFIED" ? (
                <Chip>{t(`report.categories.${category}`)}</Chip>
              ) : null}
              {created ? (
                <Text className="ml-auto text-xs font-bold text-ink-faint">{date(created)}</Text>
              ) : null}
            </View>
            <View className="rounded-2xl bg-surface-2">
              <Row
                onPress={report.subjectPath ? () => openPath(report.subjectPath) : undefined}
                leads={Boolean(report.subjectPath)}
                title={
                  report.subjectTitle ||
                  t(
                    isDeletedAccount(report.subject)
                      ? "report.mine.deletedAccount"
                      : "subjects.untitled",
                  )
                }
                twoLines
                note={t(`subjects.${subjectTypeKey(report.subject?.type)}`)}
              />
            </View>
            {report.text ? (
              <Text className="text-sm leading-relaxed text-ink-soft">{report.text}</Text>
            ) : null}
            {resolved ? (
              <Text className="text-xs font-bold text-ink-faint">
                {t(
                  report.status === engagement.ReportStatus.ACCOUNT_DELETED
                    ? "report.mine.endedOn"
                    : "report.mine.resolvedOn",
                  { date: date(resolved) },
                )}
              </Text>
            ) : null}
          </View>
        );
      }}
    />
  );
}
