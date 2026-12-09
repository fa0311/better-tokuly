import { summaryFromProfile } from "@tokuly/core/friends";
import { useTranslation } from "react-i18next";
import { ProfileCount } from "#/components/profile";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";

/** Two of the header's numbers: followers and following, as the profile's follow card says. */
function FollowStats({ profile }: ProfileSectionProps) {
  const { t } = useTranslation("follows");
  const summary = summaryFromProfile(profile);
  if (!summary) return null;
  return (
    <>
      <ProfileCount
        testID="profile-followers"
        value={summary.followerCount}
        label={t("stats.followers")}
      />
      <ProfileCount
        testID="profile-following"
        value={summary.followingCount}
        label={t("stats.following")}
      />
    </>
  );
}

export default [
  { id: "follows", slot: "stat", order: 10, Component: FollowStats },
] satisfies ProfileSection[];
