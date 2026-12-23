import { type LibraryTab, libraryTab } from "@tokuly/core/stamps/tabs";

/** Reads the library page's address parameters. */
export function validateLibrarySearch(search: Record<string, unknown>): { tab?: LibraryTab } {
  return { tab: libraryTab(search.tab) };
}
