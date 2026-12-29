import AtSign from "lucide/dist/esm/icons/at-sign.mjs";
import CircleDot from "lucide/dist/esm/icons/circle-dot.mjs";
import EyeOff from "lucide/dist/esm/icons/eye-off.mjs";
import Globe from "lucide/dist/esm/icons/globe.mjs";
import Heart from "lucide/dist/esm/icons/heart.mjs";
import Link from "lucide/dist/esm/icons/link.mjs";
import Lock from "lucide/dist/esm/icons/lock.mjs";
import MailOpen from "lucide/dist/esm/icons/mail-open.mjs";
import MessageCircleQuestion from "lucide/dist/esm/icons/message-circle-question-mark.mjs";
import MessagesSquare from "lucide/dist/esm/icons/messages-square.mjs";
import Network from "lucide/dist/esm/icons/network.mjs";
import Star from "lucide/dist/esm/icons/star.mjs";
import UserRoundCheck from "lucide/dist/esm/icons/user-round-check.mjs";
import UsersRound from "lucide/dist/esm/icons/users-round.mjs";
import type { IconShape } from "../icons";
import type { AudienceKey } from "./index";

/** The icon of each choice of who may see a thing, in the field and wherever a thing says who it is for. */
export const AUDIENCE_ICON_SHAPES: Record<AudienceKey, IconShape> = {
  public: Globe,
  noFeed: EyeOff,
  unlisted: Link,
  followers: UserRoundCheck,
  friendsOfFriends: Network,
  friends: UsersRound,
  bestFriends: Heart,
  closeFriends: Star,
  circle: CircleDot,
  group: MessagesSquare,
  invited: MailOpen,
  chosen: AtSign,
  asker: MessageCircleQuestion,
  private: Lock,
};
