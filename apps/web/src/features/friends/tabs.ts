/** The tabs of `/friends`. Apart from the screen, which the route would otherwise load at startup. */
export const FRIENDS_TABS = ["friends", "requests", "find", "invite"] as const;
export type FriendsTab = (typeof FRIENDS_TABS)[number];
