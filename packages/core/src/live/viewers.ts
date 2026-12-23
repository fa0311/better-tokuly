import { type live, toMillis } from "@tokuly/api";
import { nextCursor } from "../query";

/** The viewer list as the cache holds it. */
export interface ViewerPages {
  pages: live.ListViewersResponse[];
  pageParams: unknown[];
}

/** The most viewers the server names in one answer. */
export const VIEWERS_PAGE = 100;

const REREAD_MS = 15_000;
/** Every loaded page costs a read. The server takes 60 list reads a minute; this uses half of them. */
const REREAD_MS_PER_PAGE = 2_000;
/** All pages are read in one go: with more than this, one go alone would use up the minute's reads. */
const REREAD_PAGES_MAX = 30;

/**
 * How long until a viewer list of `pages` loaded pages is read again: 15 seconds, longer the more
 * is loaded. A list scrolled through beyond `REREAD_PAGES_MAX` stays as it was read (`false`).
 */
export function viewersRereadMs(pages: number): number | false {
  if (pages > REREAD_PAGES_MAX) return false;
  return Math.max(REREAD_MS, pages * REREAD_MS_PER_PAGE);
}

/** How long after their last heartbeat someone a read did not name stays on a list of several pages. */
const UNSEEN_KEPT_MS = 2 * 60_000;

/** The people of the viewer list's pages, each once. */
export function viewersOf(pages: readonly Pick<live.ListViewersResponse, "viewers">[]) {
  const people = new Map<string, live.Viewer>();
  for (const viewer of pages.flatMap((page) => page.viewers))
    if (viewer.user && !people.has(viewer.user.id)) people.set(viewer.user.id, viewer);
  return [...people.values()];
}

const idOf = (viewer: live.Viewer) => viewer.user?.id ?? "";
const seenMs = (viewer: live.Viewer) => (viewer.lastSeenAt ? toMillis(viewer.lastSeenAt) : 0);

/**
 * What a viewer list holds after a read, so that no row changes its place: the server orders the
 * list by the last heartbeat, which is another order with every read. Whoever was listed stays
 * where they were, newcomers follow at the end.
 *
 * One page that is the whole list says exactly who is there. A read of several pages, or of the
 * first ones alone, can miss someone who moved to another page meanwhile: they stay until their
 * last known heartbeat is two minutes older than the newest one read.
 */
export function steadyViewers(before: ViewerPages | undefined, after: ViewerPages): ViewerPages {
  const read = new Map(viewersOf(after.pages).map((viewer) => [idOf(viewer), viewer]));
  const [first] = after.pages;
  const whole = after.pages.length === 1 && first !== undefined && !nextCursor(first);
  const newest = Math.max(0, ...[...read.values()].map(seenMs));
  const people: live.Viewer[] = [];
  for (const known of viewersOf(before?.pages ?? [])) {
    const now = read.get(idOf(known));
    if (now) people.push(now);
    else if (!whole && newest - seenMs(known) < UNSEEN_KEPT_MS) people.push(known);
    read.delete(idOf(known));
  }
  people.push(...read.values());
  // One order over all pages: the first one holds everybody, the others only their numbers.
  return {
    ...after,
    pages: after.pages.map((page, index) => ({ ...page, viewers: index === 0 ? people : [] })),
  };
}
