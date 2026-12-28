/**
 * Spaces logic every app shares: query keys and options of rooms and
 * hangouts, the rules of the stage (who may talk, who moderates, its order),
 * what a pushed `SpacesEvent` changes in the cache, why the person is
 * outside, who can be heard, and tag input. The audio connection (LiveKit),
 * the realtime subscription and emoji bursts stay in each app.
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
export {
  ELSEWHERE_WINDOW_MS,
  EXIT_SAID,
  type Exit,
  type ExitReason,
  exitReasonOf,
  goneReason,
  markLeftHangout,
  markLeftSpace,
  SILENCE,
  SPEAKING_LINGER_MS,
  STAGE_TOAST,
  type VoiceParticipant,
  type Voices,
  voicesOf,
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
  sortStage,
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
