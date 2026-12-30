/** Comments, and the field that writes one with its stamps, emojis and pictures. */
const THREAD = ["comments", "message", "emoji", "stamps", "media", "engagement"];

/** A profile shows a part of many areas. */
const PROFILE = [
  "profile",
  "profileBook",
  "follows",
  "friends",
  "notes",
  "channels",
  "notelists",
  "polls",
  "engagement",
  "stories",
  "ask",
  "plans",
  "quest",
  "school",
  "spaces",
  "stamps",
  "emoji",
  "shorts",
  "community",
  "footprints",
  "federation",
  "chat",
  "map",
];

/** What a plan may have in it: a group, the people asked, a place, its comments. */
const PLAN = [...THREAD, "community", "friends", "map", "places", "school", "chat"];

/**
 * The words a page under an address opens with besides those named like it: of the parts it is made
 * of, those that are drawn only once their data is there among them. A part whose area is missing
 * here is drawn without its words when its data is there before them, and what stands beside it
 * moves as they come. `screens --words` opens every screen and fails on one that asks for an area its
 * address does not name (docs/develop/testing.md).
 */
const AREAS: Record<string, readonly string[]> = {
  "/": ["auth"],
  activity: ["engagement", "channels", "notes", "school"],
  admin: ["miniapps", "chat", "media"],
  announcements: ["school"],
  ask: [...THREAD, "wallet"],
  bookmarks: ["notes", "channels", "engagement", "school"],
  c: ["video", "live", "shorts", "engagement"],
  // What a group does together: its rooms, a watch party, a study room, its plans and polls. And
  // the cards of what a message links to.
  chat: [
    ...THREAD,
    "spaces",
    "video",
    "school",
    "plans",
    "polls",
    "map",
    "places",
    "live",
    "miniapps",
    "invites",
    "friends",
    "voice",
  ],
  circles: ["friends", "notelists", "school"],
  clip: [...THREAD, "video", "live"],
  collections: ["engagement", "channels", "notes"],
  communities: [...THREAD, "community", "plans", "map"],
  developers: ["dev", "connectedApps", "media"],
  docs: ["dev"],
  emoji: ["media", "engagement", "school"],
  fediverse: ["federation", "engagement"],
  friends: [
    "follows",
    "circles",
    "profile",
    "engagement",
    "plans",
    "school",
    "map",
    "chat",
    "spaces",
  ],
  g: [...THREAD, "community", "plans", "invites"],
  // Pages a link from outside opens, which offer the phone app (`OpenInApp`).
  invite: ["pwa", "friends", "map"],
  join: ["pwa", "invites", "community", "video", "chat"],
  live: [...THREAD, "permissions", "wallet", "video", "school"],
  login: ["legal", "auth", "accounts"],
  lookback: ["history", "stories", "moments", "notes", "plans", "school", "media", "map"],
  map: [
    "permissions",
    "school",
    "plans",
    "friends",
    "places",
    "engagement",
    "notes",
    "spaces",
    "chat",
    "stamps",
  ],
  me: PROFILE,
  miniapps: ["engagement", "chat", "wallet"],
  moments: [...THREAD, "school", "map"],
  news: [...THREAD, "school"],
  // A note with a poll, and a post of another server.
  notes: [
    "polls",
    "federation",
    "engagement",
    "school",
    "channels",
    "notelists",
    "stories",
    "circles",
    "map",
  ],
  notifications: ["permissions", "school", "friends"],
  oauth: ["legal", "dev", "connectedApps"],
  overlay: ["live"],
  party: ["video", "message", "emoji", "stamps", "invites"],
  pay: ["wallet", "miniapps", "dev", "legal"],
  places: [...THREAD, "map", "notes", "plans", "school"],
  plans: PLAN,
  playlist: [...THREAD, "video"],
  // The operator's documents, and the pages that link to them (`LegalLinks`).
  privacy: ["legal"],
  q: ["pwa", "ask"],
  quest: ["school", "wallet", "chat"],
  recap: ["lookback", "notes", "school", "places", "history", "moments"],
  "reset-password": ["legal", "auth"],
  rules: ["legal"],
  school: ["invites", "chat", "engagement"],
  search: ["settings", "deck", "map", "school", "profile", "news", "friends"],
  // Pages under /settings.
  appearance: ["themeEditor"],
  comments: ["message"],
  move: ["federation"],
  reactions: ["engagement"],
  settings: ["legal", "map", "permissions", "follows", "comments", "chat", "profileBook", "media"],
  share: ["map"],
  "share-in": ["pwa", "chat"],
  shorts: ["video", "engagement", "school", "emoji", "notes", "media", "map"],
  signup: ["legal", "auth"],
  sound: ["shorts"],
  spaces: ["engagement", "invites"],
  stamps: [...THREAD, "school", "wallet"],
  stories: ["moments", "engagement", "emoji", "media", "map"],
  studio: ["video", "media", "permissions", "live", "shorts", "school", "map"],
  tag: ["notes", "channels", "engagement"],
  terms: ["legal"],
  u: PROFILE,
  "undo-email-change": ["legal", "auth"],
  "verify-email": ["legal", "auth"],
  vlog: [...THREAD, "moments", "school", "permissions", "notes", "map"],
  watch: [...THREAD, "video", "school"],
};

/** What the words of an address are named: like a part of it (`/quest/ranking`: `quest`), and what `AREAS` adds. */
export function wordsOfAddress(path: string): string[] {
  const parts = path === "/" ? ["/"] : path.split("/").filter(Boolean);
  return [...parts, ...parts.flatMap((part) => AREAS[part] ?? [])];
}
