import type { live } from "@tokuly/api";

/** The most viewers the server names in one answer. */
export const VIEWERS_PAGE = 100;

const REREAD_MS = 15_000;
/** Every loaded page costs a read, and the server takes 60 list reads a minute: a page each this long uses half. */
const REREAD_MS_PER_PAGE = 2_000;
/** So many pages are read again in one go; those after them one by one, at the pace above. */
const REREAD_AT_ONCE = 10;

/**
 * How long after a read a viewer list of `pages` loaded pages is read again: 15 seconds, a little
 * longer the more is loaded. With `viewersTurn` between the pages the whole list is read again
 * however long it is, and at least twenty reads of a minute are left for scrolling on.
 */
export function viewersRereadMs(pages: number): number {
  return Math.max(REREAD_MS, Math.min(pages, REREAD_AT_ONCE) * REREAD_MS_PER_PAGE);
}

/** The pages each fetch has asked for. All pages of one go share its signal. */
const asked = new WeakMap<AbortSignal, number>();

/** Resolves when the next page of the fetch `signal` belongs to may be asked for; rejects once it is stopped. */
export async function viewersTurn(signal: AbortSignal): Promise<void> {
  const before = asked.get(signal) ?? 0;
  asked.set(signal, before + 1);
  if (before < REREAD_AT_ONCE) return;
  await new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, REREAD_MS_PER_PAGE);
    if (signal.aborted) stop();
    else signal.addEventListener("abort", stop, { once: true });
  });
}

/**
 * The people of the viewer list's pages, each once, whoever came first at the start (the server's
 * order: nobody changes their place while they watch). Someone who left and came back while the
 * pages were read can be on two of them.
 */
export function viewersOf(pages: readonly Pick<live.ListViewersResponse, "viewers">[]) {
  const people = new Map<string, live.Viewer>();
  for (const viewer of pages.flatMap((page) => page.viewers))
    if (viewer.user && !people.has(viewer.user.id)) people.set(viewer.user.id, viewer);
  return [...people.values()];
}
