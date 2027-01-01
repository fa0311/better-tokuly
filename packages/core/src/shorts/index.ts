/**
 * Shorts logic every app shares: query keys, the limits of a short, captions
 * and their completion, which feed a link opens and what it reports as the
 * playback source, the pages of every feed and grid, the cache edits for one
 * short, how long a stay on one lasted, which slides around the current one
 * load, and labels.
 * The player, gestures, studio and feeds' query wiring stay in each app.
 */

export { imageUrl } from "../media/image";
export { playbackSourceKey, SHORT_DAILY_METRICS, type ShortDailyMetric } from "./analytics";
export { forgetShorts, patchShortEverywhere, patchViewer, removeShortEverywhere } from "./cache";
export {
  canMakeShort,
  carryShortEdits,
  circleOf,
  DEFAULT_SETTINGS,
  type ShortForm,
  type ShortSettings,
  type SoundChoice,
  shortForm,
  shortFormChanges,
  soundInput,
} from "./compose";
export { hashtagCounts } from "./hashtags";
export { shortKeys } from "./keys";
export {
  type FeedEntry,
  type FeedLead,
  type FeedSlide,
  isSwipeOnly,
  type ListOptions,
  type ListPage,
  type LoadedPage,
  listKey,
  loadListPage,
  pageOf,
  type ShortClients,
  slidesOf,
} from "./lists";
export {
  type CaptionPart,
  captionParts,
  clock,
  completeToken,
  MAX_CAPTION,
  MAX_SECONDS,
  playbackSource,
  type SlideLoad,
  shortSubject,
  slideLoad,
  soundTitle,
  tokenAtCaret,
  tooWide,
} from "./model";
export { type ShortReport, shortQueries } from "./queries";
export { reasonOf, type ShortReason } from "./reason";
export {
  type CreateSearch,
  contextOfSearch,
  type FeedContext,
  type FeedKind,
  LISTS,
  type ListName,
  type ShortSearch,
  searchOfContext,
  validateCreateSearch,
  validateShortSearch,
} from "./search";
export { SHORT_SHARE_TARGET } from "./share";
export { type Stay, StayMeter } from "./stay";
export { StayReports, stayReport } from "./stay-reports";
export { feedTitle } from "./title";
