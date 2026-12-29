import { type feed, toMillis } from "@tokuly/api";
import type { ClientSource } from "../query";
import type { Happening } from "./model";

/** The server takes a pause of ten minutes for the end of a visit: a map that is open says so well within them. */
const SAYS_SO_EVERY_MS = 3 * 60_000;

/** The viewer's visit to the map, one on all their devices. */
export interface MapLook {
  /** What began later is new to them (ms): when they last looked before this visit. */
  since: number;
  /** What they opened during it. */
  opened: ReadonlySet<string>;
}

/**
 * Tells the server that the viewer looks at the map, and reads what is new to them there. For a map that is on screen;
 * `enabled` turns it off elsewhere.
 */
export const mapLookQuery = (client: ClientSource<typeof feed.HappeningService>) => ({
  queryKey: ["feed", "mapLook"] as const,
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<MapLook | null> => {
    const { since, opened } = await client().lookAtMap({}, { signal });
    return since ? { since: toMillis(since), opened: new Set(opened) } : null;
  },
  staleTime: 0,
  // Of an earlier visit it would mark what was seen since.
  gcTime: 0,
  refetchInterval: SAYS_SO_EVERY_MS,
  refetchOnMount: "always" as const,
  refetchOnWindowFocus: "always" as const,
});

/** One call takes this many (`MarkOpenedOnMapRequest`). */
const THINGS_A_CALL = 200;

/** Tells the server what was opened just now, so that it is new on no other device, nor after a restart. */
export function tellOpened(
  client: ClientSource<typeof feed.HappeningService>,
  things: readonly string[],
): void {
  for (let from = 0; from < things.length; from += THINGS_A_CALL)
    // Without an answer the mark only comes back on the next start.
    void client()
      .markOpenedOnMap({ things: things.slice(from, from + THINGS_A_CALL) })
      .catch(() => {});
}

/**
 * What of the layer is new to the viewer: it began after they last looked, and they have not opened
 * it since: during this visit as the server knows it, or just now (`opened`). Their own things are not, and neither is a plan, which is about what comes, nor a song.
 * Until the server has said since when, nothing is. `before` is given back when nothing changed, so
 * that a pin that moves draws nothing again.
 */
export function unseenOf(
  shown: readonly Happening[],
  viewerId: string,
  look: MapLook | null | undefined,
  opened: ReadonlySet<string>,
  before: ReadonlySet<string>,
): ReadonlySet<string> {
  const from = look?.since ?? Number.POSITIVE_INFINITY;
  const now = new Set(
    shown
      .filter(
        ({ id, kind, user, startedAt }) =>
          kind !== "plan" &&
          kind !== "music" &&
          user &&
          user.id !== viewerId &&
          startedAt > from &&
          !opened.has(id) &&
          !look?.opened.has(id),
      )
      .map(({ id }) => id),
  );
  return now.size === before.size && [...now].every((id) => before.has(id)) ? before : now;
}

/** What is marked as new on the map, and what was opened since the app started. */
export interface OpenedMarks {
  unseen: ReadonlySet<string>;
  opened: ReadonlySet<string>;
}

/** The marks once `things` were opened, on whichever device. */
export const withOpened = (
  { unseen, opened }: OpenedMarks,
  things: readonly string[],
): OpenedMarks => ({
  opened: new Set([...opened, ...things]),
  unseen: new Set([...unseen].filter((id) => !things.includes(id))),
});
