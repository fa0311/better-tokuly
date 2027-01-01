/**
 * Search logic every app shares: the kinds and their names, the fields a
 * domain publishes with a hit, where a hit leads, query keys and options of
 * trends and recent searches, tag-only queries, and the suggestion lists
 * under a search field. The screens, the field and its debouncing stay in
 * each app.
 */
export { type HitFact, type HitFactId, type HitWords, hitFacts, hitLine, isOnNow } from "./facts";
export { searchKeys } from "./keys";
export {
  extraFlag,
  extraNumber,
  extraText,
  type HitExtra,
  hitExtra,
  isKind,
  KINDS,
  type Kind,
  kindFromSlug,
  kindSlug,
} from "./kinds";
export { KIND_SLUGS, type KindSlug, MAX_QUERY_LENGTH, SORTS, type Sort } from "./params";
export { hitPath, isAppPath } from "./paths";
export { searchQueries } from "./queries";
export {
  fromTagQuery,
  isTagQuery,
  sortValue,
  toTagQuery,
} from "./query";
export { recentSearches } from "./recent";
export { type ResultSection, resultSections, titledPerson } from "./results";
export {
  type AppSuggestion,
  idleSuggestions,
  PLACES_NEARBY,
  type SearchSuggestion,
  type SuggestionSection,
  type SuggestionSectionId,
  suggestedHits,
  type TypedSectionId,
  typedSuggestions,
} from "./suggestions";
