import { type IconName, isShownTo, type Need, type Tint, type Viewer, type Words } from "./types";

/**
 * The settings: their groups, and what every page of them is called. Each app says which pages it
 * has and how it opens one (`settings-section.ts` on the web, `settings-rows.ts` in the app), by its
 * id here; the names, the order, the icons and the words the search finds it by are the same in both.
 */

/** The name of the settings themselves: what a page of them is found within. */
export const SETTINGS_LABEL = "common:nav.settings";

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
 * features declare; a group of one row opens that row's page.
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

type Client = "web" | "app";

interface PageData {
  group: SettingsGroupId;
  icon: IconName;
  tint: Tint;
  keywords: Words;
  needs?: Need;
  /** The one client whose nature it belongs to (installing the web, the app's server); both have the rest. */
  only?: Client;
  /** The page of its group it is opened from: found by the search, but no row. */
  inside?: string;
  /** The keys of its name and of the line under it, where they are not `settings:sections.<id>`. */
  label?: string;
  hint?: string;
}

/** Every page of the settings, by id, in the order its group lists them. */
const PAGES = {
  // account
  profile: {
    group: "account",
    icon: "UserRound",
    tint: "sky",
    keywords: {
      ja: [
        "アイコン",
        "名前を変える",
        "なまえ",
        "自己紹介",
        "プロフ帳",
        "ひとこと",
        "ステータス",
        "ヘッダー",
      ],
      en: [
        "profile",
        "avatar",
        "picture",
        "change name",
        "bio",
        "status",
        "banner",
        "profile book",
      ],
    },
  },
  account: {
    group: "account",
    icon: "AtSign",
    tint: "sun",
    keywords: {
      ja: [
        "メールアドレス",
        "パスワード",
        "パスワードを変える",
        "言語",
        "げんご",
        "ことば",
        "地域",
        "タイムゾーン",
        "ハンドル",
        "ID",
      ],
      en: [
        "account",
        "email",
        "password",
        "change password",
        "language",
        "region",
        "time zone",
        "handle",
        "username",
      ],
    },
  },
  accounts: {
    group: "account",
    icon: "Users",
    tint: "sky",
    keywords: {
      ja: ["切り替え", "きりかえ", "裏垢", "サブ垢", "複数アカウント", "アカウントを追加"],
      en: ["switch account", "alt account", "add account", "multiple accounts"],
    },
  },
  security: {
    group: "account",
    icon: "LockKeyhole",
    tint: "mint",
    keywords: {
      ja: [
        "パスキー",
        "2段階認証",
        "二段階認証",
        "認証アプリ",
        "ログイン中の端末",
        "デバイス",
        "乗っ取り",
        "ログアウト",
      ],
      en: [
        "security",
        "passkey",
        "two-factor",
        "2fa",
        "two-step",
        "authenticator",
        "devices",
        "sessions",
        "hacked",
      ],
    },
  },
  birthdate: {
    group: "account",
    icon: "UserRound",
    tint: "sky",
    inside: "profile",
    label: "settings:birthdate.change.title",
    hint: "settings:birthdate.change.linkHint",
    keywords: {
      ja: ["生年月日", "誕生日を変える", "生年月日を直す", "年齢"],
      en: ["date of birth", "birthdate", "change birthday", "age"],
    },
  },
  "security-log": {
    group: "account",
    icon: "ScrollText",
    tint: "mint",
    inside: "security",
    label: "settings:security.log.title",
    hint: "settings:security.log.lead",
    keywords: {
      ja: ["ログイン履歴", "ログインの記録", "不正ログイン"],
      en: ["security log", "login history", "sign-in history"],
    },
  },
  "device-login": {
    group: "account",
    icon: "MonitorSmartphone",
    tint: "mint",
    inside: "security",
    label: "settings:security.device.title",
    hint: "settings:sections.security.hint",
    keywords: {
      ja: ["コードでログイン", "ほかの端末でログイン", "テレビでログイン"],
      en: ["device code", "sign in on another device", "log in with a code"],
    },
  },
  // privacy
  privacy: {
    group: "privacy",
    icon: "ShieldHalf",
    tint: "pink",
    keywords: {
      ja: [
        "公開範囲",
        "こうかいはんい",
        "位置情報の共有",
        "オンライン表示",
        "既読",
        "誕生日",
        "さがせる",
        "検索されない",
        "非公開",
      ],
      en: [
        "privacy",
        "who can see",
        "location sharing",
        "online status",
        "read receipts",
        "birthday",
        "who can find me",
      ],
    },
  },
  blocked: {
    group: "privacy",
    icon: "UserX",
    tint: "coral",
    inside: "privacy",
    label: "settings:privacy.blocked.title",
    hint: "settings:privacy.blocked.linkHint",
    keywords: {
      ja: ["ブロック", "ブロックリスト", "ブロック解除", "ブロックを解除"],
      en: ["blocked", "block list", "blocked users", "unblock"],
    },
  },
  follows: {
    group: "privacy",
    icon: "Lock",
    tint: "mint",
    keywords: {
      ja: [
        "鍵アカ",
        "鍵垢",
        "かぎあか",
        "鍵アカウント",
        "フォロワー",
        "フォローリクエスト",
        "フォローできる人",
        "承認制",
        "非公開アカウント",
      ],
      en: [
        "follow",
        "private account",
        "locked account",
        "follow requests",
        "followers",
        "who can follow me",
      ],
    },
  },
  "notes-mutes": {
    group: "privacy",
    icon: "VolumeX",
    tint: "sun",
    keywords: {
      ja: ["ミュート", "ミュートワード", "リノートをかくす", "ことばをかくす", "見たくない"],
      en: ["mute", "muted words", "hide renotes", "hide words"],
    },
  },
  comments: {
    group: "privacy",
    icon: "MessageSquareText",
    tint: "sky",
    keywords: {
      ja: ["コメント", "コメント欄", "NGワード", "コメントをオフ", "確認待ち"],
      en: ["comments", "comment rules", "blocked words", "turn off comments", "review comments"],
    },
  },
  // notifications
  notifications: {
    group: "notifications",
    icon: "Bell",
    tint: "pink",
    keywords: {
      ja: [
        "通知",
        "つうち",
        "通知設定",
        "通知を止める",
        "通知オフ",
        "プッシュ通知",
        "おやすみ時間",
        "おやすみモード",
        "メール通知",
      ],
      en: [
        "notification settings",
        "push",
        "turn off notifications",
        "mute notifications",
        "quiet hours",
        "do not disturb",
      ],
    },
  },
  // appearance
  appearance: {
    group: "appearance",
    icon: "Paintbrush",
    tint: "lime",
    keywords: {
      ja: [
        "テーマ",
        "ダークモード",
        "ダーク",
        "ライトモード",
        "色",
        "いろ",
        "着せかえ",
        "きせかえ",
        "ドパガキ",
        "アニメーション",
        "動きを減らす",
        "みため",
      ],
      en: [
        "theme",
        "dark mode",
        "light mode",
        "colour",
        "color",
        "dopamine",
        "animations",
        "reduce motion",
        "look",
      ],
    },
  },
  reactions: {
    group: "appearance",
    icon: "SmilePlus",
    tint: "sun",
    keywords: {
      ja: ["絵文字", "いいね", "スタンプ", "センシティブな絵文字"],
      en: ["reactions", "emoji on my posts", "likes", "sensitive emoji"],
    },
  },
  deck: {
    group: "appearance",
    icon: "Columns3",
    tint: "sky",
    needs: "wide",
    only: "web",
    keywords: {
      ja: ["カラム", "列", "並べる", "横に並べる"],
      en: ["deck", "columns", "side by side"],
    },
  },
  // features
  "chat-ai": {
    group: "features",
    icon: "Bot",
    tint: "lime",
    keywords: {
      ja: ["AI", "人工知能", "APIキー", "返信の提案", "翻訳"],
      en: ["ai", "assistant", "api key", "smart reply", "translate"],
    },
  },
  quest: {
    group: "features",
    icon: "Trophy",
    tint: "sun",
    keywords: {
      ja: ["クエストの設定", "ランキングに出ない", "ストリークのお知らせ", "レベルを隠す"],
      en: ["quest settings", "hide from ranking", "streak reminders", "hide level"],
    },
  },
  ask: {
    group: "features",
    icon: "MailQuestionMark",
    tint: "sun",
    keywords: {
      ja: ["質問箱の設定", "しつもんばこ", "匿名の質問", "質問を受けつける"],
      en: ["question box settings", "anonymous questions", "who can ask"],
    },
  },
  school: {
    group: "features",
    icon: "GraduationCap",
    tint: "lime",
    keywords: {
      ja: ["学校の設定", "学校を変える", "学年", "クラス", "勉強の目標"],
      en: ["school settings", "change school", "grade", "class", "study goal"],
    },
  },
  // connections
  "dev-authorized": {
    group: "connections",
    icon: "ShieldCheck",
    tint: "mint",
    keywords: {
      ja: ["アプリ連携", "連携を解除", "許可したアプリ", "アクセス権"],
      en: ["connected apps", "authorized apps", "revoke access", "app permissions"],
    },
  },
  connections: {
    group: "connections",
    icon: "Link2",
    tint: "coral",
    keywords: {
      ja: ["Spotify", "スポティファイ", "音楽", "外部サービス"],
      en: ["spotify", "music", "linked services", "integrations"],
    },
  },
  federation: {
    group: "connections",
    icon: "Globe",
    tint: "sky",
    keywords: {
      ja: ["連合", "れんごう", "Misskey", "Mastodon", "ミスキー", "マストドン", "フェディバース"],
      en: ["federation", "fediverse", "misskey", "mastodon", "activitypub"],
    },
  },
  move: {
    group: "connections",
    icon: "Truck",
    tint: "sun",
    keywords: {
      ja: [
        "引っ越し",
        "ひっこし",
        "アカウントの移動",
        "サーバーを変える",
        "別のアカウント",
        "フォロワーを引き継ぐ",
      ],
      en: ["move account", "migrate", "change server", "transfer followers", "account alias"],
    },
  },
  import: {
    group: "connections",
    icon: "FileUp",
    tint: "lime",
    keywords: {
      ja: ["取り込み", "とりこみ", "Googleマップ", "タイムライン", "GPX", "移動の履歴", "引っ越し"],
      en: ["import", "google maps timeline", "gpx", "location history"],
    },
  },
  // data
  data: {
    group: "data",
    icon: "Database",
    tint: "sky",
    keywords: {
      ja: [
        "アカウント削除",
        "アカウントを消す",
        "退会",
        "たいかい",
        "やめる",
        "ダウンロード",
        "エクスポート",
        "バックアップ",
      ],
      en: ["delete account", "close account", "download my data", "export", "backup"],
    },
  },
  // about
  app: {
    group: "about",
    icon: "Smartphone",
    tint: "sky",
    only: "web",
    keywords: {
      ja: ["インストール", "ホーム画面に追加", "アプリ", "オフライン", "容量", "キャッシュ"],
      en: ["install", "add to home screen", "app", "offline", "storage", "cache"],
    },
  },
  server: {
    group: "about",
    icon: "Server",
    tint: "sky",
    only: "app",
    keywords: {
      ja: ["サーバーを変える", "接続先", "インスタンス"],
      en: ["server", "change server", "instance"],
    },
  },
  decisions: {
    group: "about",
    icon: "Gavel",
    tint: "mint",
    keywords: {
      ja: ["異議", "いぎ", "申し立て", "警告", "停止", "BAN", "削除された", "凍結"],
      en: ["appeal", "warning", "suspended", "ban", "removed", "moderation"],
    },
  },
  dev: {
    group: "about",
    icon: "Code",
    tint: "sky",
    keywords: {
      ja: ["開発者", "かいはつしゃ", "API", "トークン", "Bot", "ボット", "Webhook"],
      en: ["developers", "api", "token", "bot", "webhook"],
    },
  },
  terms: {
    group: "about",
    icon: "FileText",
    tint: "mint",
    keywords: { ja: ["規約", "りようきやく"], en: ["terms", "tos", "legal"] },
  },
  privacyPolicy: {
    group: "about",
    icon: "ShieldCheck",
    tint: "mint",
    keywords: {
      ja: ["個人情報", "こじんじょうほう"],
      en: ["privacy policy", "personal data", "legal"],
    },
  },
  rules: {
    group: "about",
    icon: "BookOpen",
    tint: "mint",
    keywords: {
      ja: ["ガイドライン", "きまり", "禁止"],
      en: ["rules", "guidelines", "community rules"],
    },
  },
  licenses: {
    group: "about",
    icon: "Scale",
    tint: "sun",
    keywords: {
      ja: ["ライセンス", "オープンソース", "クレジット", "著作権"],
      en: ["licences", "licenses", "open source", "credits"],
    },
  },
  admin: {
    group: "about",
    icon: "ShieldCheck",
    tint: "coral",
    needs: "staff",
    only: "web",
    keywords: {
      ja: ["管理", "かんり", "スタッフ", "モデレーション", "通報"],
      en: ["admin", "staff", "moderation", "reports"],
    },
  },
} as const satisfies Record<string, PageData>;

