import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import type { QueryClient } from "@tanstack/query-core";
import { common, type feed, type geo, type moments, toMillis } from "@tokuly/api";
import { dropWhere, rereadWheres } from "../engagement/cache";
import { mapKeys } from "../map/keys";
import { dropMomentPlaces } from "../moments/cache";
import { momentKeys, vlogKeys } from "../moments/keys";
import { dropVlogPlaces } from "../moments/vlog";
import { type ClientSource, journal, nextCursor, pushToAll, reread } from "../query";

/**
 * What the server says happened (`ListHappenings`), as each app's query cache
 * holds it: read once for what is new anywhere and once for what the map
 * shows, then kept by the realtime events. This is the only way a post gets
 * onto the map: nothing here or in the apps works out where somebody was.
 */

/** What one read of the server answered, and what was told since: the newest first. */
export type Listing = readonly feed.Happening[];

/** A piece of the ground, in degrees; it may reach across the antimeridian (`west` > `east`). */
export interface Area {
  south: number;
  west: number;
  north: number;
  east: number;
}

/** The server gives at most this many at a time. */
const PAGE = 100;
/**
 * So many pages of what the map shows are read, the newest first. A busier
 * view keeps its newest; nearer, the same number reaches further back.
 */
const PAGES = 3;
/** So many pages of one day are read for its replay, the newest first. */
export const DAY_PAGES = 5;
/** How far back the past of one spot reaches: the server answers for a month at most. */
const PAST_MS = 30 * 24 * 60 * 60_000;
/** The smallest side of an area, in degrees (under a kilometre): closer than this nothing is read again. */
const SMALLEST = 2 ** -7;

const wrapped = (lng: number) => ((((lng + 180) % 360) + 360) % 360) - 180;

/**
 * The piece of the ground to ask for when the map shows `view`: on a grid as
 * coarse as the view is large, so that a map pushed about a little asks
 * nothing, and one twice as close asks again for less ground. `undefined` for
 * a view as wide as the world: what is new anywhere is all of it.
 */
export function areaOf(view: Area): Area | undefined {
  const width = view.east - view.west;
  const height = view.north - view.south;
  if (!(width > 0 && height > 0) || width >= 180) return undefined;
  const step = Math.max(SMALLEST, 2 ** Math.ceil(Math.log2(Math.max(width, height))));
  const down = (degrees: number) => Math.floor(degrees / step) * step;
  const up = (degrees: number) => Math.ceil(degrees / step) * step;
  const [west, east] = [down(view.west), up(view.east)];
  if (east - west >= 360) return undefined;
  return {
    south: Math.max(-90, down(view.south)),
    west: wrapped(west),
    north: Math.min(90, up(view.north)),
    east: wrapped(east),
  };
}

type Happenings = ClientSource<typeof feed.HappeningService>;

const boundsOf = ({ south, west, north, east }: Area) => ({
  southWest: { lat: south, lng: west },
  northEast: { lat: north, lng: east },
});

/** What happened in a piece of the ground since `since` (without one, as far back as the map shows). */
async function readArea(
  client: Happenings,
  area: Area,
  signal: AbortSignal,
  since?: number,
): Promise<Listing> {
  const bounds = boundsOf(area);
  const from = since === undefined ? undefined : timestampFromMs(since);
  const found: feed.Happening[] = [];
  let cursor: string | undefined = "";
  for (let page = 0; page < PAGES && cursor !== undefined; page++) {
    const answer = await client().listHappenings(
      { bounds, from, page: { limit: PAGE, cursor } },
      { signal },
    );
    found.push(...answer.happenings);
    cursor = nextCursor(answer);
  }
  return found;
}

/** What stands until it ends, however long ago it was left (drops), wherever or in one piece of the ground. */
const readStanding = async (
  client: Happenings,
  signal: AbortSignal,
  area?: Area,
): Promise<Listing> =>
  (
    await client().listHappenings(
      { standing: true, bounds: area && boundsOf(area), page: { limit: PAGE } },
      { signal },
    )
  ).happenings;

/** Both lists; what was left lately is in each, and the later reading of it counts. */
const withStanding = async (lately: Promise<Listing>, standing: Promise<Listing>) => {
  const [news, stands] = await Promise.all([lately, standing]);
  const known = new Set(news.map(whereOf));
  const standingAt = new Map(stands.map((happening) => [whereOf(happening), happening]));
  return [
    ...news.map((happening) => {
      const again = standingAt.get(whereOf(happening));
      return again && readOf(again) > readOf(happening) ? again : happening;
    }),
    ...stands.filter((happening) => !known.has(whereOf(happening))),
  ];
};

