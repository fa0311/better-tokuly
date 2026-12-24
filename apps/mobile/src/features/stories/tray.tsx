import type { notes } from "@tokuly/api";
import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { nameOf, UserFace, UserName } from "#/components/identity";
import { Skeleton } from "#/components/page";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { useStoryTray } from "./data";

function Ring({ reel, mine }: { reel: notes.StoryReel; mine: boolean }) {
  const { t } = useTranslation("stories");
  const { colors } = useTheme();
  const user = reel.user;
  const name = nameOf({ user });
  const unseen = !mine && reel.hasUnseen;
  return (
    <Pressable
      testID={`story-ring-${user?.handle}`}
      accessibilityRole="button"
      accessibilityLabel={
        mine ? t("tray.mine") : unseen ? t("tray.unseen", { name }) : t("tray.seen", { name })
      }
      onPress={() =>
        router.push({ pathname: "/stories/[userId]", params: { userId: user?.id ?? "" } })
      }
      className="w-[72px] items-center gap-1"
    >
      <View
        testID={unseen ? `story-unseen-${user?.handle}` : undefined}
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

/**
 * The row of rings: the viewer's own first (or a "+" to leave one), then
 * friends with stories they have not watched, then the rest. A ring opens
 * the viewer, which plays on through the row.
 */
export function StoryTray() {
  const { t } = useTranslation("stories");
  const me = useMe();
  const tray = useStoryTray();
  const reels = tray.data ?? [];
  const myId = me?.user?.id;
  const own = reels.find((reel) => reel.user?.id === myId);
  const others = reels.filter((reel) => reel.user?.id !== myId);
  return (
    <ScrollView
      horizontal
      testID="story-tray"
      showsHorizontalScrollIndicator={false}
      // A horizontal list is as tall as its rings, not as the room left on the screen.
      className="grow-0"
      contentContainerClassName="gap-2 px-3 py-2"
    >
      <View className="items-center">
        {own ? (
          <Ring reel={own} mine />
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
        <Pressable
          testID="story-new"
          accessibilityRole="button"
          accessibilityLabel={t("tray.add")}
          onPress={() => router.push("/stories/new")}
          className="absolute top-12 right-1 rounded-full border-2 border-surface bg-brand p-0.5"
        >
          <Plus color="white" size={16} strokeWidth={3} />
        </Pressable>
      </View>
      {tray.isPending &&
        [0, 1, 2].map((index) => (
          <View key={index} className="w-[72px] items-center gap-1">
            <Skeleton className="size-[70px] rounded-[22px]" />
            <Skeleton className="h-3 w-12 rounded-full" />
          </View>
        ))}
      {others.map((reel) => (
        <Ring key={reel.user?.id} reel={reel} mine={false} />
      ))}
      {tray.data && others.length === 0 && (
        <Text className="self-center px-2 pb-4 text-sm font-bold text-ink-faint">
          {t("tray.empty")}
        </Text>
      )}
    </ScrollView>
  );
}