export type SettingId = keyof typeof PAGES;

/** A page of the settings, as its row, its title in the search and its place in the order. */
export interface SettingsPage {
  id: SettingId;
  /** The group the row is listed in. */
  group: SettingsGroupId;
  /** i18next keys of the title and of the line under it: what is inside. */
  label: string;
  hint: string;
  icon: IconName;
  tint: Tint;
  keywords: Words;
  needs?: Need;
  only?: Client;
  inside?: string;
}

/** Every page of the settings, whichever app has it, in display order. */
export const SETTINGS_PAGES: readonly SettingsPage[] = (
  Object.entries(PAGES) as [SettingId, PageData][]
).map(([id, page]) => ({
  id,
  ...page,
  label: page.label ?? `settings:sections.${id}.title`,
  hint: page.hint ?? `settings:sections.${id}.hint`,
}));

/** What the features of an app declare (`id`, how it opens), as whole rows in display order. */
export function withSettings<Row extends { id: SettingId }>(
  declared: readonly Row[],
): (SettingsPage & Row)[] {
  return SETTINGS_PAGES.flatMap((page) =>
    declared.filter((row) => row.id === page.id).map((row) => ({ ...page, ...row })),
  );
}

/** Every page of the settings `client` must have: a test in each holds it to them. */
export function settingsOf(client: Client): SettingId[] {
  return SETTINGS_PAGES.filter((page) => !page.only || page.only === client).map((page) => page.id);
}

/** The rows of one group that `viewer` has: its page lists them, and a group of one row opens that one. */
export function rowsShownTo<Row extends SettingsPage>(
  viewer: Viewer,
  group: SettingsGroupId,
  rows: readonly Row[],
): Row[] {
  return rows.filter((row) => row.group === group && !row.inside && isShownTo(viewer, row));
}
