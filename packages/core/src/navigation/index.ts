/**
 * Where everything is: the primary items, the sub-pages each item or hub entry switches between,
 * the hub's sections and entries, and the groups of the settings. Both apps draw their navigation
 * from these, so the same names, order, icons and tints show everywhere
 * (`docs/develop/ui.md`, "Navigation").
 *
 * Labels are i18next keys with their namespace (`"common:nav.map"`). Icons are names of Lucide
 * icons, which both apps have under the same names (`lucide-react`, `lucide-react-native`); tints
 * are colour tokens (`@tokuly/core/tokens`). Paths are the web's; the app maps them to its own
 * screens.
 */

/** A Lucide icon, by its component name: the pictures of the navigation and of `@tokuly/core/actions`. */
export type IconName =
  | "Activity"
  | "Bell"
  | "Bookmark"
  | "CalendarDays"
  | "CalendarHeart"
  | "Clapperboard"
  | "Code"
  | "Database"
  | "FilePen"
  | "Footprints"
  | "GraduationCap"
  | "Hash"
  | "House"
  | "Info"
  | "LayoutGrid"
  | "Link2"
  | "ListChecks"
  | "ListVideo"
  | "History"
  | "MailQuestionMark"
  | "Map"
  | "MapPin"
  | "MapPinned"
  | "Medal"
  | "Megaphone"
  | "MessageCircle"
  | "Mic"
  | "Newspaper"
  | "Paintbrush"
  | "Paperclip"
  | "Radio"
  | "Settings"
  | "ShieldCheck"
  | "ShieldHalf"
  | "Smile"
  | "SmilePlus"
  | "Sparkles"
  | "Star"
  | "StickyNote"
  | "Flame"
  | "Trophy"
  | "TrendingUp"
  | "UserRound"
  | "Users"
  | "UsersRound"
  | "Wallet"
  | "Wand"
  | "Zap"
  | "BookOpen"
  | "Clock"
  | "DoorOpen"
  | "Tv"
  | "BellRing"
  | "CalendarCheck"
  | "CalendarPlus"
  | "Camera"
  | "CirclePlay"
  | "CirclePlus"
  | "Eye"
  | "Flag"
  | "Ghost"
  | "Hand"
  | "MapPinCheck"
  | "MapPinPlus"
  | "MessageSquare"
  | "MessagesSquare"
  | "Navigation"
  | "PenLine"
  | "Phone"
  | "Reply"
  | "Share2"
  | "UserPlus"
  | "Vibrate";

/** A bright fill for an icon bubble, with ink on it (`@tokuly/core/tokens`). */
export type Tint = "lime" | "pink" | "sky" | "sun" | "coral" | "mint";

export interface Destination {
  /** Unique across the app. */
  id: string;
  /** The web's path; the app opens its own screen for it, or this page of the web. */
  path: string;
  /** i18next key, with its namespace. */
  label: string;
  icon: IconName;
  /** Other words people look for it by in the quick search. */
  keywords?: readonly string[];
}

// ── Primary items ────────────────────────────────────────────────────────────────────────────

export type PrimaryId = "map" | "chat" | "notes" | "watch" | "me";

export interface PrimaryItem extends Destination {
  id: PrimaryId;
  /** The badge counted on the item (a key of the apps' badge stores). */
  badge?: string;
}

/** The primary items, one tap away on every screen, in the order both apps show them. */
export const PRIMARY_ITEMS: readonly PrimaryItem[] = [
  { id: "map", path: "/map", label: "common:nav.map", icon: "MapPinned" },
  { id: "chat", path: "/chat", label: "common:nav.chat", icon: "MessageCircle", badge: "chat" },
  { id: "notes", path: "/notes", label: "common:nav.notes", icon: "StickyNote" },
  { id: "watch", path: "/watch", label: "common:nav.watch", icon: "Clapperboard" },
  // The person's own picture stands for it where there is one.
  { id: "me", path: "/me", label: "common:nav.me", icon: "UserRound" },
];

/** The most primary items there may be. */
export const MAX_PRIMARY_ITEMS = 5;

/** Notifications: no primary item, a bell in the headers of the map and of じぶん. */
export const NOTIFICATIONS: Destination & { badge: string } = {
  id: "notifications",
  path: "/notifications",
  label: "common:nav.notifications",
  icon: "Bell",
  badge: "notifications",
};

// ── Hub ──────────────────────────────────────────────────────────────────────────────────────

export type HubSectionId = "connect" | "fun" | "create" | "account";

/** The hub's sections, in order. Titles: `common:hub.sections.<id>`. */
export const HUB_SECTIONS: readonly HubSectionId[] = ["connect", "fun", "create", "account"];

