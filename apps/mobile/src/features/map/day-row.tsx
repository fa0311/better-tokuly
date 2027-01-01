import type { Cover } from "@tokuly/core/happenings";
import { ROW_UNKNOWN, rowStands, sosRuns } from "@tokuly/core/map";
import type { DayReel } from "@tokuly/core/stories";
import { useIsFocused } from "expo-router";
import { useLayoutEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { ScrollView } from "#/components/scroll-view";
import { useMe } from "#/features/session/store";
import { useDayRow, useInPlace } from "#/features/stories/day";
import { useTheme } from "#/lib/theme";
import { useActiveSos } from "./data";
import { useSharing } from "./sharing";

/**
 * The row of ノート over the map, as on the web: the same people, the same rings and the same player
 * (`useDayRow`), smaller. It has only who posted something today, so nobody knows whether it is there
 * before that is read: what is under it is `held` until then. What has to be pressed now is seen at once
 * instead: an SOS, or that friends still see where this device was. Later it moves nothing that is seen
 * (`rowStands`): `arrived` posts wait at the end of the status line until `show`.
 * `filled`: whether anything stands under it.
 */
export function useDayRowOver(filled: () => boolean) {
  // Unread is quiet: over the map the row only adds who posted; ノート has the same row and says it there.
  const { reels, isPending } = useDayRow();
  const myId = useMe()?.user?.id;
  const focused = useIsFocused();
  // Unread is quiet: the status line under the row says it.
  const { data: sos } = useActiveSos();
  const urgent = useSharing((state) => state.stopOwed) || sosRuns(sos);
  const [row, setRow] = useState(ROW_UNKNOWN);
  const [asked, setAsked] = useState(false);
  const [ends, setEnds] = useState<Cover | null>(null);
  const posts = reels.reduce((sum, reel) => sum + reel.posts.length, 0);
  const own = reels.some((reel) => reel.user.id === myId);
  // Before it is drawn, so what is under it is never seen in the wrong place.
  useLayoutEffect(() => {
    setRow((before) =>
      rowStands(before, { posts, own, isPending, urgent, asked }, () => ({
        empty: !filled(),
        // Another page is over the map: it is not seen moving.
        below: !focused,
      })),
    );
  }, [posts, own, isPending, urgent, asked, focused, filled]);
  const there = row.stands === "there";
  return {
    row: there && <DayRow reels={reels} onEnds={setEnds} />,
    /** Where the row ends, in the column it stands in: no bubble of the map goes under it. */
    ends: there ? ends : null,
    held: row.stands === "unknown",
    arrived: row.stands === "waits" ? posts : 0,
    show: () => setAsked(true),
  };
}

function DayRow({ reels: read, onEnds }: { reels: DayReel[]; onEnds(ends: Cover): void }) {
  const { t } = useTranslation("map");
  const { reels, play } = useInPlace({ reels: read, isPending: false });
  return (
    <ScrollView
      horizontal
      testID="map-day-row"
      accessibilityLabel={t("stories.today")}
      showsHorizontalScrollIndicator={false}
      // As wide as its faces: beside them the map takes the tap.
      className="min-h-20 max-w-full grow-0 self-start"
      contentContainerClassName="gap-2.5 py-1"
      onLayout={({ nativeEvent: { layout } }) =>
        onEnds({ top: layout.y, right: layout.x + layout.width, bottom: layout.y + layout.height })
      }
    >
      {reels.map((reel) => (
        <Face key={reel.user.id} reel={reel} onPress={() => play(reel)} />
      ))}
    </ScrollView>
  );
}

function Face({ reel, onPress }: { reel: DayReel; onPress(): void }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const { user, unseen, posts } = reel;
  return (
    <Pressable
      testID={`map-day-reel-${user.handle}`}
      accessibilityRole="button"
      accessibilityLabel={t("stories.play", { name: nameOf({ user }), count: posts.length })}
      onPress={onPress}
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
