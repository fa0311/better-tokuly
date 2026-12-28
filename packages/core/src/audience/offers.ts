import { ask, common, identity, moments, plans, school, spaces } from "@tokuly/api";
import type { AudienceKey, AudienceOffer } from "./index";

/** What each place offers (`AudienceField`), the same on the web and in the app. */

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

/** A registered place. */
export const PLACE_FOR = {
  public: Visibility.PUBLIC,
  friends: Visibility.FRIENDS,
  private: Visibility.PRIVATE,
} satisfies AudienceOffer<common.Visibility>;

export const MOMENT_FOR = {
  friends: moments.MomentAudience.FRIENDS,
  closeFriends: moments.MomentAudience.CLOSE_FRIENDS,
} satisfies AudienceOffer<moments.MomentAudience>;

export const VLOG_FOR = {
  friends: "friends",
  closeFriends: "closeFriends",
  circle: "circle",
  group: "group",
} as const satisfies AudienceOffer<string>;

export const STORY_FOR = {
  friends: "friends",
  chosen: "chosen",
} as const satisfies AudienceOffer<string>;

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

export const FREE_FOR = {
  friends: plans.FreeAudience.FRIENDS,
  bestFriends: plans.FreeAudience.BEST_FRIENDS,
  chosen: plans.FreeAudience.CHOSEN,
} satisfies AudienceOffer<plans.FreeAudience>;

/** Pinned to the profile, a countdown is seen by every friend. */
export const COUNTDOWN_FOR = {
  friends: plans.CountdownSharing.PROFILE,
  chosen: plans.CountdownSharing.CHOSEN,
  private: plans.CountdownSharing.PRIVATE,
} satisfies AudienceOffer<plans.CountdownSharing>;

export const SPACE_FOR = {
  public: spaces.SpaceAudience.PUBLIC,
  friends: spaces.SpaceAudience.FRIENDS,
  invited: spaces.SpaceAudience.INVITED,
} satisfies AudienceOffer<spaces.SpaceAudience>;

export const STUDY_ROOM_FOR = {
  public: school.RoomAudience.PUBLIC,
  friends: school.RoomAudience.FRIENDS,
  invited: school.RoomAudience.INVITED,
} satisfies AudienceOffer<school.RoomAudience>;

export const TIMETABLE_FOR = {
  friends: school.TimetableAudience.FRIENDS,
  chosen: school.TimetableAudience.CHOSEN,
  private: school.TimetableAudience.NOBODY,
} satisfies AudienceOffer<school.TimetableAudience>;

/** That one is studying now. */
export const STUDYING_FOR = {
  friends: school.StudyVisibility.FRIENDS,
  private: school.StudyVisibility.NOBODY,
} satisfies AudienceOffer<school.StudyVisibility>;

/** An answer: its narrowest still reaches whoever asked. */
export const ANSWER_FOR = {
  public: ask.AnswerAudience.PUBLIC,
  friends: ask.AnswerAudience.FRIENDS,
  asker: ask.AnswerAudience.PRIVATE,
} satisfies AudienceOffer<ask.AnswerAudience>;
