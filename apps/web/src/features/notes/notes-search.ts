import { NOTES_TABS, type NotesTab } from "@tokuly/core/notes";

/**
 * Reads `/notes?tab=…`; anything else means "the default tab". The key is always there: the router
 * keeps the address's own value of one that is left out.
 */
export function parseNotesSearch(search: Record<string, unknown>): { tab?: NotesTab } {
  return { tab: NOTES_TABS.find((value) => value === search.tab) };
}