export interface HubEntry extends Destination {
  section: HubSectionId;
  tint: Tint;
  /** The badge counted on the entry. */
  badge?: string;
}

/** The most entries the hub may hold. */
export const MAX_HUB_ENTRIES = 12;

/** Every hub entry, in display order (by section, then as listed). */
export const HUB_ENTRIES: readonly HubEntry[] = [
  {
    id: "friends",
    section: "connect",
    path: "/friends",
    label: "common:nav.friends",
    icon: "Users",
    tint: "sky",
    badge: "friends",
    keywords: ["friends", "ともだち", "友達", "フレンド"],
  },
  {
    id: "plans",
    section: "connect",
    path: "/plans",
    label: "common:nav.plans",
    icon: "CalendarHeart",
    tint: "lime",
    badge: "plans",
    keywords: ["plans", "予定", "ひま"],
  },
  {
    id: "community",
    section: "connect",
    path: "/communities",
    label: "common:nav.community",
    icon: "UsersRound",
    tint: "mint",
    badge: "community",
  },
  {
    id: "spaces",
    section: "connect",
    path: "/spaces",
    label: "common:nav.spaces",
    icon: "Mic",
    tint: "sky",
    badge: "spaces",
  },
  {
    id: "quest",
    section: "fun",
    path: "/quest",
    label: "common:nav.quest",
    icon: "Trophy",
    tint: "sun",
    badge: "quest",
  },
  {
    id: "ask",
    section: "fun",
    path: "/ask",
    label: "common:nav.ask",
    icon: "MailQuestionMark",
    tint: "sun",
    badge: "ask",
  },
  {
    id: "school",
    section: "fun",
    path: "/school",
    label: "common:nav.school",
    icon: "GraduationCap",
    tint: "lime",
  },
  {
    id: "create",
    section: "create",
    path: "/studio",
    label: "common:nav.create",
    icon: "Wand",
    tint: "pink",
    keywords: ["studio", "スタジオ", "upload", "投稿"],
  },
  {
    id: "stamps",
    section: "create",
    path: "/stamps",
    label: "common:nav.stampsAndEmoji",
    icon: "Smile",
    tint: "sun",
    keywords: ["stamps", "emoji", "スタンプ", "絵文字"],
  },
  {
    id: "wallet",
    section: "account",
    path: "/wallet",
    label: "common:nav.wallet",
    icon: "Wallet",
    tint: "lime",
    keywords: ["coins", "コイン"],
  },
  {
    id: "settings",
    section: "account",
    path: "/settings",
    label: "common:nav.settings",
    icon: "Settings",
    tint: "mint",
    keywords: ["settings", "設定", "アカウント"],
  },
];

/** The hub's entries by section, empty sections left out. */
export function hubSections(): { id: HubSectionId; entries: HubEntry[] }[] {
  return HUB_SECTIONS.map((id) => ({
    id,
    entries: HUB_ENTRIES.filter((entry) => entry.section === id),
  })).filter((section) => section.entries.length > 0);
}

// ── Sub-pages ────────────────────────────────────────────────────────────────────────────────

/** What declares sub-pages: a primary item, a hub entry, or the notifications. */
export type SectionParent = PrimaryId | (typeof HUB_ENTRIES)[number]["id"] | "notifications";

export interface SubPage extends Destination {
  /** Shown only to staff. */
  staffOnly?: boolean;
}

/**
 * The sub-pages each primary item or hub entry switches between, in order; the first is the
 * parent's own page. One switcher draws them at the top of each (`SectionSwitcher` in both
 * apps).
 */
