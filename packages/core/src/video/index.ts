/**
 * Video logic every app shares: query keys, the cache edits for one video,
 * the feeds (their pages, sources and what they show), the watch page's rules
 * (where playback starts, the chapter playing, the description's links and
 * times, who may see it, why it cannot play, the thumb's count and rating), playlists'
 * names and order, playback reporting, clocks, counts and ages, and the genres.
 * The studio's rules (chapters, tags, the details draft, the filters, the audiences, an upload's way to
 * a draft or its publication) are here too;
 * a watch party's room (its state under pushes, and keeping players in step) is here as well,
 * and how an open video follows its owner replacing the file;
 * the player, its controls and the studio's screens stay in each app.
 */

export { imageUrl } from "../media/image";
export { formatWatchTime, trafficSourceKey } from "./analytics";
export {
  applyVideoEvent,
  dropPlaylist,
  patchVideoEverywhere,
  rateVideo,
  removeVideoEverywhere,
  storeVideo,
} from "./cache";
export {
  type ChapterDraft,
  type ChapterError,
  chapterAtMoment,
  MAX_CHAPTERS,
  MIN_CHAPTER_GAP,
  normalizeTag,
  toChapters,
  toDrafts,
  validateChapters,
} from "./chapters";
export {
  channelVideosQuery,
  type Dismissal,
  FEED_SOURCES,
  type FeedPage,
  feedKey,
  feedQuery,
  feedVideos,
  hasUploadsQuery,
  loadFeedPage,
} from "./feeds";
export {
  formatAge,
  formatClock,
  formatCount,
  parseClock,
  parseTimeParam,
  videoIdFromInput,
  videoMeta,
  writtenViews,
} from "./format";
export { HISTORY_PAUSED } from "./history";
export { VIDEO_REREAD_KEYS, videoKeys } from "./keys";
export { CATEGORIES, categoryKey, GENRE_CHOICES } from "./labels";
export {
  PARTY_CHAT_LIMIT,
  PARTY_END_REASON_KEYS,
  PARTY_HEARTBEAT_MS,
  PARTY_MESSAGE_MAX,
  PARTY_SYNC_INTERVAL_MS,
  type PartyChatEntry,
  type PartyExit,
  type PartyMemberPowers,
  type PartyNotice,
  type PartyRoomState,
  type PartyUpdate,
  partyChatEntries,
  partyEventUpdate,
  partyExited,
  partyExitFromReason,
  partyHref,
  partyMemberPowers,
  partyPerson,
  partyRole,
  partyRoomFromSession,
  partyRoomKey,
  withPartyMessage,
  withPartyPlayback,
} from "./party";
export { PartySeat, type PartySeatOptions } from "./party-seat";
export {
  DRIFT_TOLERANCE_SECONDS,
  differsFromShared,
  expectedPosition,
  type LocalPlayback,
  type SharedPlayback,
  type SyncAction,
  syncAction,
} from "./party-sync";
export { type VideoChoice, videoChoice, videoPickQuery } from "./pick";
export { PlaybackReporter, type PlaybackReporterDeps } from "./playback";
export { chapterAt } from "./player";
export { channelHandleCheck, videoQueries } from "./queries";
export {
  followReplacedFile,
  patchReplacedCards,
  positionAfterReplacement,
  videoTopic,
} from "./replaced";
export {
  FEEDS,
  type Feed,
  type FeedSearch,
  validateFeedSearch,
  validateWatchSearch,
  type WatchSearch,
} from "./search";
export {
  DESCRIPTION_MAX,
  type DetailsDraft,
  draftFrom,
  draftProblem,
  draftSignature,
  draftToUpdate,
  FILTER_STATUS,
  MAX_TAGS,
  publishesWhenReady,
  STUDIO_FILTERS,
  type StudioFilter,
  TITLE_MAX,
  titleFromFile,
} from "./studio";
export {
  initialSubtitleTrack,
  SUBTITLE_FILE_MAX_BYTES,
  SUBTITLE_LANGUAGES,
  SUBTITLE_SAMPLE,
  subtitleLanguageName,
  subtitleTrackIn,
} from "./subtitles";
export { UP_NEXT_SECONDS, UpNextCountdown, type UpNextState } from "./up-next";
export {
  askToPublish,
  newUploadDetails,
  settleUpload,
  UPLOAD_NOTES,
  type UploadDetails,
  type UploadedDraft,
  type UploadStage,
  uploadNote,
  uploadProblem,
  uploadStage,
  uploadUnsaved,
} from "./upload";
export {
  audienceKey,
  type BlockKind,
  blockKind,
  type DescriptionPart,
  descriptionParts,
  nextInQueue,
  playlistTitle,
  startPosition,
  withRating,
} from "./watch";
