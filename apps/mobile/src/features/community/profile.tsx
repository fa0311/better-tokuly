import { useInfiniteQuery } from "@tanstack/react-query";
import { communityQueries } from "@tokuly/core/community";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useHold } from "#/components/show-together";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { communityClient, NS } from "./data";
import { CommunityIcon } from "./parts";

/** The public communities a person chose to show on their profile, as a row of chips. */
function ProfileCommunities({ user }: ProfileSectionProps) {
  const { t } = useTranslation(NS);
  const read = useInfiniteQuery(communityQueries.ofUser(communityClient, user.id));
  useHold(read);
  const communities = read.data?.pages.flatMap((page) => page.items) ?? [];
  if (communities.length === 0) return null;
  return (
    <View testID="profile-communities" className="gap-2">
      <Text accessibilityRole="header" className="text-sm font-black text-ink-soft">
        {t("profile.title")}
      </Text>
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
