/** The views of マイスタンプ, in order; the web's address names them (`?tab=`). */
export const LIBRARY_TABS = [
  "packs",
  "personal",
  "favorites",
  "recents",
  "purchased",
  "log",
] as const;
export type LibraryTab = (typeof LIBRARY_TABS)[number];

/** The view an address names; `undefined` for none or one that is not there. */
export const libraryTab = (value: unknown): LibraryTab | undefined =>
  LIBRARY_TABS.find((tab) => tab === value);
