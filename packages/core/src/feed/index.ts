/**
 * The feed domain's logic every app shares: the activity log's kinds, its
 * clear ranges and day labels, and the query keys. Loading and the screens
 * stay in each app.
 */
export {
  CLEAR_RANGES,
  type ClearRange,
  dayLabel,
  filterKinds,
  kindEmoji,
  rangeStart,
} from "./activity";
export { highlightEmoji, recapDays } from "./highlights";
export { feedKeys } from "./keys";
export { activityPreferencesQuery, dayLogQuery, recapQuery } from "./queries";
