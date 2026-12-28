import { identity } from "@tokuly/api";
import type { AudienceOffer } from "./index";

/** The birthday (settings). */
export const BIRTHDAY_FOR = {
  public: identity.Audience.EVERYONE,
  friends: identity.Audience.FRIENDS,
  private: identity.Audience.NOBODY,
} satisfies AudienceOffer<identity.Audience>;

/** The list of one's friends, and one's あしあと (settings). */
export const PROFILE_FOR = {
  ...BIRTHDAY_FOR,
  friendsOfFriends: identity.Audience.FRIENDS_OF_FRIENDS,
} satisfies AudienceOffer<identity.Audience>;
