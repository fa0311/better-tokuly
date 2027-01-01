import type { common } from "@tokuly/api";
import type { DayReel } from "@tokuly/core/stories";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { NotRead, Skeleton } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { useUserStories } from "./data";
import { useDayRow, useInPlace } from "./day";

function Ring({ reel, mine, onPress }: { reel: DayReel; mine: boolean; onPress(): void }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("stories");
  const { colors } = useTheme();
  const user = reel.user;
  const name = nameOf({ user });
  const unseen = !mine && reel.unseen;
  return (
    <Pressable
      testID={`story-ring-${user.handle}`}
      accessibilityRole="button"
      accessibilityLabel={
        mine ? t("tray.mine") : unseen ? t("tray.unseen", { name }) : t("tray.seen", { name })
      }
      onPress={onPress}
      className="w-[72px] items-center gap-1"
    >
      <View
        testID={unseen ? `story-unseen-${user.handle}` : undefined}
        className="rounded-[22px] p-[3px]"
        style={{ borderWidth: 3, borderColor: unseen ? colors.pink : colors.line }}
      >
        <UserFace link={false} user={user} size="lg" />
      </View>
      {mine ? (
        <Text numberOfLines={1} className="text-xs text-ink-soft">
          {t("tray.mine")}
        </Text>
      ) : (
        <UserName
          link={false}
          user={user}
          size="xs"
          className={unseen ? "font-black text-ink" : "text-ink-soft"}
        />
      )}
    </Pressable>
  );
}

/** A face 96 points wide with its ring around it, which takes no room of its own. */
const RING = { position: "absolute", top: -7, right: -7, bottom: -7, left: -7 } as const;

/**
 * A person's face on their profile, as on the web: while they have stories the viewer may see it has the ring,
 * and a tap plays them.
 */
export function StoryRing({ user, children }: { user: common.UserSummary; children: ReactNode }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("stories");
  const { colors } = useTheme();
  // Unread is quiet: the face stands without its ring, and the profile is the same.
  const stories = useUserStories(user.id).data ?? [];
  const unseen = stories.some((story) => !story.viewed);
  return (
    <Pressable
      testID="story-ring"
      disabled={stories.length === 0}
      accessible={stories.length > 0}
      accessibilityRole={stories.length > 0 ? "button" : undefined}
      accessibilityLabel={
        stories.length > 0 ? t("tray.play", { name: nameOf({ user }) }) : undefined
      }
      onPress={() =>
        router.push({ pathname: "/stories/of/[userId]", params: { userId: user.id, alone: "1" } })
      }
    >
      {stories.length > 0 && (
        <View
          testID={unseen ? "story-ring-unseen" : "story-ring-seen"}
          pointerEvents="none"
          className="rounded-[36px]"
          style={[RING, { borderWidth: 4, borderColor: unseen ? colors.pink : colors.line }]}
        />
      )}
      {children}
    </Pressable>
  );
}

/**
 * The row above ともだち: what the viewer and their friends posted today (stories, いまの瞬間 and
 * 2秒Vlog), one ring for each person. The viewer's own comes first (or the way to leave a story),
 * then who has something they have not watched, then the rest. A ring opens the viewer, which plays
 * on through the row.
 */
export function DayRow() {
  const { t } = useTranslation("stories");
  const me = useMe();
  const day = useDayRow();
  const { reels, isPending, play } = useInPlace(day);
  const own = reels.find((reel) => reel.user.id === me?.user?.id);
  const others = isPending ? [] : reels.filter((reel) => reel !== own);
  return (
    <ScrollView
      horizontal
      testID="day-row"
      showsHorizontalScrollIndicator={false}
      // A horizontal list is as tall as its rings, not as the room left on the screen.
      className="grow-0"
      contentContainerClassName="gap-2 px-3 py-2"
    >
      <View className="items-center">
        {own ? (
          <Ring reel={own} mine onPress={() => play(own)} />
        ) : (
          <Pressable
            testID="story-add"
            accessibilityRole="button"
            accessibilityLabel={t("tray.add")}
            onPress={() => router.push("/stories/new")}
            className="w-[72px] items-center gap-1"
          >
            <View
              className="rounded-[22px] p-[3px]"
              style={{ borderWidth: 3, borderColor: "transparent" }}
            >
              <UserFace link={false} user={me?.user} size="lg" />
            </View>
            <Text numberOfLines={1} className="text-xs font-black text-brand">
              {t("tray.add")}
            </Text>
          </Pressable>
        )}
      </View>
      {isPending &&
        [0, 1, 2].map((index) => (
          <View key={index} className="w-[72px] items-center gap-1">
            <Skeleton className="size-[70px] rounded-[22px]" />
            <Skeleton className="h-3 w-12 rounded-full" />
          </View>
        ))}
      {others.map((reel) => (
        <Ring key={reel.user.id} reel={reel} mine={false} onPress={() => play(reel)} />
      ))}
      {!isPending && day.unread.length > 0 && (
        <View className="min-w-56">
          <NotRead compact query={day.unread} namespace="stories" />
        </View>
      )}
      {!isPending && day.unread.length === 0 && others.length === 0 && (
        <Text className="self-center px-2 pb-4 text-sm font-bold text-ink-faint">
          {t("tray.empty")}
        </Text>
      )}
    </ScrollView>
  );
}
