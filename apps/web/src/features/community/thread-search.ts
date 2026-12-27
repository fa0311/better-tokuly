/** `?reply=<id>` (a notification's link) brings that reply into view. */
export function parseThreadSearch(search: Record<string, unknown>): { reply?: string } {
  return typeof search.reply === "string" && search.reply ? { reply: search.reply } : {};
}
