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
  | "AtSign"
  | "Bot"
  | "Columns3"
  | "ExternalLink"
  | "FileText"
  | "FileUp"
  | "Flame"
  | "Ghost"
  | "Globe"
  | "Lock"
  | "LockKeyhole"
  | "MessageSquareText"
  | "MonitorSmartphone"
  | "Scale"
  | "ScrollText"
  | "Server"
  | "Smartphone"
  | "UserX"
  | "VolumeX"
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
  | "Vibrate"
  | "pink"
  | "sky"
  | "sun"
  | "coral"
  | "mint";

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
  /** Other words people look for it by (`./find`). */
  keywords: Words;
  /** Who it is there for; everyone when it says nothing. */
  needs?: Need;
}

/**
 * The words a person would type for a place or a setting besides its name, by language: what else it
 * is called, how its name is read, what it is for. Every language the apps offer has its list, and
 * all of them are looked in, whichever one the app is in.
 */
export type Words = Readonly<Record<"ja" | "en", readonly string[]>>;

/** What has to be true of a viewer for a place or a setting to be there: a staff role, a wide window. */
export type Need = "staff" | "wide";

/** What of the needs a viewer meets, as the app knows it. */
export type Viewer = Readonly<Partial<Record<Need, boolean>>>;

/** Whether `viewer` has a place or a setting: the one rule of the navigation, the settings and the search. */
export function isShownTo(viewer: Viewer, { needs }: { needs?: Need }): boolean {
  return needs === undefined || viewer[needs] === true;
}
