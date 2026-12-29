import { FlashList } from "@shopify/flash-list";
import { toDate, video } from "@tokuly/api";
import { dayHeading, groupByDay } from "@tokuly/core/format";
import { HISTORY_PAUSED } from "@tokuly/core/video";
import { History } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { Row } from "#/components/row";
import { Switch } from "#/components/switch";
import { Nothing } from "#/features/create/nothing";
import { useTheme } from "#/lib/theme";
import { useForget, useHistory, useHistorySettings } from "./data";
import { VideoCard } from "./video-card";

const { TrafficSource } = video;

/**
 * What the viewer watched, most recent first and under a heading per day, each card showing how far
 * they got. Holding a card takes it out; recording can be paused, and the
 * history cleared (with every resume position).
 */
export function HistoryScreen() {
  const { t, i18n } = useTranslation("video");
  const { colors } = useTheme();
  const history = useHistory();
  const forget = useForget();
  const settings = useHistorySettings();
  const paused = history.data?.pages[0]?.paused ?? false;
  const items = history.data?.pages.flatMap((page) => page.items) ?? [];
  const words = { today: t("history.today"), yesterday: t("history.yesterday") };
  const rows = groupByDay(items, (item) => toDate(item.lastWatchedAt)).flatMap((day) => [
    ...(day.date ? [dayHeading(day.date, i18n.language, words)] : []),
    ...day.items.flatMap((item) => item.video ?? []),
  ]);
  const clear = () =>
    void confirm({
      title: t("history.confirmClear"),
      description: t("history.confirmClearBody"),
      confirmLabel: t("history.clear"),
      danger: true,
      onConfirm: () => void settings.clear(),
    });
  return (
    <View className="flex-1 bg-bg" testID="video-history">
      <FlashList
        data={rows}
        keyExtractor={(row) => (typeof row === "string" ? row : row.id)}
        getItemType={(row) => (typeof row === "string" ? "day" : "video")}
        onEndReached={() => history.hasNextPage && void history.fetchNextPage()}
        ListHeaderComponent={
          <View className="gap-3 px-4 pt-4 pb-3">
            <Row
              card
              title={t("history.pause")}
              note={paused ? t("history.pausedHint") : t("history.pauseHint")}
            >
              <Switch
                testID="history-pause"
                accessibilityLabel={t("history.pause")}
                value={paused}
                onValueChange={(value) => void settings.setPaused(value)}
              />
            </Row>
            {items.length > 0 ? (
              <Button size="sm" variant="secondary" onPress={clear}>
                {t("history.clear")}
              </Button>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          notRead(history) ? (
            <NotRead query={history} />
          ) : paused ? (
            <EmptyState
              emoji={HISTORY_PAUSED.emoji}
              title={t(HISTORY_PAUSED.title)}
              body={t(HISTORY_PAUSED.body)}
            />
          ) : (
            <Nothing of="watchHistory" />
          )
        }
        renderItem={({ item: row }) =>
          typeof row === "string" ? (
            <View className="px-4 pt-2 pb-2">
              <Heading
                level={4}
                icon={<History size={16} color={colors["ink-soft"]} />}
                testID="history-day"
              >
                {row}
              </Heading>
            </View>
          ) : (
            <VideoCard
              summary={row}
              source={TrafficSource.HISTORY}
              menu={[
                {
                  key: "forget",
                  label: t("history.remove"),
                  destructive: true,
                  onPress: () => void forget(row.id),
                },
              ]}
            />
          )
        }
      />
    </View>
  );
}
