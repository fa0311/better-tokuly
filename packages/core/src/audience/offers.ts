/**
 * What each place offers (`AudienceField`), the same on the web and in the app. A place whose API
 * has values of its own is in the file named after that API (`@tokuly/core/audience/plans`), so that
 * a page loads the API of its own place and not of all.
 */

import { common } from "@tokuly/api";
import type { AudienceKey, AudienceOffer } from "./index";

const { Visibility } = common;

/** A video, a short and a live stream. */
export const PUBLISHED_FOR = {
  public: Visibility.PUBLIC,
  noFeed: Visibility.NO_FEED,
  unlisted: Visibility.UNLISTED,
  followers: Visibility.FOLLOWERS,
  friends: Visibility.FRIENDS,
  closeFriends: Visibility.CLOSE_FRIENDS,
  circle: Visibility.CIRCLE,
  private: Visibility.PRIVATE,
} satisfies AudienceOffer<common.Visibility>;

export const PLAYLIST_FOR = {
  public: Visibility.PUBLIC,
  unlisted: Visibility.UNLISTED,
  followers: Visibility.FOLLOWERS,
  private: Visibility.PRIVATE,
} satisfies AudienceOffer<common.Visibility>;

/** A part of the プロフ帳. A question card also takes a list (`PROFILE_CARD_FOR`). */
export const PROFILE_PART_FOR = {
  public: Visibility.PUBLIC,
  followers: Visibility.FOLLOWERS,
  friends: Visibility.FRIENDS,
  closeFriends: Visibility.CLOSE_FRIENDS,
  private: Visibility.PRIVATE,
} satisfies AudienceOffer<common.Visibility>;

export const PROFILE_CARD_FOR = {
  ...PROFILE_PART_FOR,
  circle: Visibility.CIRCLE,
} satisfies AudienceOffer<common.Visibility>;

/** What a new note starts with (settings). */
export const NOTES_START_FOR = {
  public: Visibility.PUBLIC,
  followers: Visibility.FOLLOWERS,
  friends: Visibility.FRIENDS,
  private: Visibility.PRIVATE,
} satisfies AudienceOffer<common.Visibility>;

/** A registered place. */
export const PLACE_FOR = {
  public: Visibility.PUBLIC,
  friends: Visibility.FRIENDS,
  private: Visibility.PRIVATE,
} satisfies AudienceOffer<common.Visibility>;

export const VLOG_FOR = {
  friends: "friends",
  closeFriends: "closeFriends",
  circle: "circle",
  group: "group",
} as const satisfies AudienceOffer<string>;

export const STORY_FOR = {
  friends: Visibility.FRIENDS,
  chosen: Visibility.CHOSEN,
} as const satisfies AudienceOffer<common.Visibility>;

/** A note; `chosen` is one that names people (`Audience.directUserIds`). */
export const NOTE_FOR = {
  public: "public",
  followers: "followers",
  friends: "friends",
  closeFriends: "closeFriends",
  circle: "circle",
  chosen: "chosen",
  private: "private",
} as const satisfies AudienceOffer<AudienceKey>;

export const DROP_FOR = {
  friends: "friends",
  closeFriends: "close",
  circle: "circle",
  chosen: "people",
} as const satisfies AudienceOffer<string>;
