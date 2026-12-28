import { useInfiniteQuery } from "@tanstack/react-query";
import { compactCount } from "@tokuly/core/engagement";
import { liveQueries } from "@tokuly/core/live";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead, Section, Skeleton } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { analyticsClient } from "../data";
import { clock } from "../parts";

/**
 * The streams of a channel that went on air, with their headline numbers; a tap opens the report. The
 * server counts them stream by stream, not over a span.
 */
export function StreamReports({ channelId }: { channelId: string }) {
  const { t, i18n } = useTranslation("live");
  const emojiText = useEmojiText();
  const query = useInfiniteQuery(liveQueries.reports(analyticsClient, channelId));
  const reports = query.data?.pages.flatMap((page) => page.reports) ?? [];
  if (notRead(query))
    return (
      <NotRead
        query={query}
        namespace="live"
        testID="stream-reports-error"
        loading={<Skeleton className="h-64 w-full" />}
      />
    );
  if (reports.length === 0) return <Nothing of="ownStreams" />;
  const count = (value: bigint) => compactCount(Number(value), i18n.language);
  return (
    <View testID="stream-reports" className="gap-2">
      <Section title={t("studio.reports")}>
        {reports.map((report) => (
          <Pressable
            key={report.stream?.id}
            testID={`report-${report.stream?.shortId}`}
            accessibilityRole="button"
            onPress={() =>
              router.push(`/studio/live/${report.stream?.shortId ?? ""}/analytics` as never)
            }
            className="gap-1.5 border-b border-line px-4 py-3 active:bg-surface-2"
          >
            <Text numberOfLines={1} className="text-sm font-black text-ink">
              {emojiText(report.stream?.title ?? "", 14)}
            </Text>
            <View className="flex-row flex-wrap gap-x-4 gap-y-1">
              {(
                [
                  ["duration", clock(Number(report.durationSeconds))],
                  ["peak", count(report.peakViewers)],
                  ["chat", count(report.chatMessageCount)],
                  ["gifts", count(report.giftCoins)],
                ] as const
              ).map(([key, value]) => (
                <Text key={key} className="text-xs font-bold text-ink-soft">
                  {t(`studio.report.${key}`)} <Text className="font-black text-ink">{value}</Text>
                </Text>
              ))}
            </View>
          </Pressable>
        ))}
      </Section>
      <LoadMore button testID="stream-reports-more" query={query} />
    </View>
  );
}
