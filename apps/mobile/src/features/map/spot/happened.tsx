import { useQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { happenedAt, happenedQuery, type Spot } from "@tokuly/core/happenings";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { LoadFailed, Spinner } from "#/components/page";
import { useFriendStreams } from "#/features/live/data";
import { useMe } from "#/features/session/store";
import { useStoryTray } from "#/features/stories/data";
import { api } from "#/lib/api";
import { useNow } from "#/lib/clock";
import { HappeningRow } from "../happenings/row";

const happeningClient = () => api().service(feed.HappeningService);

/**
 * What happened here: the viewer's friends' things and their own, as the server's list gives them
 * to this viewer (`@tokuly/core/happenings`). Nothing else says anything here, not even a number.
 */
export function HappenedHere({ spot, onReel }: { spot: Spot; onReel(userId: string): void }) {
  const { t } = useTranslation("map");
  const viewerId = useMe()?.user?.id ?? "";
  const now = useNow();
  const read = useQuery(happenedQuery(happeningClient, spot));
  const streams = useFriendStreams();
  const stories = useStoryTray();
  const things = happenedAt(
    spot,
    read.data ?? [],
    { viewerId, streams: streams.data ?? [], reels: stories.data ?? [] },
    now,
  );
  return (
    <View className="gap-1.5">
      <Text accessibilityRole="header" className="text-xs font-black text-ink-soft">
        {t("actions.happened")}
      </Text>
      <View testID="happened-here" className="gap-1">
        {read.isPending ? (
          <Spinner />
        ) : read.isError && !read.data ? (
          <LoadFailed error={read.error} retry={() => void read.refetch()} namespace="map" />
        ) : things.length === 0 ? (
          <View className="flex-row items-center gap-3 rounded-2xl border-2 border-dashed border-line px-4 py-3">
            <Text allowFontScaling={false} className="text-3xl">
              🍃
            </Text>
            <View className="min-w-0 flex-1">
              <Text className="text-sm font-black text-ink">{t("spot.quiet")}</Text>
              <Text className="text-xs text-ink-soft">{t("spot.quietBody")}</Text>
            </View>
          </View>
        ) : (
          things.map((thing) => <HappeningRow key={thing.id} thing={thing} onReel={onReel} />)
        )}
      </View>
    </View>
  );
}
