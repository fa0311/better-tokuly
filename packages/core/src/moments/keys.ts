/** Query keys of moments (いまの瞬間). */
export const momentKeys = {
  all: ["moments"] as const,
  /** The caller's day: the prompt, the window, their own moment, whether friends are unlocked. */
  today: ["moments", "today"] as const,
  /** Friends' moments of their current day (infinite). */
  friends: ["moments", "friends"] as const,
  moment: (momentId: string) => ["moments", "moment", momentId] as const,
  moments: ["moments", "moment"] as const,
  calendar: (year: number, month: number) => ["moments", "calendar", year, month] as const,
  calendars: ["moments", "calendar"] as const,
  reactions: (momentId: string) => ["moments", "reactions", momentId] as const,
  /** The caller's RealMoji library. */
  realmojis: ["moments", "realmojis"] as const,
  settings: ["moments", "settings"] as const,
};

/** Query keys of the 2-second vlog. */
export const vlogKeys = {
  all: ["vlogs"] as const,
  /** Friends' vlogs of the last 24 hours (infinite). */
  friends: ["vlogs", "friends"] as const,
  /** The caller's group chats, with how many vlogs each has. */
  groups: ["vlogs", "groups"] as const,
  /** The vlogs of the last 24 hours shared with one group chat (infinite). */
  group: (conversationId: string) => ["vlogs", "group", conversationId] as const,
  groupLists: ["vlogs", "group"] as const,
  /** The caller's own vlogs of one day (`YYYY-MM-DD`). */
  day: (date: string) => ["vlogs", "day", date] as const,
  days: ["vlogs", "day"] as const,
  /** The caller's day as one video, if it was asked for. */
  dayVideo: (date: string) => ["vlogs", "dayVideo", date] as const,
  dayVideos: ["vlogs", "dayVideo"] as const,
  calendar: (year: number, month: number) => ["vlogs", "calendar", year, month] as const,
  calendars: ["vlogs", "calendar"] as const,
  vlog: (vlogId: string) => ["vlogs", "vlog", vlogId] as const,
  vlogs: ["vlogs", "vlog"] as const,
};
