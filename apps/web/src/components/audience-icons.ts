import type { AudienceKey } from "@tokuly/core/audience";
import {
  AtSign,
  CircleDot,
  EyeOff,
  Globe,
  Heart,
  Link,
  Lock,
  MailOpen,
  MessageCircleQuestion,
  MessagesSquare,
  Network,
  Star,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import type { ComponentType } from "react";

/** The icon of each choice, also where a thing says who it is for: apart from the field, which a card does not load. */
export const AUDIENCE_ICONS: Record<AudienceKey, ComponentType<{ className?: string }>> = {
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
