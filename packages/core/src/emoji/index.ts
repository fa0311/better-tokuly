/**
 * Custom emoji logic every app shares: query keys and options, the
 * catalogue copy as plain data (built, updated, looked up), `:shortcode:`s
 * in text, and searching emoji by name in Japanese and English. Where the
 * catalogue is kept, the Unicode table, submissions and the admin screens
 * stay in each app.
 */
export {
  applyChanges,
  buildCatalog,
  type Catalog,
  type CatalogCategory,
  type CatalogEmoji,
  catalogRead,
  catalogUpdate,
  describedEmoji,
  EMPTY_CATALOG,
  findEmoji,
  pictureRatio,
  readingCatalog,
  stillUrl,
  toCatalogEmoji,
  unreadCatalog,
} from "./catalog";
export { emojiKeys } from "./keys";
export { hearEmoji } from "./live";
export { DECK_MAX, emojiQueries, submitterQuery } from "./queries";
export { QUICK_COUNT, quickEmoji } from "./quick";
export {
  customChoice,
  type EmojiChoice,
  normalizeQuery,
  SUGGESTED,
  searchEmoji,
  suggestsEmoji,
  unicodeChoice,
} from "./search";
export { emojiPageParam, shortcode, shortcodeName } from "./shortcode";
export { catalogSyncer } from "./sync";
export {
  completeShortcode,
  shortcodePrefixAt,
  shortcodesIn,
  splitEmojiText,
  type TextSegment,
} from "./text";
export {
  MAX_EMOJI_VERSION,
  type UnicodeEmoji,
  type UnicodeGroup,
  type UnicodeTable,
  UnicodeTables,
  unicodeTable,
} from "./unicode";
