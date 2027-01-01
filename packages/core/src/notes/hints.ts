/**
 * "Something new may belong on top of a timeline": every timeline on screen listens and looks
 * (`followTimeline`). The realtime connection has no event for a new note, a friend's or anybody's, so the
 * hints come from what it does push (a notification about a note, a reply, quote or renote count going up
 * on a note on screen, the connection opening) and from the page or the app coming back to the front.
 */
const listeners = new Set<() => void>();

export function onTimelineHint(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Tells every timeline on screen to look. */
export function hintTimelines(): void {
  for (const listener of listeners) listener();
}
