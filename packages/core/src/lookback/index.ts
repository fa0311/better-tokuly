/**
 * ふりかえり: a person's own past, by the month and by the day. What each of its kinds is called and
 * drawn with, the addresses it answers at, and a month put together from what the domains' own
 * calls answer (stories, moments, vlogs, the history, plans, the log). It is only ever the
 * caller's own.
 */
export {
  LOOKBACK_COLOR,
  LOOKBACK_KINDS,
  type LookbackKind,
  type LookbackSearch,
  lookbackDay,
  lookbackHref,
  parseLookback,
} from "./address";
export {
  type PastDay,
  type PastMonth,
  pastCorner,
  pastDays,
  pastPicture,
  plansOfDay,
  recapRange,
} from "./month";
export { type PastClients, pastMonth, pastQueries } from "./queries";
export {
  isCurrentRecap,
  parseRecap,
  RECAP_CHAPTERS,
  RECAP_SPANS,
  type RecapChapter,
  type RecapPeriod,
  type RecapSearch,
  type RecapSpan,
  recapHref,
  recapOf,
  recapParam,
  recapPeriod,
  recapSpan,
  recapStart,
  shiftRecap,
} from "./recap";
export { pastFacts, pastLabel, pastTitle } from "./text";
