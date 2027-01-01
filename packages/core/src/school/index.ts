/**
 * School logic every app shares: query keys and options, calendar dates and
 * times of day as the API writes them (`YYYY-MM-DD`, minutes after
 * midnight), which classes take place and what changed, the countdowns of
 * classes and exams, "what is due", and the study timer as the server keeps
 * it. The screens, their hooks and the clock offset stay in each app.
 */

export {
  type ChangeDraft,
  changeDraftValid,
  changeKindKey,
  changeKinds,
  changeRequest,
  newChangeDraft,
  periodHasClass,
} from "./changes";
export {
  addDays,
  clockInput,
  dayLabel,
  daysBetween,
  fromLocalInput,
  isYmd,
  layoutWeekdays,
  momentLabel,
  mondayOf,
  parseClock,
  parseYmd,
  studyTime,
  timerText,
  toLocalInput,
  WEEKDAYS,
  weekdayOf,
  ymd,
} from "./dates";
export { ASSIGNMENT_FILTERS, STATS_PERIODS } from "./filters";
export {
  cellName,
  collides,
  ERASER,
  entryColor,
  entryFor,
  type GridEntry,
  isPending,
  type Paint,
  paint,
  pendingEntry,
  type Slot,
  slotKey,
  slots,
} from "./grid";
export { refreshSchool, schoolKeys } from "./keys";
export {
  classColor,
  classStart,
  classStatusKey,
  classWhen,
  currentClass,
  type DueItem,
  dueItems,
  dueLeftOut,
  examCountdown,
  examDays,
  friendNow,
  inkOn,
  lastCheerStillCounts,
  nextSubjectColor,
  SUBJECT_COLORS,
  takesPlace,
  untilText,
  urgencyKey,
} from "./model";
export { schoolLines } from "./profile";
export {
  type AssignmentPage,
  loadedAssignments,
  schoolQueries,
} from "./queries";
export {
  audienceKey,
  createRoomRequest,
  hostControls,
  newRoomForm,
  otherRooms,
  ROOM_REACTIONS,
  type RoomForm,
  roomFormOf,
  roomReaction,
  roomTimerSeconds,
  roomWithTimer,
  updateRoomRequest,
} from "./rooms";
export {
  endedSessions,
  HEATMAP_LEVELS,
  type HeatmapDay,
  type HeatmapWeek,
  heatmapLevel,
  heatmapWeeks,
  type SessionTimes,
  sessionTimesCheck,
  sourceKey,
  subjectShare,
  summaryBars,
} from "./study";
export {
  draftPeriods,
  newTermDraft,
  type PeriodDraft,
  type TermDraft,
  termDraftOf,
  termFields,
  termSeason,
  termToShow,
  toPeriodDrafts,
} from "./terms";
export {
  clockOffset,
  isBreak,
  isWorking,
  phaseKey,
  replacesSession,
  sessionWithTimer,
  studiedSeconds,
  studiedSecondsAt,
  type TimerView,
  timerAt,
} from "./timer";
