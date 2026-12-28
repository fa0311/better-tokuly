/**
 * The pages someone without an account may open: one public thing each (a
 * video, a short, a stream, a clip, a playlist, a channel, a note, a profile,
 * a community's front page, a collection). What they show is what the API answers a caller
 * without an account; every other page leads to the sign-in form.
 */
const THINGS = new Set([
  "watch",
  "shorts",
  "live",
  "clip",
  "playlist",
  "c",
  "notes",
  "u",
  "g",
  "collections",
]);

/** Pages of a section that sit where a thing's ID would (`/watch/history`). */
const NOT_A_THING = new Set([
  "channels",
  "history",
  "playlists",
  "clips",
  "gifts",
  "new",
  "saved",
  "studio",
  "tags",
  "antennas",
  "drafts",
  "lists",
]);

export function isGuestPath(pathname: string): boolean {
  const [kind, id, tab, ...rest] = pathname.split("/").filter(Boolean);
  if (!kind || !id || rest.length > 0 || !THINGS.has(kind)) return false;
  // A handle may be any word; only the sections that take IDs have pages of their own there.
  if (kind !== "c" && kind !== "u" && kind !== "g" && NOT_A_THING.has(id)) return false;
  // A channel's tabs are pages of the channel; nothing else has a public page below it.
  return tab === undefined || kind === "c";
}
