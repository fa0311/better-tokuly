import { type geo, toDate } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { flagEmoji, regionName } from "./keys";
import { formatPercent } from "./levels";

const ns = { ns: "footprints" } as const;

/** Since when a report of new cells counts, on `zone`'s calendar; empty when it does not say. */
export function footprintsSince(i18n: I18n, recap: geo.GetRecapResponse, zone: string): string {
  const date = toDate(recap.since)?.toLocaleDateString(i18n.language, {
    timeZone: zone,
    month: "short",
    day: "numeric",
  });
  return date ? i18n.t("recap.since", { ...ns, date }) : "";
}

/** The facts of a report of new cells as short lines, the same on the page and on the picture to share. */
export function footprintsFacts(
  i18n: I18n,
  recap: geo.GetRecapResponse,
  formatDistance: (meters: number) => string,
): string[] {
  const named = (region: geo.Region | undefined) => regionName(region, i18n.language);
  return [
    ...(recap.distanceMeters >= 10
      ? [
          `👟 ${i18n.t("recap.distance", { ...ns, distance: formatDistance(recap.distanceMeters) })}`,
        ]
      : []),
    ...recap.newRegions
      .slice(0, 3)
      .map(
        (region) =>
          `${flagEmoji(region.countryCode)} ${i18n.t("recap.newRegion", { ...ns, region: named(region) })}`,
      ),
    ...recap.regions
      .slice(0, 2)
      .map(
        (stat) =>
          `📈 ${i18n.t("recap.regionNow", { ...ns, region: named(stat.region), percent: formatPercent(stat.percent) })}`,
      ),
  ];
}
