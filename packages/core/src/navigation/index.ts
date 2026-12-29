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

import { footprintsPath } from "../map/address";
import type { MePart } from "../map/me";
import { type Destination, isShownTo, type Tint, type Viewer } from "./types";

// ── Primary items ────────────────────────────────────────────────────────────────────────────

export type PrimaryId = "map" | "chat" | "notes" | "watch" | "me";

export interface PrimaryItem extends Destination {
  id: PrimaryId;
  /** The badge counted on the item (a key of the apps' badge stores). */
  badge?: string;
}

/**
 * The primary items, one tap away on every screen, in the order both apps show them. じぶん counts
 * the notifications, which have no item of their own on a phone, and not what the hub's entries
 * count: a friend request is a notification too, and would be in it twice.
 */
export const PRIMARY_ITEMS: readonly PrimaryItem[] = [
  {
    id: "map",
    path: "/map",
    label: "common:nav.map",
    icon: "MapPinned",
    keywords: {
      ja: ["ちず", "地図", "ともだちの場所", "どこにいる"],
      en: ["map", "where are my friends", "live map", "location"],
    },
  },
  {
    id: "chat",
    path: "/chat",
    label: "common:nav.chat",
    icon: "MessageCircle",
    badge: "chat",
    keywords: {
      ja: ["トーク", "メッセージ", "DM", "ダイレクトメッセージ", "グループ", "通話"],
      en: ["chat", "messages", "dm", "talk", "group", "inbox"],
    },
  },
  {
    id: "notes",
    path: "/notes",
    label: "common:nav.notes",
    icon: "StickyNote",
    keywords: {
      ja: ["タイムライン", "投稿", "つぶやき", "ポスト", "フィード", "ストーリー", "記憶"],
      en: ["notes", "posts", "timeline", "feed", "tweets", "stories"],
    },
  },
  {
    id: "watch",
    path: "/watch",
    label: "common:nav.watch",
    icon: "Clapperboard",
    keywords: { ja: ["動画", "ビデオ", "見る", "どうが"], en: ["watch", "videos", "video"] },
  },
  // The person's own picture stands for it where there is one.
  {
    id: "me",
    path: "/me",
    label: "common:nav.me",
    icon: "UserRound",
    badge: "notifications",
    keywords: {
      ja: ["自分", "マイページ", "プロフィール", "メニュー"],
      en: ["me", "my page", "profile", "menu", "hub"],
    },
  },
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
  keywords: {
    ja: ["通知", "つうち", "おしらせ", "ベル"],
    en: ["notifications", "alerts", "bell", "inbox"],
  },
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

const LOOKBACK_WORDS = {
  ja: [
    "ふりかえり",
    "思い出",
    "日記",
    "にっき",
    "カレンダー",
    "アーカイブ",
    "記憶のアーカイブ",
    "瞬間カレンダー",
    "過去",
    "きろく",
  ],
  en: ["look back", "memories", "diary", "archive", "past", "calendar", "on this day"],
};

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
    keywords: {
      ja: ["ともだち", "友達", "友だち", "フレンド", "申請", "追加"],
      en: ["friends", "friend requests", "add friend", "contacts"],
    },
  },
  {
    id: "plans",
    section: "connect",
    path: "/plans",
    label: "common:nav.plans",
    icon: "CalendarHeart",
    tint: "lime",
    badge: "plans",
    keywords: {
      ja: ["予定", "よてい", "ひま", "遊ぶ", "カレンダー", "約束"],
      en: ["plans", "hang out", "calendar", "free now", "meet up"],
    },
  },
  {
    id: "community",
    section: "connect",
    path: "/communities",
    label: "common:nav.community",
    icon: "UsersRound",
    tint: "mint",
    badge: "community",
    keywords: {
      ja: ["サークル", "掲示板", "けいじばん", "グループ", "コミュ"],
      en: ["community", "communities", "forum", "board", "groups", "server"],
    },
  },
  {
    id: "spaces",
    section: "connect",
    path: "/spaces",
    label: "common:nav.spaces",
    icon: "Mic",
    tint: "sky",
    badge: "spaces",
    keywords: {
      ja: ["たまり場", "たまりば", "音声", "スペース", "ラジオ", "作業通話"],
      en: ["rooms", "spaces", "hangout", "voice", "audio room"],
    },
  },
  {
    id: "quest",
    section: "fun",
    path: "/quest",
    label: "common:nav.quest",
    icon: "Trophy",
    tint: "sun",
    badge: "quest",
    keywords: {
      ja: ["レベル", "経験値", "けいけんち", "ミッション", "ゲーム"],
      en: ["quests", "level", "xp", "missions"],
    },
  },
  {
    id: "ask",
    section: "fun",
    path: "/ask",
    label: "common:nav.ask",
    icon: "MailQuestionMark",
    tint: "sun",
    badge: "ask",
    keywords: {
      ja: ["質問", "しつもん", "しつもんばこ", "ほめ", "投票", "匿名"],
      en: ["questions", "question box", "ask me", "anonymous", "polls", "compliments"],
    },
  },
  {
    id: "lookback",
    section: "fun",
    path: "/lookback",
    label: "common:nav.lookback",
    icon: "BookHeart",
    tint: "pink",
    keywords: LOOKBACK_WORDS,
  },
  {
    id: "school",
    section: "fun",
    path: "/school",
    label: "common:nav.school",
    icon: "GraduationCap",
    tint: "lime",
    keywords: {
      ja: ["学校", "がっこう", "授業", "勉強", "べんきょう"],
      en: ["school", "class", "study"],
    },
  },
  {
    id: "create",
    section: "create",
    path: "/studio",
    label: "common:nav.create",
    icon: "Wand",
    tint: "pink",
    keywords: {
      ja: ["スタジオ", "投稿する", "作る", "クリエイター"],
      en: ["studio", "upload", "creator", "create"],
    },
  },
  {
    id: "stamps",
    section: "create",
    path: "/stamps",
    label: "common:nav.stampsAndEmoji",
    icon: "Smile",
    tint: "sun",
    keywords: {
      ja: ["ステッカー", "スタンプショップ", "えもじ"],
      en: ["stamps", "stickers", "sticker shop"],
    },
  },
  {
    id: "wallet",
    section: "account",
    path: "/wallet",
    label: "common:nav.wallet",
    icon: "Wallet",
    tint: "lime",
    keywords: {
      ja: ["コイン", "お金", "おかね", "残高", "課金", "チャージ", "財布", "さいふ"],
      en: ["wallet", "coins", "money", "balance", "top up", "buy coins"],
    },
  },
  {
    id: "settings",
    section: "account",
    path: "/settings",
    label: "common:nav.settings",
    icon: "Settings",
    tint: "mint",
    keywords: {
      ja: ["せってい", "環境設定", "オプション"],
      en: ["settings", "preferences", "options"],
    },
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

export type SubPage = Destination;

/**
 * The sub-pages each primary item or hub entry switches between, in order; the first is the
 * parent's own page. One switcher draws them at the top of each (`SectionSwitcher` in both
 * apps).
 */
export const SUB_PAGES: Readonly<Partial<Record<SectionParent, readonly SubPage[]>>> = {
  map: [
    {
      id: "map",
      path: "/map",
      label: "common:nav.map",
      icon: "Map",
      keywords: {
        ja: ["ちず", "地図", "ともだちの場所", "どこにいる"],
        en: ["map", "where are my friends", "live map", "location"],
      },
    },
    {
      id: "footprints",
      path: "/footprints",
      label: "common:nav.footprints",
      icon: "Footprints",
      keywords: {
        ja: ["足跡", "足あと", "行った場所", "制覇", "都道府県"],
        en: ["footprints", "where i have been", "explored"],
      },
    },
    {
      id: "history",
      path: "/history",
      label: "common:nav.history",
      icon: "CalendarDays",
      keywords: {
        ja: ["履歴", "日記", "にっき", "行動履歴", "移動"],
        en: ["history", "diary", "timeline", "location history"],
      },
    },
    {
      id: "places",
      path: "/places",
      label: "common:nav.places",
      icon: "MapPin",
      keywords: {
        ja: ["場所", "ばしょ", "スポット", "チェックイン", "お店"],
        en: ["places", "check in", "checkin", "spots"],
      },
    },
  ],
  notes: [
    {
      id: "timeline",
      path: "/notes",
      label: "common:nav.timeline",
      icon: "StickyNote",
      keywords: { ja: ["ホーム", "投稿"], en: ["timeline", "home"] },
    },
    {
      id: "moments",
      path: "/moments",
      label: "common:nav.moments",
      icon: "Zap",
      keywords: {
        ja: ["瞬間", "しゅんかん", "カメラ", "BeReal", "写真"],
        en: ["moments", "camera", "daily photo"],
      },
    },
    {
      id: "vlog",
      path: "/vlog",
      label: "common:nav.vlog",
      icon: "Film",
      keywords: {
        ja: ["Vlog", "ブイログ", "2秒", "Setlog", "動画", "1日のログ"],
        en: ["vlog", "2 seconds", "setlog", "clips", "day log"],
      },
    },
    {
      id: "lists",
      path: "/notes/lists",
      label: "common:nav.noteLists",
      icon: "ListChecks",
      keywords: { ja: ["ノートリスト", "リストタイムライン"], en: ["lists", "note lists"] },
    },
    {
      id: "antennas",
      path: "/notes/antennas",
      label: "common:nav.antennas",
      icon: "Radio",
      keywords: { ja: ["キーワード", "見張り"], en: ["antennas", "keywords", "saved search"] },
    },
    {
      id: "channels",
      path: "/notes/channels",
      label: "common:nav.channels",
      icon: "Hash",
      keywords: { ja: ["ノートチャンネル", "チャンネル", "話題"], en: ["channels", "topics"] },
    },
    {
      id: "bookmarks",
      path: "/bookmarks",
      label: "common:nav.bookmarks",
      icon: "Bookmark",
      keywords: {
        ja: [
          "保存",
          "ほぞん",
          "ブックマーク",
          "コレクション",
          "クリップ",
          "お気に入り",
          "しおり",
          "まとめ",
        ],
        en: ["bookmarks", "saved", "collections", "clips", "favourites", "favorites"],
      },
    },
    {
      id: "drafts",
      path: "/notes/drafts",
      label: "common:nav.drafts",
      icon: "FilePen",
      keywords: {
        ja: ["したがき", "予約", "予約投稿", "書きかけ"],
        en: ["drafts", "scheduled", "unsent"],
      },
    },
    {
      id: "activity",
      path: "/activity",
      label: "common:nav.activity",
      icon: "Activity",
      keywords: {
        ja: ["きろく", "記録", "ふりかえり", "アーカイブ", "思い出", "いいねした"],
        en: ["activity", "log", "recap", "archive", "liked"],
      },
    },
  ],
  watch: [
    {
      id: "video",
      path: "/watch",
      label: "common:nav.video",
      icon: "Clapperboard",
      keywords: { ja: ["ビデオ", "長い動画"], en: ["videos", "watch"] },
    },
    {
      id: "shorts",
      path: "/shorts",
      label: "common:nav.shorts",
      icon: "Zap",
      keywords: {
        ja: ["縦動画", "たてどうが", "リール", "TikTok"],
        en: ["shorts", "short", "reels", "vertical videos"],
      },
    },
    {
      id: "live",
      path: "/live",
      label: "common:nav.live",
      icon: "Radio",
      keywords: {
        ja: ["配信", "はいしん", "生放送", "なまほうそう", "ライブ配信"],
        en: ["live", "stream", "streaming", "broadcast"],
      },
    },
    {
      id: "news",
      path: "/news",
      label: "common:nav.news",
      icon: "Newspaper",
      keywords: { ja: ["新聞", "記事", "最新情報"], en: ["news", "articles", "headlines"] },
    },
  ],
  friends: [
    {
      id: "friends",
      path: "/friends",
      label: "common:nav.friends",
      icon: "Users",
      keywords: {
        ja: ["ともだち", "友達", "友だち", "フレンド", "申請", "追加"],
        en: ["friends", "friend requests", "add friend", "contacts"],
      },
    },
    {
      id: "circles",
      path: "/circles",
      label: "common:nav.circles",
      icon: "Star",
      keywords: {
        ja: ["親しい友達", "親しいともだち", "リスト", "サークル", "公開範囲"],
        en: ["circles", "lists", "close friends", "audience"],
      },
    },
  ],
  plans: [
    {
      id: "plans",
      path: "/plans",
      label: "common:nav.plans",
      icon: "CalendarHeart",
      keywords: {
        ja: ["予定", "よてい", "ひま", "遊ぶ", "カレンダー", "約束"],
        en: ["plans", "hang out", "calendar", "free now", "meet up"],
      },
    },
  ],
  lookback: [
    {
      id: "lookback",
      path: "/lookback",
      label: "common:nav.lookback",
      icon: "BookHeart",
      keywords: LOOKBACK_WORDS,
    },
    {
      id: "recap",
      path: "/recap",
      label: "common:nav.recap",
      icon: "Sparkles",
      keywords: {
        ja: ["まとめ", "月のまとめ", "年まとめ", "1年", "ランキング"],
        en: ["recap", "month in review", "year in review", "wrapped"],
      },
    },
  ],
  quest: [
    {
      id: "quest",
      path: "/quest",
      label: "quest:nav.home",
      icon: "Trophy",
      keywords: {
        ja: ["レベル", "経験値", "けいけんち", "ミッション", "ゲーム"],
        en: ["quests", "level", "xp", "missions"],
      },
    },
    {
      id: "quest-badges",
      path: "/quest/badges",
      label: "quest:nav.badges",
      icon: "Medal",
      keywords: { ja: ["バッジ", "実績", "称号"], en: ["badges", "achievements"] },
    },
    {
      id: "quest-streaks",
      path: "/quest/streaks",
      label: "quest:nav.streaks",
      icon: "Flame",
      keywords: { ja: ["ストリーク", "連続", "継続"], en: ["streaks", "daily"] },
    },
    {
      id: "quest-ranking",
      path: "/quest/ranking",
      label: "quest:nav.ranking",
      icon: "TrendingUp",
      keywords: { ja: ["ランキング", "順位"], en: ["ranking", "leaderboard"] },
    },
  ],
  school: [
    {
      id: "school",
      path: "/school",
      label: "school:sections.today",
      icon: "GraduationCap",
      keywords: {
        ja: ["学校", "がっこう", "授業", "勉強", "べんきょう"],
        en: ["school", "class", "study"],
      },
    },
    {
      id: "school-timetable",
      path: "/school/timetable",
      label: "school:sections.timetable",
      icon: "CalendarDays",
      keywords: {
        ja: ["時間割", "じかんわり", "時間わり", "授業"],
        en: ["timetable", "class schedule"],
      },
    },
    {
      id: "school-study",
      path: "/school/study",
      label: "school:sections.study",
      icon: "BookOpen",
      keywords: {
        ja: ["勉強", "べんきょう", "タイマー", "自習"],
        en: ["study", "study timer", "focus"],
      },
    },
    {
      id: "school-rooms",
      path: "/school/rooms",
      label: "school:sections.rooms",
      icon: "DoorOpen",
      keywords: {
        ja: ["自習室", "じしゅうしつ", "勉強部屋"],
        en: ["study rooms", "study together"],
      },
    },
    {
      id: "school-exams",
      path: "/school/exams",
      label: "school:sections.exams",
      icon: "Clock",
      keywords: { ja: ["テスト", "試験", "しけん", "受験"], en: ["exams", "tests"] },
    },
  ],
  create: [
    {
      id: "studio",
      path: "/studio",
      label: "common:nav.studioOverview",
      icon: "LayoutGrid",
      keywords: { ja: ["スタジオ", "再生数", "分析"], en: ["studio", "overview", "analytics"] },
    },
    {
      id: "studio-videos",
      path: "/studio/videos",
      label: "common:nav.video",
      icon: "Clapperboard",
      keywords: {
        ja: ["動画をアップロード", "アップロード", "動画の管理"],
        en: ["upload", "my videos", "manage videos"],
      },
    },
    {
      id: "studio-shorts",
      path: "/shorts/studio",
      label: "common:nav.shorts",
      icon: "Zap",
      keywords: { ja: ["ショートの管理", "ショートをつくる"], en: ["my shorts", "shorts studio"] },
    },
    {
      id: "studio-live",
      path: "/studio/live",
      label: "common:nav.live",
      icon: "Radio",
      keywords: {
        ja: ["配信する", "ライブ配信", "OBS", "配信設定"],
        en: ["go live", "obs", "overlay", "stream key"],
      },
    },
    {
      id: "studio-stamps",
      path: "/stamps/studio",
      label: "common:nav.stamps",
      icon: "Smile",
      keywords: {
        ja: ["スタンプをつくる", "スタンプ制作", "スタンプ販売"],
        en: ["make stamps", "sell stamps", "stamp maker"],
      },
    },
    {
      id: "studio-emoji",
      path: "/emoji/submissions",
      label: "common:nav.emoji",
      icon: "SmilePlus",
      keywords: { ja: ["絵文字をつくる", "絵文字の申請"], en: ["make emoji", "emoji submissions"] },
    },
  ],
  stamps: [
    {
      id: "stamps",
      path: "/stamps",
      label: "common:nav.stamps",
      icon: "Smile",
      keywords: {
        ja: ["ステッカー", "スタンプショップ", "えもじ"],
        en: ["stamps", "stickers", "sticker shop"],
      },
    },
    {
      id: "emoji",
      path: "/emoji",
      label: "common:nav.emoji",
      icon: "SmilePlus",
      keywords: { ja: ["えもじ", "カスタム絵文字"], en: ["emoji", "custom emoji"] },
    },
  ],
  notifications: [
    {
      id: "notifications",
      path: "/notifications",
      label: "common:nav.notifications",
      icon: "Bell",
      keywords: {
        ja: ["通知", "つうち", "おしらせ", "ベル"],
        en: ["notifications", "alerts", "bell", "inbox"],
      },
    },
    {
      id: "announcements",
      path: "/announcements",
      label: "common:nav.announcements",
      icon: "Megaphone",
      keywords: {
        ja: ["アップデート", "新機能", "更新", "運営"],
        en: ["announcements", "updates", "changelog", "new features"],
      },
    },
  ],
};

/**
 * Pages of a primary item reached from one labelled menu in its header rather than the switcher:
 * what the person keeps (subscriptions, playlists, what they watched).
 */
export const HEADER_MENUS: Readonly<Partial<Record<SectionParent, readonly SubPage[]>>> = {
  chat: [
    {
      id: "mini-apps",
      path: "/miniapps",
      label: "common:nav.miniApps",
      icon: "Sparkles",
      keywords: {
        ja: ["ミニアプリ", "みにあぷり", "アプリ", "割り勘", "ストア"],
        en: ["mini apps", "miniapps", "apps", "store"],
      },
    },
  ],
  watch: [
    {
      id: "watch-channels",
      path: "/watch/channels",
      label: "common:nav.subscriptions",
      icon: "Tv",
      keywords: { ja: ["チャンネル登録", "登録中"], en: ["subscriptions", "subscribed channels"] },
    },
    {
      id: "watch-playlists",
      path: "/watch/playlists",
      label: "common:nav.playlists",
      icon: "ListVideo",
      keywords: {
        ja: ["プレイリスト", "再生リスト", "あとで見る"],
        en: ["playlists", "watch later"],
      },
    },
    {
      id: "watch-history",
      path: "/watch/history",
      label: "common:nav.watchHistory",
      icon: "History",
      keywords: {
        ja: ["見た動画", "視聴履歴", "しちょうりれき", "りれき"],
        en: ["watch history", "watched"],
      },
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
export function subPagesOf(parent: SectionParent, viewer: Viewer = {}): SubPage[] {
  return (SUB_PAGES[parent] ?? []).filter((page) => isShownTo(viewer, page));
}

// ── The map's panels ─────────────────────────────────────────────────────────────────────────

/**
 * What the map holds behind its buttons and a person looks for by name: the map opens with it
 * (`/map?panel=<id>`, in both apps; everyone's あしあと by the address of that layer).
 */
export const MAP_PANELS: readonly (Destination & { id: MapPanelId | "turf" })[] = [
  {
    id: "ghost",
    path: "/map?panel=ghost",
    label: "map:ghost.title",
    icon: "Ghost",
    keywords: {
      ja: [
        "ゴースト",
        "見えなくする",
        "位置を隠す",
        "いちをかくす",
        "位置情報をオフ",
        "居場所を隠す",
        "現在地",
        "共有を止める",
        "凍結",
      ],
      en: [
        "ghost",
        "hide my location",
        "invisible",
        "stop sharing location",
        "freeze location",
        "location off",
      ],
    },
  },
  {
    id: "replay",
    path: "/map?panel=replay",
    label: "map:replay.open",
    icon: "History",
    keywords: {
      ja: [
        "リプレイ",
        "再生",
        "ふりかえり",
        "振り返る",
        "きょうのできごと",
        "昨日",
        "きのう",
        "タイムラプス",
        "さかのぼる",
      ],
      en: ["replay", "play the day", "time lapse", "yesterday", "look back", "what happened"],
    },
  },
  {
    id: "meet",
    path: "/map?panel=meet",
    label: "map:meet.open",
    icon: "Target",
    keywords: {
      ja: [
        "まんなか",
        "真ん中",
        "中間地点",
        "集合場所",
        "待ち合わせ",
        "まちあわせ",
        "どこで会う",
        "あいだの場所",
      ],
      en: ["halfway", "middle", "meeting point", "where to meet", "in between", "midpoint"],
    },
  },
  {
    // Where the notice about a place alert leads: it is approved here.
    id: "safety",
    path: "/map?panel=safety",
    label: "map:safety.title",
    icon: "BellRing",
    keywords: {
      ja: ["見守り", "到着通知", "着いたら通知", "とうちゃく"],
      en: ["arrival alert", "place alert", "tell me when they arrive"],
    },
  },
  {
    id: "trips",
    path: "/map?panel=trips",
    label: "map:trips.title",
    icon: "Navigation",
    keywords: {
      ja: ["お出かけ", "向かう", "いま向かってる", "到着時間", "何時に着く"],
      en: ["trip", "on my way", "eta", "arrival time", "heading to"],
    },
  },
  {
    id: "shares",
    path: "/map?panel=shares",
    label: "map:shares.title",
    icon: "Link2",
    keywords: {
      ja: ["位置のリンク", "場所のリンク", "位置情報を送る", "むかえに来て", "ライブ共有"],
      en: ["location link", "live link", "share my location", "pick me up"],
    },
  },
  {
    id: "turf",
    path: footprintsPath("all"),
    label: "map:turf.title",
    icon: "Hexagon",
    keywords: {
      ja: ["縄張り", "陣地", "くわしい場所", "ともだちが行ったところ"],
      en: ["turf", "territory", "who knows this area"],
    },
  },
  {
    id: "calm",
    path: "/map?panel=calm",
    label: "map:happenings.calm",
    icon: "Sparkles",
    keywords: {
      ja: ["静かなマップ", "うごきを止める", "アニメーションを減らす", "できごとをかくす"],
      en: ["calm map", "quiet map", "fewer animations", "less on the map"],
    },
  },
  {
    id: "sos",
    path: "/map?panel=sos",
    label: "map:sos.title",
    icon: "Siren",
    keywords: {
      ja: ["緊急", "きんきゅう", "助けて", "たすけて", "エスオーエス"],
      en: ["emergency", "help me"],
    },
  },
];
export type MapPanelId = Exclude<MePart, "sharing"> | "replay" | "meet" | "calm" | "sos";

/** The panel an address of the map asks for, if it is one of them. */
export function mapPanel(value: unknown): MapPanelId | undefined {
  const id = MAP_PANELS.find((panel) => panel.id === value)?.id;
  return id === "turf" ? undefined : id;
}

export {
  everythingInApp,
  type Findable,
  findInApp,
  type InApp,
  type PlaceInApp,
  placesInApp,
} from "./find";
export {
  MAX_SETTINGS_GROUPS,
  rowsShownTo,
  SETTINGS_GROUPS,
  SETTINGS_PAGES,
  type SettingId,
  type SettingsGroup,
  type SettingsGroupId,
  type SettingsPage,
  settingsGroup,
  settingsOf,
  withSettings,
} from "./settings";
export {
  type Destination,
  type IconName,
  isShownTo,
  type Need,
  type Tint,
  type Viewer,
  type Words,
} from "./types";

// ── The lit item ─────────────────────────────────────────────────────────────────────────────

/**
 * What belongs to a primary item besides its sub-pages, with everything below each. The rest (a
 * profile, a community, the wallet) is the hub's.
 */
const PRIMARY_PATHS: Readonly<Record<PrimaryId, readonly string[]>> = {
  map: ["/map"],
  // Mini apps are opened from the chats: a card, the ＋, and the button of the list.
  chat: ["/chat", "/miniapps"],
  notes: ["/notes", "/tag", "/stories", "/collections"],
  watch: ["/watch", "/c", "/playlist", "/party", "/clip", "/sound"],
  // つくる is an entry of the hub for every kind of thing made, shorts too.
  me: ["/me", "/studio", "/shorts/studio"],
};

// The longest path wins: "/shorts/studio" is not where "/shorts" is.
const CLAIMS = PRIMARY_ITEMS.flatMap(({ id }) =>
  [...PRIMARY_PATHS[id], ...(SUB_PAGES[id] ?? []).map((page) => page.path)].map((path) => ({
    path,
    id,
  })),
).sort((a, b) => b.path.length - a.path.length);

/**
 * The primary item a page belongs to, which is lit while the page is on screen, however it was
 * opened: the same one in both apps.
 */
export const primaryOf = (path: string): PrimaryId =>
  CLAIMS.find((claim) => path === claim.path || path.startsWith(`${claim.path}/`))?.id ?? "me";
