export const ACTIVITY_TABS = ["friends", "reports"] as const;
export type ActivityTab = (typeof ACTIVITY_TABS)[number];

/** Reads `/activity?tab=…`; without one of the tabs it is one's own log, a kind of ふりかえり. */
export function parseActivitySearch(search: Record<string, unknown>): { tab?: ActivityTab } {
  const tab = ACTIVITY_TABS.find((value) => value === search.tab);
  return tab ? { tab } : {};
}
