import { formatPercent } from "@tokuly/core/footprints";
import { footprintsPath } from "@tokuly/core/map";
import { useTranslation } from "react-i18next";
import { useHeld } from "#/components/held";
import { ProfileCount, ProfileLink } from "#/components/profile";
import { openHref } from "#/features/navigation/tabs-under";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useFootprintStats } from "./data";

/** The owner's footprint numbers, in their own block: they lead to あしあと on the map. */
function FootprintStats({ profile, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("profile");
  const stats = profile.stats;
  if (!stats || !isSelf) return null;
  return (
    <>
      <ProfileCount
        value={formatPercent(stats.exploredPercent)}
        label={t("stats.explored")}
        onPress={() => openHref(footprintsPath())}
      />
      <ProfileCount
        value={stats.visitedCountryCount}
        label={t("stats.countries", { count: stats.visitedCountryCount })}
        onPress={() => openHref(footprintsPath())}
      />
    </>
  );
}

/** Someone else's scratch map, as much of it as they show. Hidden exactly when they hide it. */
function FootprintsLink({ user, isSelf }: ProfileSectionProps) {
  const { t } = useTranslation("footprints");
  const stats = useFootprintStats(isSelf ? "" : user.id);
  useHeld(stats);
  if (isSelf || !stats.data || Number(stats.data.totalCellCount) === 0) return null;
  return (
    <ProfileLink
      testID="profile-footprints"
      emoji="👣"
      label={t("profile.link")}
      onPress={() => openHref(footprintsPath(user.id))}
    />
  );
}

export default [
  { id: "footprints", slot: "own", order: 10, Component: FootprintStats },
  { id: "footprints-link", slot: "link", order: 40, Component: FootprintsLink },
] satisfies ProfileSection[];