export const SUB_PAGES: Readonly<Partial<Record<SectionParent, readonly SubPage[]>>> = {
  map: [
    { id: "map", path: "/map", label: "common:nav.map", icon: "Map" },
    {
      id: "footprints",
      path: "/footprints",
      label: "common:nav.footprints",
      icon: "Footprints",
      keywords: ["footprints", "あしあと", "足跡"],
    },
    {
      id: "history",
      path: "/history",
      label: "common:nav.history",
      icon: "CalendarDays",
      keywords: ["history", "diary", "りれき", "履歴", "日記"],
    },
    {
      id: "places",
      path: "/places",
      label: "common:nav.places",
      icon: "MapPin",
      keywords: ["places", "checkin", "スポット", "場所", "チェックイン"],
    },
  ],
  notes: [
    { id: "timeline", path: "/notes", label: "common:nav.timeline", icon: "StickyNote" },
    {
      id: "lists",
      path: "/notes/lists",
      label: "common:nav.noteLists",
      icon: "ListChecks",
      keywords: ["lists", "ノートリスト"],
    },
    { id: "antennas", path: "/notes/antennas", label: "common:nav.antennas", icon: "Radio" },
    { id: "channels", path: "/notes/channels", label: "common:nav.channels", icon: "Hash" },
    { id: "clips", path: "/notes/clips", label: "common:nav.clips", icon: "Paperclip" },
    { id: "bookmarks", path: "/bookmarks", label: "common:nav.bookmarks", icon: "Bookmark" },
    {
      id: "drafts",
      path: "/notes/drafts",
      label: "common:nav.drafts",
      icon: "FilePen",
      keywords: ["drafts", "scheduled", "予約"],
    },
    { id: "activity", path: "/activity", label: "common:nav.activity", icon: "Activity" },
  ],
  watch: [
    { id: "video", path: "/watch", label: "common:nav.video", icon: "Clapperboard" },
    {
      id: "shorts",
      path: "/shorts",
      label: "common:nav.shorts",
      icon: "Zap",
      keywords: ["shorts", "short", "ショート", "縦動画", "reels"],
    },
    {
      id: "live",
      path: "/live",
      label: "common:nav.live",
      icon: "Radio",
      keywords: ["live", "stream", "ライブ", "配信", "生放送"],
    },
    { id: "news", path: "/news", label: "common:nav.news", icon: "Newspaper" },
  ],
  friends: [
    { id: "friends", path: "/friends", label: "common:nav.friends", icon: "Users" },
    {
      id: "circles",
      path: "/circles",
      label: "common:nav.circles",
      icon: "Star",
      keywords: ["circles", "close friends", "親しい友達", "サークル"],
    },
  ],
  plans: [
    { id: "plans", path: "/plans", label: "common:nav.plans", icon: "CalendarHeart" },
    {
      id: "moments",
      path: "/moments",
      label: "common:nav.moments",
      icon: "Zap",
      keywords: ["moments", "瞬間", "カメラ"],
    },
  ],
  quest: [
    { id: "quest", path: "/quest", label: "quest:nav.home", icon: "Trophy" },
    { id: "quest-badges", path: "/quest/badges", label: "quest:nav.badges", icon: "Medal" },
    { id: "quest-streaks", path: "/quest/streaks", label: "quest:nav.streaks", icon: "Flame" },
    {
      id: "quest-ranking",
      path: "/quest/ranking",
      label: "quest:nav.ranking",
      icon: "TrendingUp",
    },
  ],
  school: [
    { id: "school", path: "/school", label: "school:sections.today", icon: "GraduationCap" },
    {
      id: "school-timetable",
      path: "/school/timetable",
      label: "school:sections.timetable",
      icon: "CalendarDays",
    },
    { id: "school-study", path: "/school/study", label: "school:sections.study", icon: "BookOpen" },
    { id: "school-rooms", path: "/school/rooms", label: "school:sections.rooms", icon: "DoorOpen" },
    { id: "school-exams", path: "/school/exams", label: "school:sections.exams", icon: "Clock" },
  ],
  create: [
    { id: "studio", path: "/studio", label: "common:nav.studioOverview", icon: "LayoutGrid" },
    {
      id: "studio-videos",
      path: "/studio/videos",
      label: "common:nav.video",
      icon: "Clapperboard",
      keywords: ["upload", "アップロード"],
    },
    { id: "studio-shorts", path: "/shorts/studio", label: "common:nav.shorts", icon: "Zap" },
    {
      id: "studio-live",
      path: "/studio/live",
      label: "common:nav.live",
      icon: "Radio",
      keywords: ["go live", "obs", "overlay", "配信する", "ライブ配信"],
    },
    { id: "studio-stamps", path: "/stamps/studio", label: "common:nav.stamps", icon: "Smile" },
    {
      id: "studio-emoji",
      path: "/emoji/submissions",
      label: "common:nav.emoji",
      icon: "SmilePlus",
    },
  ],
  stamps: [
    { id: "stamps", path: "/stamps", label: "common:nav.stamps", icon: "Smile" },
    {
      id: "emoji",
      path: "/emoji",
      label: "common:nav.emoji",
      icon: "SmilePlus",
      keywords: ["emoji", "絵文字", "えもじ"],
    },
  ],
  notifications: [
    {
      id: "notifications",
      path: "/notifications",
      label: "common:nav.notifications",
      icon: "Bell",
    },
    {
      id: "announcements",
      path: "/announcements",
      label: "common:nav.announcements",
      icon: "Megaphone",
      keywords: ["announcements", "updates", "アップデート"],
    },
  ],
};

/**
 * Pages of a primary item reached from one labelled menu in its header rather than the switcher:
 * what the person keeps (subscriptions, playlists, what they watched).
 */
