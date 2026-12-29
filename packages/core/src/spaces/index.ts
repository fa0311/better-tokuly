/**
 * Spaces logic every app shares: query keys and options of rooms (those of
 * groups, hangouts, too), the rules of the stage (who may talk, who moderates, its order),
 * what a pushed `SpacesEvent` changes in the cache, why the person is
 * outside, and tag input. The voice session is `../voice`; the realtime subscription and emoji bursts stay in each app.
 */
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
export {
  type Hangout,
  type HangoutPerson,
  hangoutOf,
  hangoutRead,
  hangoutStanding,
} from "./hangout";
export { hangoutCalls } from "./hangout-calls";
export { spacesKeys } from "./keys";
export {
  isTogetherKind,
  START_IDS,
  type StartKind,
  startOf,
  type TogetherKindId,
} from "./kinds";
export {
  isModerator,
  mergeGroupRoom,
  mergeSpace,
  minutesOf,
  onStage,
  parseTags,
  type StageRole,
  sortStage,
  stageRole,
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
  placesWithout,
  TOGETHER_EVERY_MS,
  TOGETHER_KINDS,
  type TogetherEntry,
  togetherChips,
  togetherEntries,
} from "./together";
