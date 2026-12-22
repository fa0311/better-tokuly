import { useQuery } from "@tanstack/react-query";
import { errorReason, type live, toMillis } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { liveKeys } from "@tokuly/core/live";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { StatTile, StatTiles } from "#/components/charts";
import { UserRow } from "#/components/identity";
import { EmptyState, LoadFailed, Page, Section, Spinner } from "#/components/page";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { analyticsClient } from "../data";
import { clock, formatMoment } from "../parts";
import { ViewerChart } from "./parts";

/** The report of a stream; `null` until there is one, and for a stream that is not theirs. */
function useStreamAnalytics(streamId: string) {
  return useQuery({
    queryKey: liveKeys.analytics(streamId),
    queryFn: async () => {
      try {
        return (await analyticsClient().getStreamAnalytics({ streamId })).analytics ?? null;
      } catch (error) {
        const reason = errorReason(error);
        if (reason === "ANALYTICS_UNAVAILABLE" || reason === "STREAM_NOT_FOUND") return null;
        throw error;
      }
    },
  });
}

/** `/studio/live/<id>/analytics`: how a stream of the person went. */
export function StreamAnalyticsScreen({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  const query = useStreamAnalytics(streamId);
  const analytics = query.data;
  return (
    <Page testID="stream-analytics" refresh={() => query.refetch()}>
      {query.isPending ? (
        <Spinner />
      ) : query.isLoadingError ? (
        <LoadFailed
          testID="stream-analytics-error"
          error={query.error}
          namespace="live"
          retry={() => void query.refetch()}
        />
      ) : analytics?.report ? (
        <Report analytics={analytics} report={analytics.report} />
      ) : (
        <EmptyState
          emoji="📈"
          title={t("analytics.unavailableTitle")}
          body={t("analytics.unavailableBody")}
        />
      )}
    </Page>
  );
}

function Report({
  analytics,
  report,
}: {
  analytics: live.StreamAnalytics;
  report: live.StreamReport;
}) {
  const { t, i18n } = useTranslation("live");
  const emojiText = useEmojiText();
  const count = (value: bigint | number) => compactCount(Number(value), i18n.language);
  const coins = (value: bigint) => `🪙 ${value.toLocaleString(i18n.language)}`;
  return (
    <>
      <View className="gap-0.5 px-1">
        <Text accessibilityRole="header" className="text-xl font-black text-ink">
          {emojiText(report.stream?.title ?? "", 20)}
        </Text>
        {report.stream?.startedAt && (
          <Text className="text-sm font-bold text-ink-soft">
            {formatMoment(toMillis(report.stream.startedAt), i18n.language)}
          </Text>
        )}
      </View>
      <StatTiles>
        <StatTile label={t("analytics.duration")} value={clock(Number(report.durationSeconds))} />
        <StatTile
          testID="analytics-peak"
          label={t("analytics.peak")}
          value={count(report.peakViewers)}
        />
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
          testID="analytics-coins"
          label={t("analytics.giftCoins")}
          value={coins(report.giftCoins)}
          detail={t("analytics.net", { coins: count(report.giftNetCoins) })}
        />
      </StatTiles>
      <ViewerChart samples={analytics.viewerSamples} title={t("analytics.viewers")} />
      {analytics.topSupporters.length > 0 && (
        <Section title={t("supporters.title")}>
          {analytics.topSupporters.map((supporter, index) => (
            <UserRow
              key={supporter.user?.id ?? index}
              testID={`supporter-${index + 1}`}
              user={supporter.user}
              leading={
                <Text className="w-5 text-center font-black text-ink-faint">{index + 1}</Text>
              }
            >
              <Text className="text-sm font-black text-ink">{coins(supporter.coins)}</Text>
            </UserRow>
          ))}
        </Section>
      )}
    </>
  );
}
