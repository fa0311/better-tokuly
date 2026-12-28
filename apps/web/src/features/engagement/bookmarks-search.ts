import { readSavedKind, type SavedKind } from "@tokuly/core/engagement/saved-kinds";

export type BookmarksTab = "saved" | "reactions";

export interface BookmarksSearch {
  tab?: BookmarksTab;
  /** A collection's ID; absent = everything saved. */
  collection?: string;
  /** Only this kind of thing; absent = all of them. */
  kind?: SavedKind;
}

/** Reads `/bookmarks?tab=…&collection=…&kind=…`. */
export function parseBookmarksSearch(search: Record<string, unknown>): BookmarksSearch {
  return {
    tab: search.tab === "reactions" ? "reactions" : undefined,
    collection:
      typeof search.collection === "string" && search.collection ? search.collection : undefined,
    kind: readSavedKind(search.kind),
  };
}
