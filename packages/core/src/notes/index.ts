/**
 * Notes logic every app shares: query keys (notes, lists and
 * antennas), the page of every timeline and how new rows go on top, the cache
 * edits for one note wherever it is cached and for a note just posted or
 * deleted, realtime events, how a note's text is read (length, hashtags,
 * mentions, completion), audiences and the reply rule, polls.
 * Rendering (the server's rich text), the composer, the batching of single
 * notes and of views, and what is kept on a device stay in each app.
 */
export { deleteNote, noteSubject, renotesHidden, showVisibility, toggleNote } from "./acts";
export {
  ANTENNA_SOURCES,
  ANTENNAS_MAX,
  antennaQueries,
  antennaSourceKey,
  antennaWords,
  dropAntenna,
  storeAntenna,
} from "./antennas";
export {
  AUDIENCE_OPTIONS,
  type Audience,
  type AudienceKey,
  type AudienceOption,
  audienceFields,
  audienceOption,
  chosenAudience,
  isOpenAudience,
  namesItsCircle,
  noteAudience,
  postsIntoChannel,
  replyAudience,
  sameAudience,
  visibilityOption,
} from "./audience";
export { type NoteLoader, noteLoader, readCardAgain, readNoteAgain } from "./batch";
export { botAnswerSays } from "./bot-answer";
export {
  addPostedNote,
  bumpCounter,
  type CountsBefore,
  countsBefore,
  findCachedNote,
  forgetUserNotes,
  mapNotes,
  type NoteCounter,
  patchNote,
  prependNote,
  settleDeletedNote,
  type ThreadData,
  withConfirmed,
  withCounters,
  withToggle,
  withViewer,
} from "./cache";
export {
  CHANNEL_COLORS,
  CHANNEL_DESCRIPTION_MAX,
  CHANNEL_FILTERS,
  CHANNEL_NAME_MAX,
  type ChannelTab,
  type ChannelTimelinePage,
  channelKeys,
  channelQueries,
  refreshChannel,
  storeChannel,
} from "./channels";
export { editChanges, editOf, editRequest, type NoteEdit, noteEditsQuery } from "./edit";
export { listKeys, notesKeys, type TimelineSource } from "./keys";
export { losesOnLeaving, type WrittenBesides } from "./leaving";
export { LIST_LIMITS, listQueries, resetListTimeline, storeList } from "./lists";
export {
  applyNotesEvent,
  isNoteNotification,
  type NotesEventEffect,
} from "./live";
export { type FollowedTimeline, followTimeline, type WaitingNotes } from "./looks";
export { type NotePlace, placeTag } from "./place";
export { pollDraftOf, pollInput, pollOfNote, voteInNote } from "./poll";
export { noteQueries } from "./queries";
export { recountNotes } from "./recount";
export { audienceOfDraft, picturesOfDraft, placeOfDraft } from "./saved-draft";
export {
  antennaSummary,
  CHANNELS_EMPTY,
  linkText,
  NO_PUBLIC_LISTS_EMOJI,
  noteFigures,
  PROFILE_NOTES,
  type ProfileNotesTab,
  shareTargetKey,
} from "./shown";
export {
  applyCompletion,
  type Completion,
  charCount,
  completionAt,
  NOTE_MAX_CHARS,
  normalizeHashtag,
  parseNoteText,
  type Segment,
} from "./text";
export {
  countNewEntries,
  entryKey,
  loadTimelinePage,
  lookForNewEntries,
  NOTES_TABS,
  type NotesTab,
  ownNoteOnTop,
  PAGE_SIZE,
  type TimelineClients,
  type TimelineData,
  type TimelinePage,
  timelineQuery,
  withFreshEntries,
} from "./timeline";
export { type TrendingTag, trendingQueries } from "./trending";
export {
  freshTimelinePage,
  noteQuery,
  notesOfChannel,
  notesOfThread,
  notesOfTimeline,
  reactionsTo,
  withReactions,
} from "./with-reactions";
