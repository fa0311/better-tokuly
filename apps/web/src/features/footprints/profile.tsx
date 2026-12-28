import { formatPercent } from "@tokuly/core/footprints";
import { ProfileCount, ProfileLink } from "#/components/profile";
import { useTranslation } from "#/lib/use-translation";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";

/** The owner's footprint numbers, in their own block: they lead to あしあと on the map. */
function FootprintStats({ profile, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("footprints");
  const stats = profile.stats;
  if (!stats || !isSelf) return null;
  return (
    <>
      <ProfileCount
        value={formatPercent(stats.exploredPercent)}
        label={t("profile:stats.explored")}
        link={{ to: "/map", search: { footprints: "me" } }}
      />
      <ProfileCount
        value={stats.visitedCountryCount}
        label={t("profile:stats.countries", { count: stats.visitedCountryCount })}
        link={{ to: "/map", search: { footprints: "me" } }}
      />
    </>
  );
}

/** Someone else's scratch map, as much of it as they show. */
function FootprintsLink({ user, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("footprints");
  if (isSelf) return null;
  return (
    <ProfileLink
      emoji="👣"
      label={t("profile.link")}
      link={{ to: "/map", search: { footprints: user.id } }}
      testId="profile-link-footprints"
    />
  );
}

export default [
  { id: "footprints", slot: "own", order: 10, Component: FootprintStats },
  { id: "footprints-link", slot: "link", order: 40, Component: FootprintsLink },
] satisfies ProfileSection[];