const keyOf = ({ south, west, north, east }: Area) => [south, west, north, east].join();

/**
 * Each is read whenever a map or a sheet on it opens: the events are heard
 * while a map is open, so what left since the last one is still in here.
 */
export const happeningQueries = {
  /** What happened lately, wherever: who is live, what was just posted. */
  newest: (client: Happenings) => ({
    queryKey: mapKeys.happeningsIn("anywhere"),
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<Listing> =>
      withStanding(
        client()
          .listHappenings({ page: { limit: PAGE } }, { signal })
          .then(({ happenings }) => happenings),
        readStanding(client, signal),
      ),
    persister: journal,
    staleTime: 60_000,
    refetchOnMount: "always" as const,
  }),

  /** What happened where the map looks, further back. */
  within: (client: Happenings, area: Area | undefined) => ({
    queryKey: mapKeys.happeningsIn(area ? keyOf(area) : "nowhere"),
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<Listing> =>
      area ? withStanding(readArea(client, area, signal), readStanding(client, signal, area)) : [],
    persister: journal,
    staleTime: 60_000,
    refetchOnMount: "always" as const,
    // What was there stays until the new ground is read.
    placeholderData: (before: Listing | undefined) => before,
  }),

  /** What happened in one small piece of the ground in the last month (`./here`). */
  past: (client: Happenings, area: Area) => ({
    queryKey: mapKeys.happeningsIn(`past:${keyOf(area)}`),
    queryFn: ({ signal }: { signal: AbortSignal }): Promise<Listing> =>
      readArea(client, area, signal, Date.now() - PAST_MS),
    persister: journal,
    staleTime: 60_000,
    refetchOnMount: "always" as const,
  }),
};

/** One day as it was read for its replay (`./replay`). */
export interface HappeningDay {
  happenings: Listing;
  /** When the day had more than is read ({@link DAY_PAGES}): nothing from before this moment is in it. */
  since?: number;
}

/** What happened on one day, everywhere; `from` and `to` are when the day begins and ends. */
export const dayQuery = (
  client: Happenings,
  { date, zone, from, to }: { date: string; zone: string; from: number; to: number },
) => ({
  queryKey: mapKeys.happeningDay(date, zone),
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<HappeningDay> => {
    const span = { from: timestampFromMs(from), to: timestampFromMs(to) };
    const happenings: feed.Happening[] = [];
    let cursor: string | undefined = "";
    for (let page = 0; page < DAY_PAGES && cursor !== undefined; page++) {
      const answer = await client().listHappenings(
        { ...span, page: { limit: PAGE, cursor } },
        { signal },
      );
      happenings.push(...answer.happenings);
      cursor = nextCursor(answer);
    }
    const last = happenings.at(-1)?.activity;
    return {
      happenings,
      since: cursor === undefined ? undefined : toMillis(last?.where?.at ?? last?.occurredAt),
    };
  },
  persister: journal,
  staleTime: 60_000,
  refetchOnMount: "always" as const,
});

/** What to read again after a gap: on every Welcome and when the app comes to the front. */
export const HAPPENING_KEYS = [mapKeys.happenings, mapKeys.happeningDays, mapKeys.storyReels];

function whereOf(happening: feed.Happening): string | undefined {
  return happening.activity?.where?.id;
}

const readOf = (happening: feed.Happening) => happening.activity?.where?.readNumber ?? 0n;

/** With something that just happened, told once or twice; what a later reading gave of it stays. */
export function withHappened(listing: Listing, happening: feed.Happening): Listing {
  const where = happening.activity?.where;
  if (!where?.id) return listing;
  const held = listing.find((other) => whereOf(other) === where.id)?.activity?.where;
  if (held && held.readNumber > where.readNumber) return listing;
  return [happening, ...listing.filter((other) => whereOf(other) !== where.id)];
}

/**
 * Which readings something gone holds against (`docs/domains/realtime.md#client-contract`, rule 4):
 * the reading `goneReadNumber` found it gone, so what was read before goes and what was read after
 * stays. 0 is no reading: it goes whenever it was read.
 */
const goneFor =
  (goneReadNumber: bigint) =>
  (readNumber: bigint): boolean =>
    goneReadNumber === 0n || readNumber <= goneReadNumber;

