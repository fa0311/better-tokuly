/**
 * `?message=<id>` opens the conversation at that message (search hits, reports, notifications),
 * `?find=<words>` with its search open on them, `?panel=info` with its details: a group's page.
 */
export function parseConversationSearch(search: Record<string, unknown>): {
  message?: string;
  find?: string;
  panel?: "info";
} {
  return {
    message: typeof search.message === "string" ? search.message : undefined,
    // A number typed into the search comes back as one from the address.
    find:
      typeof search.find === "string" || typeof search.find === "number"
        ? String(search.find)
        : undefined,
    panel: search.panel === "info" ? "info" : undefined,
  };
}
