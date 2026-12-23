export interface AccessBlocksSearch {
  /** Those that ended instead of those in force. */
  ended?: true;
}

export function parseAccessBlocksSearch(search: Record<string, unknown>): AccessBlocksSearch {
  return { ended: search.ended === true || search.ended === "true" ? true : undefined };
}
