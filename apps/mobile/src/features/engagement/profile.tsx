import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ProfileLink } from "#/components/profile";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";

/** 「コレクション」 among a profile's links, as the web's: what they show to everybody, or one's own. */
function CollectionsLink({ user, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("engagement");
  return (
    <ProfileLink
      testID="profile-link-collections"
      emoji="🗂️"
      label={t("bookmarks.collections")}
      onPress={() =>
        router.push(isSelf ? "/bookmarks" : `/collections?user=${encodeURIComponent(user.handle)}`)
      }
    />
  );
}

export default [
  { id: "collections", slot: "link", order: 30, Component: CollectionsLink },
] satisfies ProfileSection[];
