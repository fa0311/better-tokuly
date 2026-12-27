/** The tabs of `/friends`. Apart from the screen, which the route would otherwise load at startup. */
export const FRIENDS_TABS = ["friends", "requests", "find", "invite"] as const;
export type FriendsTab = (typeof FRIENDS_TABS)[number];

/** `?tab=find`: where every "add friends" of the app leads. */
export function parseFriendsSearch(search: Record<string, unknown>): { tab?: FriendsTab } {
  const tab = FRIENDS_TABS.find((known) => known === search.tab);
  return tab && tab !== "friends" ? { tab } : {};
}