/** So many of the last things said to be gone are remembered: a push that crossed one is seconds late. */
const GONE_KEPT = 500;

/** By `Where` or person: the last reading that found it gone, for each query client. */
const goneLately = new WeakMap<QueryClient, Map<string, bigint>>();

function rememberGone(queryClient: QueryClient, id: string, goneReadNumber: bigint): void {
  let gone = goneLately.get(queryClient);
  if (!gone) {
    gone = new Map();
    goneLately.set(queryClient, gone);
  }
  const before = gone.get(id) ?? 0n;
  // The newest last: the first one is the one to forget.
  gone.delete(id);
  gone.set(id, before > goneReadNumber ? before : goneReadNumber);
  const [oldest] = gone.keys();
  if (gone.size > GONE_KEPT && oldest !== undefined) gone.delete(oldest);
}

/** Whether something was said to be gone by a reading that is not older than the one that gave `happening`. */
function goneSince(queryClient: QueryClient, { activity }: feed.Happening): boolean {
  const gone = goneLately.get(queryClient);
  const readNumber = activity?.where?.readNumber ?? 0n;
  return [activity?.where?.id, activity?.actor?.id].some(
    (id) => id !== undefined && readNumber <= (gone?.get(id) ?? -1n),
  );
}

/** Without what `gone` picks, among what was posted along a trip too; the same list when that is nothing. */
function without(listing: Listing, gone: (entry: feed.Activity) => boolean): Listing {
  const left = listing.flatMap((happening) => {
    if (happening.activity && gone(happening.activity)) return [];
    return happening.along.some(gone)
      ? [{ ...happening, along: happening.along.filter((entry) => !gone(entry)) }]
      : [happening];
  });
  const same = left.length === listing.length && left.every((entry, at) => entry === listing[at]);
  return same ? listing : left;
}

const isAt = (whereId: string) => (entry: feed.Activity) => entry.where?.id === whereId;
const isBy = (userId: string) => (entry: feed.Activity) => entry.actor?.id === userId;

/** One thing is no longer on this viewer's map: taken off, deleted, or not for them any more. */
export function drop(listing: Listing, whereId: string): Listing {
  return without(listing, isAt(whereId));
}

/** Nothing of this person is on this viewer's map any more. */
export function dropPerson(listing: Listing, userId: string): Listing {
  return without(listing, isBy(userId));
}

// Below: the same in everything an app holds. Reads in flight are changed too (`pushToAll`), so
// an answer made before does not bring a thing back.

function change(queryClient: QueryClient, update: (listing: Listing) => Listing): void {
  pushToAll<Listing>(queryClient, mapKeys.happenings, update);
  pushToAll<HappeningDay>(queryClient, mapKeys.happeningDays, (day) => {
    const happenings = update(day.happenings);
    return happenings === day.happenings ? day : { ...day, happenings };
  });
}

/** The entries `gone` picks leave every listing and every reel. */
function dropEntries(queryClient: QueryClient, gone: (entry: feed.Activity) => boolean): void {
  change(queryClient, (listing) => without(listing, gone));
  pushToAll<feed.MapStoryReel>(queryClient, mapKeys.storyReels, (reel) => {
    const items = reel.items.filter(({ activity }) => !(activity && gone(activity)));
    return items.length === reel.items.length ? reel : { ...reel, items };
  });
}

/**
 * {@link drop} everywhere, in what holds the thing itself too. `goneReadNumber`: which reading found
 * it gone; without one it goes whenever it was read.
 */
export function dropHappening(
  queryClient: QueryClient,
  whereId: string,
  goneReadNumber = 0n,
): void {
  if (!whereId) return;
  const goes = goneFor(goneReadNumber);
  const gone = ({ where }: { where?: common.Where }) =>
    where?.id === whereId && goes(where.readNumber);
  dropEntries(queryClient, gone);
  dropMomentPlaces(queryClient, gone);
  dropVlogPlaces(queryClient, gone);
  dropWhere(queryClient, whereId, goes);
}

