import { useInfiniteQuery } from "@tanstack/react-query";
import { communityQueries } from "@tokuly/core/community";
import { localized } from "@tokuly/core/quest";
import { router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { usePlace } from "#/components/held";
import { ScrollView } from "#/components/scroll-view";
import { useTheme } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { communityClient, NS } from "./data";
import { CommunityIcon } from "./parts";

/**
 * The public communities a person chose to show on their profile, as a row of chips, and the way to
 * all of them. When the row does not arrive, the profile's own card names a few in its place.
 */
function ProfileCommunities({ profile, user }: ProfileSectionProps) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const read = useInfiniteQuery(communityQueries.ofUser(communityClient, user.id));
  // Unread is quiet: the profile's card names a few of them, and the heading still leads to all.
  const place = usePlace(read);
  const missed = place === "missed";
  const communities = missed ? [] : (read.data?.pages.flatMap((page) => page.items) ?? []);
  const named = missed
    ? profile.cards.find((card) => card.kind === "community.memberships")
    : undefined;
  if (communities.length === 0 && !named) return null;
  return (
    <View testID="profile-communities">
      <View className="min-h-11 flex-row items-center justify-between gap-3">
        <Heading level={4} oneLine inLine="shrinks">
          {t("profile.title")}
        </Heading>
        <Pressable
          testID="profile-communities-all"
          accessibilityRole="link"
          onPress={() => router.push(`/communities?member=${user.id}`)}
          className="min-h-11 flex-row items-center active:opacity-70"
        >
          <Text className="text-sm font-black text-brand">{t("common:seeAll")}</Text>
          <ChevronRight size={16} color={colors.brand} />
        </Pressable>
      </View>
      {named && (
        <Text numberOfLines={1} className="text-sm font-bold text-ink">
          {localized(named.text, i18n.language)}
        </Text>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {communities.map((c) => (
          <Pressable
            key={c.id}
            testID={`profile-community-${c.handle}`}
            accessibilityRole="link"
            accessibilityLabel={c.name}
            onPress={() => router.push(`/g/${c.handle}`)}
            className="min-h-11 flex-row items-center gap-2 rounded-2xl bg-surface py-1.5 pr-3.5 pl-1.5 active:opacity-70"
          >
            <CommunityIcon community={c} size="sm" />
            <Text numberOfLines={1} className="max-w-40 text-sm font-bold text-ink">
              {c.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export default [
  { id: "community", slot: "card", order: 60, Component: ProfileCommunities },
] satisfies ProfileSection[];
