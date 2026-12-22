import { useTranslation } from "react-i18next";
import { ProfileLink } from "#/components/profile";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { NS } from "./data";
import { openCreator } from "./parts";

/** A creator's published packs, among the profile's links once there are any. */
function CreatorLink({ profile, user }: ProfileSectionProps) {
  const { t } = useTranslation(NS);
  if (!profile.stats?.stampPackCount) return null;
  return (
    <ProfileLink
      testID="profile-link-stamps"
      emoji="🎨"
      label={t("creator.profileLink")}
      onPress={() => openCreator(user.id)}
    />
  );
}

export default [
  { id: "stamps-creator", slot: "link", order: 50, Component: CreatorLink },
] satisfies ProfileSection[];
