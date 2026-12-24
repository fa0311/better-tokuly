import { type feed, toMillis } from "@tokuly/api";
import type { ClientSource } from "../query";
import type { Happening } from "./model";

/** The server takes a pause of ten minutes for the end of a visit: a map that is open says so well within them. */
const SAYS_SO_EVERY_MS = 3 * 60_000;

/**
 * Tells the server that the viewer looks at the map, and reads since when things on it are new to
 * them (ms): when they last looked before this visit, on any device. For a map that is on screen;
 * `enabled` turns it off elsewhere.
 */
export const mapLookQuery = (client: ClientSource<typeof feed.HappeningService>) => ({
  queryKey: ["feed", "mapLook"] as const,
  queryFn: async ({ signal }: { signal: AbortSignal }) => {
    const { since } = await client().lookAtMap({}, { signal });
    return since ? toMillis(since) : null;
  },
  staleTime: 0,
  // Of an earlier visit it would mark what was seen since.
  gcTime: 0,
  refetchInterval: SAYS_SO_EVERY_MS,
  refetchOnMount: "always" as const,
  refetchOnWindowFocus: "always" as const,
});

/**
 * What of the layer is new to the viewer: it began after they last looked, and they have not opened
 * it since (`opened`). Their own things are not, and neither is a plan, which is about what comes, nor a song.
 * Until the server has said since when, nothing is. `before` is given back when nothing changed, so
 * that a pin that moves draws nothing again.
 */
export function unseenOf(
  shown: readonly Happening[],
  viewerId: string,
  since: number | null | undefined,
  opened: ReadonlySet<string>,
  before: ReadonlySet<string>,
): ReadonlySet<string> {
  const from = since ?? Number.POSITIVE_INFINITY;
  const now = new Set(
    shown
      .filter(
        ({ id, kind, user, startedAt }) =>
          kind !== "plan" &&
          kind !== "music" &&
          user &&
          user.id !== viewerId &&
          startedAt > from &&
          !opened.has(id),
      )
      .map(({ id }) => id),
  );
  return now.size === before.size && [...now].every((id) => before.has(id)) ? before : now;
}
