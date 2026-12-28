import { expect, it } from "vitest";
import { BIRTHDAY_FOR, PROFILE_FOR } from "./identity";
import { offeredAudiences } from "./index";
import { MOMENT_FOR } from "./moments";
import * as offers from "./offers";
import { COUNTDOWN_FOR, FREE_FOR } from "./plans";
import { STUDY_ROOM_FOR, STUDYING_FOR, TIMETABLE_FOR } from "./school";
import { SPACE_FOR } from "./spaces";

it.each([
  [
    "a video, a short, a live stream",
    offers.PUBLISHED_FOR,
    "public noFeed unlisted followers friends closeFriends circle private",
  ],
  ["a playlist", offers.PLAYLIST_FOR, "public unlisted followers private"],
  [
    "a part of the プロフ帳",
    offers.PROFILE_PART_FOR,
    "public followers friends closeFriends private",
  ],
  [
    "a question card",
    offers.PROFILE_CARD_FOR,
    "public followers friends closeFriends circle private",
  ],
  ["what notes start with", offers.NOTES_START_FOR, "public followers friends private"],
  ["a place", offers.PLACE_FOR, "public friends private"],
  ["a vlog", offers.VLOG_FOR, "friends closeFriends circle group"],
  ["a story", offers.STORY_FOR, "friends chosen"],
  ["a note", offers.NOTE_FOR, "public followers friends closeFriends circle chosen private"],
  ["a drop", offers.DROP_FOR, "friends closeFriends circle chosen"],
  ["a birthday", BIRTHDAY_FOR, "public friends private"],
  ["one's friends and あしあと", PROFILE_FOR, "public friendsOfFriends friends private"],
  ["a moment", MOMENT_FOR, "friends closeFriends"],
  ["ひま", FREE_FOR, "friends bestFriends chosen"],
  ["a countdown", COUNTDOWN_FOR, "friends chosen private"],
  ["a study room", STUDY_ROOM_FOR, "public friends invited"],
  ["a timetable", TIMETABLE_FOR, "friends chosen private"],
  ["studying now", STUDYING_FOR, "friends private"],
  ["a room", SPACE_FOR, "public friends invited"],
])("%s keeps its choices", (_place, offer: object, choices) => {
  expect(offeredAudiences(offer).join(" ")).toBe(choices);
});