export const HEADER_MENUS: Readonly<Partial<Record<SectionParent, readonly SubPage[]>>> = {
  watch: [
    {
      id: "watch-channels",
      path: "/watch/channels",
      label: "common:nav.subscriptions",
      icon: "Tv",
    },
    {
      id: "watch-playlists",
      path: "/watch/playlists",
      label: "common:nav.playlists",
      icon: "ListVideo",
    },
    {
      id: "watch-history",
      path: "/watch/history",
      label: "common:nav.watchHistory",
      icon: "History",
    },
  ],
};

/** Whether `pathname` is `path` or below it. */
export function isAtOrBelow(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

/**
 * The sub-page of `parent` that `pathname` shows: the one whose path is the longest prefix of
 * it. `undefined` when the page is none of them.
 */
export function currentSubPage(parent: SectionParent, pathname: string): SubPage | undefined {
  let best: SubPage | undefined;
  for (const page of SUB_PAGES[parent] ?? []) {
    if (isAtOrBelow(pathname, page.path) && page.path.length > (best?.path.length ?? -1))
      best = page;
  }
  return best;
}

/** The i18next key of the name of a primary item, a hub entry or the notifications. */
export function parentLabel(parent: SectionParent): string {
  return (
    PRIMARY_ITEMS.find((item) => item.id === parent)?.label ??
    HUB_ENTRIES.find((entry) => entry.id === parent)?.label ??
    NOTIFICATIONS.label
  );
}

/** The sub-pages of `parent` a viewer sees. */
export function subPagesOf(parent: SectionParent, { staff = false } = {}): SubPage[] {
  return (SUB_PAGES[parent] ?? []).filter((page) => staff || !page.staffOnly);
}

/** A place in the app the quick search offers, with the tint of the hub entry it belongs to. */
export interface PlaceInApp extends Destination {
  tint: Tint;
}

/**
 * Every place the navigation leads to, once each: the hub's entries, every sub-page, the pages of
 * the header menus and the notifications. The quick search offers them by name and keyword.
 */
export function placesInApp(): PlaceInApp[] {
  const tintOf = (parent: string): Tint =>
    HUB_ENTRIES.find((entry) => entry.id === parent)?.tint ?? "sky";
  const all: PlaceInApp[] = [
    ...HUB_ENTRIES,
    { ...NOTIFICATIONS, tint: "pink" },
    ...Object.entries(SUB_PAGES).flatMap(([parent, pages]) =>
      (pages ?? []).map((page) => ({ ...page, tint: tintOf(parent) })),
    ),
    ...Object.entries(HEADER_MENUS).flatMap(([parent, pages]) =>
      (pages ?? []).map((page) => ({ ...page, tint: tintOf(parent) })),
    ),
  ];
  const primaryPaths = new Set(PRIMARY_ITEMS.map((item) => item.path));
  const seen = new Set<string>();
  return all.filter((place) => {
    // The primary items are always on screen; a parent's own page is listed once.
    if (primaryPaths.has(place.path) || seen.has(place.path)) return false;
    seen.add(place.path);
    return true;
  });
}

// ── Settings ─────────────────────────────────────────────────────────────────────────────────

export type SettingsGroupId =
  | "account"
  | "privacy"
  | "notifications"
  | "appearance"
  | "features"
  | "connections"
  | "data"
  | "about";

export interface SettingsGroup {
  id: SettingsGroupId;
  /** i18next keys of the title and of the line under it. */
  label: string;
  hint: string;
  icon: IconName;
  tint: Tint;
}

/** The most groups the first screen of the settings may hold. */
export const MAX_SETTINGS_GROUPS = 8;

/**
 * The groups of the settings, in order: the first screen. Each is a page of rows, which the
 * features declare with the group they belong to; a group of one row opens that row's page.
 */
export const SETTINGS_GROUPS: readonly SettingsGroup[] = (
  [
    ["account", "UserRound", "sky"],
    ["privacy", "ShieldHalf", "mint"],
    ["notifications", "Bell", "pink"],
    ["appearance", "Paintbrush", "sun"],
    ["features", "Sparkles", "lime"],
    ["connections", "Link2", "sky"],
    ["data", "Database", "coral"],
    ["about", "Info", "mint"],
  ] as const
).map(([id, icon, tint]) => ({
  id,
  label: `common:settingsGroups.${id}.title`,
  hint: `common:settingsGroups.${id}.hint`,
  icon,
  tint,
}));

export function settingsGroup(id: string): SettingsGroup | undefined {
  return SETTINGS_GROUPS.find((group) => group.id === id);
}
