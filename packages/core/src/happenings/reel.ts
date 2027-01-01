import type { common, feed } from "@tokuly/api";
import { foundWords } from "../drops/queries";
import { wherePath } from "../map/address";
import { mapKeys } from "../map/keys";
import { type ClientSource, journal } from "../query";
import type { Point } from "./model";
import { entryHappening } from "./sources";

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
 * one not watched yet by what the server says now: until it has answered once
 * since the reel was opened `null`, since a list kept from before knows neither
 * what is new nor what was watched since. `undefined` once what plays is gone: the reel is over.
 */
export function reelAt(
  {
    data,
    isFetching,
    isFetchedAfterMount,
  }: { data?: feed.MapStoryReel | null; isFetching: boolean; isFetchedAfterMount: boolean },
  playing: string | null,
): number | null | undefined {
  if (playing === null && isFetching && !isFetchedAfterMount) return null;
  const items = data?.items ?? [];
  const at = items.findIndex((item) =>
    playing === null ? !item.seen : item.activity?.id === playing,
  );
  if (at >= 0) return at;
  return playing === null ? 0 : undefined;
}

/** What an entry of a reel shows: the map's own reading of it (`entryHappening`), in both clients. */
export interface ReelEntry {
  /** Where the map goes and its person stands while it plays. */
  at?: Point;
  /** Its own words: of a note what it says, of anything else what the server says of it. */
  words: string;
  picture?: string;
  /** Who was there too; of a drop two have found, who the two are. */
  people: readonly common.UserSummary[];
  found: boolean;
  /** Its page, a drop's sheet, or the spot on the map for what has neither (a check-in, a trip). */
  opens?: string;
}

export function reelEntry(activity: feed.Activity, viewerId: string): ReelEntry {
  const { where, path, summary, imageUrl, withUsers } = activity;
  const thing = entryHappening(activity);
  const at = thing && thing.at !== "pin" ? thing.at : where?.point;
  const found = thing?.drop?.state === "found";
  return {
    at: at && { lat: at.lat, lng: at.lng },
    words: thing?.title || summary,
    picture: imageUrl || undefined,
    people: found ? withUsers.filter(({ id }) => id !== viewerId) : withUsers,
    found,
    // The plain map is no page of its own.
    opens:
      (path !== "/map" && path) ||
      wherePath({ placeId: where?.placeId, location: at }) ||
      undefined,
  };
}

/** The line under an entry's words: who was there too, or who found the drop; none for nobody. */
export function reelPeople(
  { people, found }: ReelEntry,
  nameOf: (user: common.UserSummary) => string,
  listed: (names: string[]) => string,
):
  | NonNullable<ReturnType<typeof foundWords>>
  | { key: "map:stories.with"; names: string }
  | undefined {
  const names = people.map(nameOf);
  if (found) return foundWords(names);
  return names.length > 0 ? { key: "map:stories.with", names: listed(names) } : undefined;
}

/**
 * How many lines of words an entry has room for, whether it has any, a picture beside them or
 * neither: the panel keeps one height and its buttons one place from entry to entry. A picture is a
 * square as high as these lines. Fewer where the sheet has no room for more.
 */
export const REEL_LINES = { few: 4, many: 6 };
/** The height of such a line, in points at the usual text size. */
export const REEL_LINE = 22;
