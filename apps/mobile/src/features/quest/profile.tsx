import { localized, profileQuest } from "@tokuly/core/quest";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Card } from "#/components/card";
import { useNameOf } from "#/components/identity";
import { ProfileLink } from "#/components/profile";
import { useTheme } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { BadgeMedal, LevelPill, TitlePill, useBadgeName } from "./parts";

/**
 * A person's quest card, read from their profile (no request of its own):
 * the level and the title they wear, the streak the viewer has with them,
 * and the badges they chose to show. The caller's own empty showcase
 * invites them to fill it; someone who keeps their progress to themselves
 * shows nothing but the streak.
 */
function QuestCard({ profile, user, isSelf }: ProfileSectionProps) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("quest");
  const { colors } = useTheme();
  const badgeName = useBadgeName();
  const read = profileQuest(profile);
  const streak = !isSelf && read.streakDays > 0;
  if (!read.shown && !streak) return null;
  const title = localized(read.title, i18n.language);
  const showcase = read.shown && (read.showcase.length > 0 || isSelf);
  const pills = (
    <View className="flex-row flex-wrap items-center gap-2">
      {(read.level > 0 || title) && (
        <Pressable
          testID="quest-profile-open"
          accessibilityRole="link"
          accessibilityLabel={t("profile.open", { name: nameOf({ user }) })}
          hitSlop={8}
          onPress={() => router.push(`/quest/u/${user.handle}`)}
          className="flex-row items-center gap-2"
        >
          {read.level > 0 && <LevelPill level={read.level} />}
          {title ? <TitlePill title={title} /> : null}
        </Pressable>
      )}
      {streak && (
        <View className="rounded-full bg-surface-2 px-2.5 py-0.5">
          <Text className="text-xs font-black text-ink">
            {read.streakExpiring ? "⌛ " : "🔥 "}
            {t(read.streakExpiring ? "profile.streakExpiring" : "common:streak.days", {
              count: read.streakDays,
            })}
          </Text>
        </View>
      )}
    </View>
  );
  // Only the pills (a level, a title, a streak): they sit under the numbers by themselves, not in a card.
  if (!showcase)
    return (
      <View testID="quest-profile" className="px-1">
        {pills}
      </View>
    );
  return (
    <Card testID="quest-profile" className="gap-3 p-4">
      {pills}
      {showcase && (
        <>
          <Pressable
            testID="quest-profile-badges"
            accessibilityRole="button"
            onPress={() => router.push(isSelf ? "/quest/showcase" : `/quest/u/${user.handle}`)}
          >
            <Heading
              level={3}
              action={
                <View className="flex-row items-center">
                  <Text className="text-sm font-black text-brand">
                    {isSelf ? t("profile.edit") : t("profile.more")}
                  </Text>
                  <ChevronRight size={16} color={colors.brand} />
                </View>
              }
            >
              {t("profile.showcase")}
            </Heading>
          </Pressable>
          {/* The empty one has the room of a row: the first badge, which arrives by itself, moves nothing. */}
          {read.showcase.length === 0 ? (
            <View className="min-h-[84px] justify-center">
              <Text className="text-sm font-bold text-ink-soft">{t("profile.showcaseEmpty")}</Text>
            </View>
          ) : (
            <View className="min-h-[84px] flex-row flex-wrap gap-x-3 gap-y-4">
              {read.showcase.map((badge) => (
                <Pressable
                  key={badge.key}
                  testID={`quest-profile-badge-${badge.key}`}
                  accessibilityRole="button"
                  accessibilityLabel={badgeName(badge)}
                  onPress={() => router.push(`/quest/badges/${encodeURIComponent(badge.key)}`)}
                  className="w-16 items-center gap-1"
                >
                  <BadgeMedal badge={badge} owned size="sm" />
                  <Text numberOfLines={2} className="text-center text-[11px] font-bold text-ink">
                    {badgeName(badge)}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </Card>
  );
}

/** The person's quest page, among the profile's links, once they show their quest. */
function QuestLink({ profile, user }: ProfileSectionProps) {
  const { t } = useTranslation("quest");
  if (!profileQuest(profile).shown) return null;
  return (
    <ProfileLink
      testID="profile-link-quest"
      emoji="🏅"
      label={t("profile.link")}
      onPress={() => router.push(`/quest/u/${user.handle}`)}
    />
  );
}

/** Under the numbers of a profile: the person's level, title, streak and showcase. */
export default [
  { id: "quest", slot: "card", order: 5, Component: QuestCard },
  { id: "quest-link", slot: "link", order: 20, Component: QuestLink },
] satisfies ProfileSection[];
