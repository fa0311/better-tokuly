/**
 * Spaces logic every app shares: query keys and options of rooms and
 * hangouts, the rules of the stage (who may talk, who moderates, its order),
 * what a pushed `SpacesEvent` changes in the cache, why the person is
 * outside, and tag input. The voice session is `../voice`; the realtime subscription and emoji bursts stay in each app.
 */
export {
  answerHangout,
  answerSpace,
  applySpacesEvent,
  forgetHangout,
  patchHangout,
  patchSpace,
  rememberHangout,
  rememberSpace,
} from "./cache";
export { hangoutDoor, type SpaceDoorway, spaceDoor, venuePath } from "./doors";
export {
  ELSEWHERE_WINDOW_MS,
  EXIT_SAID,
  exitReasonOf,
  goneReason,
  markLeftHangout,
  markLeftSpace,
  STAGE_TOAST,
  whyOutsideHangout,
  whyOutsideSpace,
} from "./exit";
export { spacesKeys } from "./keys";
export {
  isTogetherKind,
  START_IDS,
  type StartKind,
  startOf,
  type TogetherKindId,
} from "./kinds";
export {
  insideOf,
  isModerator,
  mergeHangout,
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
export { type HangoutBoard, type ParticipantPage, type SpacePage, spacesQueries } from "./queries";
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
