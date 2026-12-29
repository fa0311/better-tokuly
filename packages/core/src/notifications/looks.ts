import Bell from "lucide/dist/esm/icons/bell.mjs";
import CalendarDays from "lucide/dist/esm/icons/calendar-days.mjs";
import Clapperboard from "lucide/dist/esm/icons/clapperboard.mjs";
import Coins from "lucide/dist/esm/icons/coins.mjs";
import DoorOpen from "lucide/dist/esm/icons/door-open.mjs";
import Smile from "lucide/dist/esm/icons/face-slightly-smiling.mjs";
import GraduationCap from "lucide/dist/esm/icons/graduation-cap.mjs";
import Heart from "lucide/dist/esm/icons/heart.mjs";
import MailQuestionMark from "lucide/dist/esm/icons/mail-question-mark.mjs";
import MapPin from "lucide/dist/esm/icons/map-pin.mjs";
import MessageCircle from "lucide/dist/esm/icons/message-circle.mjs";
import Newspaper from "lucide/dist/esm/icons/newspaper.mjs";
import Radio from "lucide/dist/esm/icons/radio.mjs";
import ShieldCheck from "lucide/dist/esm/icons/shield-check.mjs";
import Sparkles from "lucide/dist/esm/icons/sparkles.mjs";
import StickyNote from "lucide/dist/esm/icons/sticky-note.mjs";
import Trophy from "lucide/dist/esm/icons/trophy.mjs";
import UserPlus from "lucide/dist/esm/icons/user-plus.mjs";
import UsersRound from "lucide/dist/esm/icons/users-round.mjs";
import Zap from "lucide/dist/esm/icons/zap.mjs";
import type { IconShape } from "../icons";
import type { Fill } from "../tokens/tints";
import type { NotifyCategory } from "./categories";

/** The icon of each category; `other` for one this version does not know. */
export const CATEGORY_ICON_SHAPES = {
  social: UserPlus,
  chat: MessageCircle,
  geo: MapPin,
  notes: StickyNote,
  video: Clapperboard,
  live: Radio,
  spaces: DoorOpen,
  moments: Sparkles,
  shorts: Zap,
  engagement: Heart,
  stamp: Smile,
  wallet: Coins,
  ask: MailQuestionMark,
  plans: CalendarDays,
  school: GraduationCap,
  community: UsersRound,
  quest: Trophy,
  feed: Newspaper,
  system: ShieldCheck,
  other: Bell,
} satisfies Record<NotifyCategory | "other", IconShape>;

/** What each icon stands on. */
export const CATEGORY_FILLS: Record<NotifyCategory | "other", Fill> = {
  social: "sky",
  chat: "brand",
  geo: "lime",
  notes: "sun",
  video: "coral",
  live: "live",
  spaces: "mint",
  moments: "sun",
  shorts: "pink",
  engagement: "pink",
  stamp: "sun",
  wallet: "lime",
  ask: "sky",
  plans: "coral",
  school: "sky",
  community: "mint",
  quest: "sun",
  feed: "mint",
  system: "quiet",
  other: "quiet",
};

/** The entry of the tables above for a category as the server names it. */
export const categoryLook = (category: string): NotifyCategory | "other" =>
  Object.hasOwn(CATEGORY_FILLS, category) ? (category as NotifyCategory) : "other";
