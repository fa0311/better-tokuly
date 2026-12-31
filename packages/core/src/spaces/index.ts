/**
 * Spaces logic every app shares: query keys and options of rooms (those of
 * groups, hangouts, too), the rules of the stage (who may talk, who moderates, its order),
 * what a pushed `SpacesEvent` changes in the cache, why the person is
 * outside, and tag input. The voice session is `../voice`; `hear` keeps the rooms current and tells what the server decided about the person, `followed` holds the topics, `bursts` the emoji.
 */
export { type Burst, Bursts } from "./bursts";
export {
  answerGroupRoom,
  answerSpace,
  applyGroupEvent,
  applySpacesEvent,
  forgetGroupRoom,
  patchGroupRoom,
  patchSpace,
  rememberSpace,
} from "./cache";
export { type HangoutRoom, hangoutDoor, type SpaceDoorway, spaceDoor, venuePath } from "./doors";
export {
  ELSEWHERE_WINDOW_MS,
  EXIT_SAID,
  exitReasonOf,
  markLeftSpace,
  refusedFor,
  STAGE_TOAST,
  whyOutsideGroupRoom,
  whyOutsideSpace,
} from "./exit";
export { FollowedRooms } from "./followed";
export { groupCalls } from "./group-calls";
export { hearRooms, type RoomsConnection, type RoomsListener } from "./hear";
export { spacesKeys } from "./keys";
export {
  FROM_GROUP,
  isTogetherKind,
  START_IDS,
  type StartKind,
  startOf,
  type TogetherKindId,
} from "./kinds";
export {
  inTheirPlaces,
  isModerator,
  mergeGroupRoom,
  mergeSpace,
  minutesOf,
  onStage,
  parseTags,
  type StageRole,
  sortStage,
  stageRole,
  whyOver,
  withCounts,
  withoutParticipant,
  withParticipant,
  withPresence,
} from "./model";
export {
  type GroupRoomPage,
  type ParticipantPage,
  type SpacePage,
  spacesQueries,
} from "./queries";
export {
  type FriendInRoom,
  friendsInRooms,
  insideWords,
  nowChips,
  placesWithout,
  startedFrom,
  TOGETHER_EVERY_MS,
  TOGETHER_KINDS,
  type TogetherEntry,
  togetherChips,
  togetherEntries,
} from "./together";
export { roomWhen } from "./when";
