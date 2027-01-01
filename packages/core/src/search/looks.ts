import Clapperboard from "lucide/dist/esm/icons/clapperboard.mjs";
import EyeOff from "lucide/dist/esm/icons/eye-off.mjs";
import Smile from "lucide/dist/esm/icons/face-slightly-smiling.mjs";
import SmilePlus from "lucide/dist/esm/icons/face-slightly-smiling-plus.mjs";
import Hash from "lucide/dist/esm/icons/hash.mjs";
import ListVideo from "lucide/dist/esm/icons/list-video.mjs";
import MapPin from "lucide/dist/esm/icons/map-pin.mjs";
import MessageCircle from "lucide/dist/esm/icons/message-circle.mjs";
import MessageCircleQuestion from "lucide/dist/esm/icons/message-circle-question-mark.mjs";
import MessagesSquare from "lucide/dist/esm/icons/messages-square.mjs";
import Mic from "lucide/dist/esm/icons/mic.mjs";
import Newspaper from "lucide/dist/esm/icons/newspaper.mjs";
import Radio from "lucide/dist/esm/icons/radio.mjs";
import Reply from "lucide/dist/esm/icons/reply.mjs";
import Scissors from "lucide/dist/esm/icons/scissors.mjs";
import Smartphone from "lucide/dist/esm/icons/smartphone.mjs";
import StickyNote from "lucide/dist/esm/icons/sticky-note.mjs";
import Tv from "lucide/dist/esm/icons/tv.mjs";
import UserRound from "lucide/dist/esm/icons/user-round.mjs";
import UsersRound from "lucide/dist/esm/icons/users-round.mjs";
import type { IconShape } from "../icons";
import type { Fill } from "../tokens/tints";
import type { HitFactId } from "./facts";
import type { KindSlug } from "./params";

/** The icon of a kind of result, wherever one has no picture of its own. */
export const KIND_ICON_SHAPES = {
  people: UserRound,
  channels: Tv,
  notes: StickyNote,
  videos: Clapperboard,
  shorts: Smartphone,
  live: Radio,
  rooms: Mic,
  clips: Scissors,
  playlists: ListVideo,
  communities: UsersRound,
  threads: MessagesSquare,
  answers: MessageCircleQuestion,
  stamps: Smile,
  emoji: SmilePlus,
  places: MapPin,
  tags: Hash,
  news: Newspaper,
} satisfies Record<KindSlug, IconShape>;

/** What each icon stands on. */
export const KIND_FILLS: Record<KindSlug, Fill> = {
  people: "sky",
  channels: "coral",
  notes: "sun",
  videos: "pink",
  shorts: "pink",
  live: "live",
  rooms: "live",
  clips: "mint",
  playlists: "brand",
  communities: "brand",
  threads: "lime",
  answers: "coral",
  stamps: "sun",
  emoji: "sun",
  places: "mint",
  tags: "lime",
  news: "sky",
};

/** The icon before a fact of a result; the others are words alone. */
export const FACT_ICON_SHAPES = {
  reply: Reply,
  audience: UsersRound,
  comments: MessageCircle,
  sensitive: EyeOff,
} satisfies Partial<Record<HitFactId, IconShape>>;

export const hasFactIcon = (id: HitFactId): id is keyof typeof FACT_ICON_SHAPES =>
  id in FACT_ICON_SHAPES;
