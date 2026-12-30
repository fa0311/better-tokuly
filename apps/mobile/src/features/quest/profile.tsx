import { localized, profileQuest } from "@tokuly/core/quest";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Card, Chip } from "#/components/card";
import { useNameOf } from "#/components/identity";
import { ProfileLink } from "#/components/profile";
import { useTheme } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { BadgeMedal, LevelPill, TitlePill, useBadgeName } from "./parts";

/**
 * Under the bio, read from the profile (no request of its own): the person's level and the title
 * (称号) they wear, and, on a friend's profile, the streak the viewer has with them.
 */
function QuestStatus({ profile, user, isSelf }: ProfileSectionProps) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("quest");
  const { shown, level, title: worn, streakDays: days, streakExpiring } = profileQuest(profile);
  if (!shown && days === 0) return null;
  const title = localized(worn, i18n.language);
  return (
    <View testID="quest-profile-status" className="flex-row flex-wrap items-center gap-2">
      {level > 0 && (
        <Pressable
          testID="quest-profile-open"
          accessibilityRole="link"
          accessibilityLabel={t("profile.open", { name: nameOf({ user }) })}
          hitSlop={8}
          onPress={() => router.push(`/quest/u/${user.handle}`)}
          className="flex-row items-center gap-2"
        >
          <LevelPill level={level} />
          {title ? <TitlePill title={title} /> : null}
        </Pressable>
      )}
      {!isSelf && days > 0 && (
        <Pressable
          testID="quest-profile-streak"
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => router.push("/quest/streaks")}
        >
          <Chip tone="paper">{`${streakExpiring ? "⌛" : "🔥"} ${t(streakExpiring ? "profile.streakExpiring" : "common:streak.days", { count: days })}`}</Chip>
        </Pressable>
      )}
    </View>
  );
}

/** The badges the person chose to show. Their own empty showcase invites them to fill it. */
function QuestShowcase({ profile, user, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("quest");
  const { colors } = useTheme();
  const badgeName = useBadgeName();
  const { shown, showcase } = profileQuest(profile);
  if (!shown || (showcase.length === 0 && !isSelf)) return null;
  return (
    <Card testID="quest-profile" className="gap-3 p-4">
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
      {showcase.length === 0 ? (
        <View className="min-h-[84px] justify-center">
          <Text className="text-sm font-bold text-ink-soft">{t("profile.showcaseEmpty")}</Text>
        </View>
      ) : (
        <View className="min-h-[84px] flex-row flex-wrap gap-x-3 gap-y-4">
          {showcase.map((badge) => (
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

export default [
  { id: "quest", slot: "status", order: 30, Component: QuestStatus },
  { id: "quest-link", slot: "link", order: 20, Component: QuestLink },
  { id: "quest-showcase", slot: "card", order: 40, Component: QuestShowcase },
] satisfies ProfileSection[];
