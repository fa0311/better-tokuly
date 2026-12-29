import type { DayReel } from "@tokuly/core/stories";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, View } from "react-native";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { useDayRow } from "#/features/stories/day";
import { useTheme } from "#/lib/theme";

/**
 * The row of ノート over the map, as on the web: the same people, the same rings and the same player
 * (`useDayRow`), smaller. It has only who posted something today.
 */
export function DayRow() {
  const { t } = useTranslation("map");
  // Unread is quiet: over the map the row only adds who posted; ノート has the same row and says it there.
  const { reels, isPending } = useDayRow();
  const [shown, setShown] = useState(false);
  if (reels.length > 0 && !isPending && !shown) setShown(true);
  // Once there the row keeps its room, also when the last of it leaves: nothing below it moves.
  if (!shown) return null;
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