/** {@link dropPerson} everywhere, and the places in their moments and vlogs; `goneReadNumber` as in {@link dropHappening}. */
export function dropHappeningsOf(
  queryClient: QueryClient,
  userId: string,
  goneReadNumber = 0n,
): void {
  if (!userId) return;
  const goes = goneFor(goneReadNumber);
  const theirs = isBy(userId);
  dropEntries(queryClient, (entry) => theirs(entry) && goes(entry.where?.readNumber ?? 0n));
  const gone = ({ author, where }: moments.Moment | moments.Vlog) =>
    author?.id === userId && goes(where?.readNumber ?? 0n);
  dropMomentPlaces(queryClient, gone);
  dropVlogPlaces(queryClient, gone);
}

/** A thing is deleted, as its own feature says (a story): where it happened goes with it. */
export function dropSubject(queryClient: QueryClient, subjectId: string): void {
  if (!subjectId) return;
  dropEntries(queryClient, (entry) => entry.subject?.id === subjectId);
}

/**
 * The tray only counts what each reel holds, so it is asked who is left in it.
 * One without anybody is left alone: it has nobody to lose, and a row that
 * appears because something left would push down what is on the screen.
 */
async function rereadTray(queryClient: QueryClient): Promise<void> {
  const tray = queryClient.getQueryData<feed.GetMapStoryTrayResponse>(mapKeys.storyTray);
  if (tray?.entries.length) await reread(queryClient, [mapKeys.storyTray]);
}

/** A drop was left, or somebody opened it: its sheet and who opened it are asked for again. */
function rereadDrop(queryClient: QueryClient, subject: common.SubjectRef | undefined): void {
  if (subject?.type === common.SubjectType.DROP)
    void reread(queryClient, [mapKeys.drop(subject.id)]);
}

/**
 * What a pushed `FeedEvent` changes on the map, for both apps. An ID nothing
 * here has is ignored. An event may be lost: the apps also read again when they
 * come to the front, on every Welcome, and when the people seen on the map
 * change (`pinnedChanged`). Two pushes, or a push and an answer, may arrive in another order than
 * they were read in: the reading's number says which is the newer.
 */
export function applyFeedEvent(
  queryClient: QueryClient,
  { event, goneReadNumber }: Pick<feed.FeedEvent, "event" | "goneReadNumber">,
): void {
  switch (event.case) {
    case "happened": {
      const { value } = event;
      if (goneSince(queryClient, value)) break;
      change(queryClient, (listing) => withHappened(listing, value));
      rereadDrop(queryClient, value.activity?.subject);
      break;
    }
    case "goneWhereId":
      rememberGone(queryClient, event.value, goneReadNumber);
      dropHappening(queryClient, event.value, goneReadNumber);
      void reread(queryClient, [mapKeys.drops]);
      void rereadTray(queryClient);
      break;
    case "goneUserId":
      rememberGone(queryClient, event.value, goneReadNumber);
      dropHappeningsOf(queryClient, event.value, goneReadNumber);
      // Some of it may still be theirs to see: a place the person named.
      void reread(queryClient, [
        ...HAPPENING_KEYS,
        mapKeys.drops,
        momentKeys.friends,
        momentKeys.moments,
        vlogKeys.friends,
        vlogKeys.groupLists,
        vlogKeys.vlogs,
      ]);
      void rereadWheres(queryClient);
      void rereadTray(queryClient);
      break;
    default:
      break;
  }
}

/** Who is seen changed: the server is asked again so soon after, for all who changed by then. */
const PINNED_WAIT_MS = 2_000;
/** But not more often than this, with many friends coming and going. */
const PINNED_GAP_MS = 15_000;

/**
 * Reads again what goes by who is seen on the map, when that changed
 * (`pinnedChanged`): the server gives somebody's things again when they are
 * back, and what was taken away meanwhile is gone.
 */
export function pinnedReader(queryClient: QueryClient): { changed(): void; stop(): void } {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let readAt = Number.NEGATIVE_INFINITY;
  return {
    changed() {
      timer ??= setTimeout(
        () => {
          timer = undefined;
          readAt = Date.now();
          void reread(queryClient, HAPPENING_KEYS);
        },
        Math.max(PINNED_WAIT_MS, readAt + PINNED_GAP_MS - Date.now()),
      );
    },
    stop() {
      clearTimeout(timer);
      timer = undefined;
    },
  };
}

/** Takes one of the viewer's own things off everybody's map; the thing itself stays. */
export async function takeOffMap(
  queryClient: QueryClient,
  client: ClientSource<typeof geo.WhereService>,
  whereId: string,
): Promise<void> {
  await client().removeWhere({ target: { case: "whereId", value: whereId } });
  dropHappening(queryClient, whereId);
}
