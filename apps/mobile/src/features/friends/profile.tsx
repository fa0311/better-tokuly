import { summaryFromProfile } from "@tokuly/core/friends";
import type { FollowListTab } from "@tokuly/core/friends/follow-lists";
import { router } from "expo-router";
import { Lock } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { usePlace } from "#/components/held";
import { UserFace, useNameOf } from "#/components/identity";
import { ProfileCount } from "#/components/profile";
import { useTheme } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useFollowSummary } from "./data";

const openList = (handle: string, tab: FollowListTab) =>
  router.push({ pathname: "/u/[handle]/follows", params: { handle, tab } });

/** The profile's follow numbers and relation: the card's values first, then the live summary. */
function useProfileFollows({ profile, user }: ProfileSectionProps) {
  return useFollowSummary(user.id, summaryFromProfile(profile));
}

/** Two of the header's numbers: followers and following, each opening its list. */
function FollowStats(props: ProfileSectionProps) {
  const { t } = useTranslation("follows");
  const summary = useProfileFollows(props).data;
  const { user } = props;
  if (!summary) return null;
  return (
    <>
      <ProfileCount
        testID="profile-followers"
        value={summary.followerCount}
        label={t("stats.followers", { count: summary.followerCount })}
        onPress={() => openList(user.handle, "followers")}
      />
      <ProfileCount
        testID="profile-following"
        value={summary.followingCount}
        label={t("stats.following")}
        onPress={() => openList(user.handle, "following")}
      />
    </>
  );
}

/** "フォローされているよ", the lock, and "followed by A, B and N others", as on the web. */
function FollowContext(props: ProfileSectionProps) {
  const nameOf = useNameOf();
  const { t } = useTranslation("follows");
  const { colors } = useTheme();
  const { user, isSelf } = props;
  // Unread is quiet: the profile is whole without who follows whom; the lists say it.
  const { data, read } = useProfileFollows(props);
  // Unread is quiet: what the card says stands here then. Who among one's own follows follows them comes with the read.
  const place = usePlace(isSelf ? undefined : read);
  const summary = place === "missed" ? summaryFromProfile(props.profile) : data;
  if (isSelf || place === "waiting" || !summary) return null;
  const known = summary.knownFollowers;
  const others = Math.max(0, summary.knownFollowerCount - known.length);
  const followsYou = summary.relation?.followsYou;
  if (!followsYou && !summary.locked && known.length === 0) return null;
  const names = known.map((follower) => nameOf({ user: follower })).join(t("known.separator"));
  return (
    <View className="gap-2">
      {(followsYou || summary.locked) && (
        <View className="flex-row flex-wrap gap-2">
          {followsYou && (
            <View
              testID="profile-follows-you"
              className="h-7 justify-center rounded-full bg-sky px-3"
            >
              <Text className="text-xs font-black text-[#17122b]">{t("tag.followsYou")}</Text>
            </View>
          )}
          {summary.locked && (
            <View className="h-7 flex-row items-center gap-1 rounded-full bg-surface px-3">
              <Lock size={14} color={colors.ink} />
              <Text className="text-xs font-black text-ink">{t("tag.locked")}</Text>
            </View>
          )}
        </View>
      )}
      {known.length > 0 && (
        <Pressable
          testID="profile-known-followers"
          accessibilityRole="link"
          onPress={() => openList(user.handle, "known-followers")}
          className="min-h-11 flex-row items-center gap-2 active:opacity-60"
        >
          <View className="flex-row">
            {known.slice(0, 3).map((follower, index) => (
              <View key={follower.id} style={{ marginLeft: index === 0 ? 0 : -8 }}>
                <UserFace user={follower} size="xs" link={false} outlined />
              </View>
            ))}
          </View>
          <Text className="min-w-0 flex-1 text-sm font-bold text-ink-soft">
            {others > 0
              ? t("known.withOthers", { names, count: others })
              : t("known.only", { names })}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

export default [
  { id: "follows-context", slot: "status", order: 5, Component: FollowContext },
  { id: "follows", slot: "stat", order: 10, Component: FollowStats },
] satisfies ProfileSection[];
