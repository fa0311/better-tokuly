import { ProfileLink } from "#/components/profile";
import { useTranslation } from "#/lib/use-translation";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";

/** A creator's published packs, among the profile's links once there are any. */
function CreatorLink({ profile, user }: ProfileSectionProps) {
  const { t } = useTranslation("stamps");
  if (!profile.stats?.stampPackCount) return null;
  return (
    <ProfileLink
      emoji="🎨"
      label={t("creator.profileLink")}
      link={{ to: "/stamps/creator/$userId", params: { userId: user.id } }}
      testId="profile-link-stamps"
    />
  );
}

export default [
  { id: "stamps-creator", slot: "link", order: 50, Component: CreatorLink },
] satisfies ProfileSection[];
