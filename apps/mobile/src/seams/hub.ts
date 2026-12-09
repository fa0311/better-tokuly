import { HUB_ENTRIES, type HubEntry, hubSections, NOTIFICATIONS } from "@tokuly/core/navigation";

/**
 * The hub under the own profile (じぶん): the entries of `@tokuly/core/navigation`, in titled
 * sections, the same as on the web. An area that is not an entry is a sub-page of one, reached
 * through that entry's section switcher; a new one joins an entry there, not here.
 */
export const HUB = hubSections();

export type { HubEntry };

/**
 * The badge key of the hub's tab: everything that waits on じぶん, added up: behind the entries,
 * and behind the bell (the notifications are no tab).
 */
export const HUB_BADGE = "hub";

export function waitingInHub(counts: Record<string, number>): number {
  return HUB_ENTRIES.reduce(
    (sum, entry) => sum + (entry.badge ? (counts[entry.badge] ?? 0) : 0),
    counts[NOTIFICATIONS.badge] ?? 0,
  );
}
