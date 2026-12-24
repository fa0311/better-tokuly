import type { feed } from "@tokuly/api";
import { mapKeys } from "../map/keys";
import { type ClientSource, journal } from "../query";

/** A person's map stories: what they did somewhere lately, played one after the other along the map. */
export const reelQuery = (
  client: ClientSource<typeof feed.MapStoryService>,
  userId: string,
  viewerId: string,
) => ({
  queryKey: mapKeys.storyReel(userId),
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<feed.MapStoryReel | null> => {
    const { reels, myReel } = await client().listMapStories({ userId }, { signal });
    const reel = userId === viewerId ? myReel : reels.find(({ user }) => user?.id === userId);
    return reel ?? null;
  },
  persister: journal,
  staleTime: 30_000,
  // What left the map while no map was open is not known here.
  refetchOnMount: "always" as const,
});

/** Whose reels there are, and how much of each the viewer has not watched. */
export const reelTrayQuery = (client: ClientSource<typeof feed.MapStoryService>) => ({
  queryKey: mapKeys.storyTray,
  queryFn: ({ signal }: { signal: AbortSignal }) => client().getMapStoryTray({}, { signal }),
  staleTime: 60_000,
});

/**
 * Where in the reel the entry is that plays: by its ID, so that it plays on
 * when another one leaves the reel. Before the first (`null`) it is the first
 * one not watched yet. `undefined` once what plays is gone: the reel is over.
 */
export function reelAt(
  items: readonly feed.MapStoryItem[],
  playing: string | null,
): number | undefined {
  const at = items.findIndex((item) =>
    playing === null ? !item.seen : item.activity?.id === playing,
  );
  if (at >= 0) return at;
  return playing === null ? 0 : undefined;
}
