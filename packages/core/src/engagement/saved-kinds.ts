/**
 * The kinds of what is saved that are offered to filter by; the rest is under "everything". In a file
 * of its own, without the API: the web's routes read a link with it, and every page carries the routes.
 */
export const SAVED_KINDS = ["note", "short", "video", "live", "place"] as const;
export type SavedKind = (typeof SAVED_KINDS)[number];

/** The kind a link names (`?kind=`), if it is one of them. */
export const readSavedKind = (value: unknown): SavedKind | undefined =>
  SAVED_KINDS.find((kind) => kind === value);
