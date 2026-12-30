import { sosRuns } from "@tokuly/core/map";
import type { DayReel } from "@tokuly/core/stories";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, View } from "react-native";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { useDayRow } from "#/features/stories/day";
import { useTheme } from "#/lib/theme";
import { useActiveSos } from "./data";
import { useSharing } from "./sharing";

/**
 * The row of ノート over the map, as on the web: the same people, the same rings and the same player
 * (`useDayRow`), smaller. It has only who posted something today, so nobody knows whether it is there
 * before that is read: what is under it is `held` until then. What has to be pressed now is seen at once
 * instead (an SOS, or that friends still see where this device was), and the row stays away while it
 * is there, since it would push it down.
 */
export function useDayRowOver() {
  // Unread is quiet: over the map the row only adds who posted; ノート has the same row and says it there.
  const { reels, isPending } = useDayRow();
  // Unread is quiet: the status line under the row says it.
  const { data: sos } = useActiveSos();
  const urgent = useSharing((state) => state.stopOwed) || sosRuns(sos);
  // Once there the row keeps its room, also when the last of it leaves: nothing below it moves.
  const [shown, setShown] = useState(false);
  if (reels.length > 0 && !isPending && !urgent && !shown) setShown(true);
  return { row: shown && <DayRow reels={reels} />, held: isPending && !urgent && !shown };
}

function DayRow({ reels }: { reels: readonly DayReel[] }) {
  const { t } = useTranslation("map");
  return (
    <ScrollView
      horizontal
      testID="map-day-row"
      accessibilityLabel={t("stories.today")}
      showsHorizontalScrollIndicator={false}
      // As wide as its faces: beside them the map takes the tap.
      className="min-h-20 max-w-full grow-0 self-start"
      contentContainerClassName="gap-2.5 py-1"
    >
      {reels.map((reel) => (
        <Face key={reel.user.id} reel={reel} />
      ))}
    </ScrollView>
  );
}

function Face({ reel }: { reel: DayReel }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const { user, unseen, posts } = reel;
  return (
    <Pressable
      testID={`map-day-reel-${user.handle}`}
      accessibilityRole="button"
      accessibilityLabel={t("stories.play", { name: nameOf({ user }), count: posts.length })}
      onPress={() => router.push({ pathname: "/stories/of/[userId]", params: { userId: user.id } })}
      className="w-14 items-center gap-0.5 active:opacity-70"
    >
      <View
        testID={unseen ? `map-day-unseen-${user.handle}` : undefined}
        className="rounded-[18px] bg-surface p-[2px]"
        style={{ borderWidth: 3, borderColor: unseen ? colors.pink : colors.line }}
      >
        <UserFace link={false} user={user} size="md" />
      </View>
      <View className="w-full items-center rounded-full bg-surface/90 px-1">
        <UserName link={false} user={user} size="xs" className="font-black text-ink" />
      </View>
    </Pressable>
  );
}
