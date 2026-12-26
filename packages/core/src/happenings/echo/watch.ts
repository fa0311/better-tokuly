import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { type QueryClient, QueryObserver } from "@tanstack/query-core";
import type { feed } from "@tokuly/api";
import { distanceMeters } from "../../format";
import { zonedDate } from "../../format/zoned";
import { mapKeys } from "../../map/keys";
import { type ClientSource, journal } from "../../query";
import { dropHappening, type Listing } from "../listing";
import type { Point } from "../model";
import {
  ECHO_REACH_METERS,
  type Echo,
  type EchoMemory,
  type EchoSpan,
  echoArea,
  echoCell,
  echoedEnough,
  echoesAt,
  echoSpans,
  entryAt,
  nextEchoAt,
  withEchoed,
} from "./model";
import { ECHO_LASTS_MS } from "./place";

/** One request after the other, with this between them. */
export const ECHO_ASK_GAP_MS = 3_000;
/** Whoever crosses the ground faster than on foot asks for a new cell this often at most. */
export const ECHO_CELL_GAP_MS = 60_000;
/** After one that failed. */
const FAILED_WAIT_MS = 60_000;
const PAGE = 100;
/** What was read is held for the day, for which it is not asked again. */
const HELD_MS = 24 * 60 * 60_000;

type Happenings = ClientSource<typeof feed.HappeningService>;

export interface EchoSight {
  viewerId: string;
  friendIds: ReadonlySet<string>;
  /** The account's time zone: whose days come again. */
  zone: string;
  /** Where this device is; `null` while it does not share that with the server. */
  at: Point | null;
  /** Where the server last took this device to be (`Delivery.at`): all it is asked about. */
  told: Point | null;
  /** Something else is on the screen, or the map is calm: nothing is asked, and nothing shows. */
  quiet: boolean;
}

export interface EchoWatchOptions {
  queryClient: QueryClient;
  client: Happenings;
  now(): number;
  /** What echoed on this device, as the app keeps it. */
  memory: { read(): EchoMemory; write(memory: EchoMemory): void };
  /** This may stand on the map now (the app says when it does: `drawn`); `null`: nothing any more. */
  changed(echo: Echo | null): void;
}

export interface EchoWatch {
  see(sight: EchoSight): void;
  /** The echo stands on the map: from now on its time runs, and it had its turn. */
  drawn(id: string): void;
  stop(): void;
}

const cellKey = (cell: string, day: string, span: EchoSpan) =>
  mapKeys.happeningsIn(`echoes:${cell}:${day}:${span.name}`);

/** What was here in one piece of the past, read once, whatever reads the map again. All of it is taken off by the feed's events (`../listing`), as the map's. */
const cellQuery = (client: Happenings, cell: string, day: string, span: EchoSpan) => {
  const { south, west, north, east } = echoArea(cell);
  return {
    queryKey: cellKey(cell, day, span),
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<Listing> => {
      const answer = await client().listHappenings(
        {
          bounds: { southWest: { lat: south, lng: west }, northEast: { lat: north, lng: east } },
          from: timestampFromMs(span.from),
          to: timestampFromMs(span.to),
          page: { limit: PAGE },
        },
        { signal },
      );
      return answer.happenings;
    },
    persister: journal,
    staleTime: "static" as const,
    gcTime: HELD_MS,
    retry: false,
  };
};

/**
 * The one thing, asked for by its place right before it shows: an event that took it away meanwhile
 * may have been lost, and the read is the truth. While it stands it is read again as the map is.
 */
const oneQuery = (client: Happenings, whereId: string) => ({
  queryKey: mapKeys.happeningsIn(`echo:${whereId}`),
  queryFn: async ({ signal }: { signal: AbortSignal }): Promise<Listing> =>
    (await client().listHappenings({ whereId }, { signal })).happenings,
  persister: journal,
  staleTime: 0,
  gcTime: 0,
  retry: false,
});

/**
 * Finds what echoes where the viewer is, for both apps: asks the server for the ground around them,
 * once a cell and day for as long as the app runs, and offers one thing at a time. Which cells were
 * asked is not written down on the device: that would be a record of where its owner was.
 */
export function echoWatch(options: EchoWatchOptions): EchoWatch {
  const { queryClient, client, now, memory, changed } = options;
  let sight: EchoSight | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let wakeAt = Number.POSITIVE_INFINITY;

  let asking = false;
  let askAfter = 0;
  /** After a request that failed nothing is asked before this. */
  let restsUntil = 0;
  let cell = "";
  let cellAt = Number.NEGATIVE_INFINITY;

  let offered: { id: string; whereId: string; echo: Echo | null; since: number | null } | null =
    null;
  let unwatch = () => {};

  const wake = (at: number) => {
    wakeAt = Math.min(wakeAt, at);
  };
  const step = () => {
    clearTimeout(timer);
    wakeAt = Number.POSITIVE_INFINITY;
    look();
    if (wakeAt < Number.POSITIVE_INFINITY) timer = setTimeout(step, Math.max(0, wakeAt - now()));
  };

  const withdraw = () => {
    unwatch();
    unwatch = () => {};
    const had = offered?.echo;
    offered = null;
    if (had) changed(null);
  };

  const look = () => {
    if (!sight || sight.quiet || !sight.at || !sight.told) return withdraw();
    const { at, told, viewerId, friendIds, zone } = sight;
    if (offered) {
      const over = offered.since !== null && now() - offered.since >= ECHO_LASTS_MS;
      const spot = offered.echo?.thing.at;
      const passed =
        offered.since === null &&
        spot !== undefined &&
        spot !== "pin" &&
        distanceMeters(at, spot) > ECHO_REACH_METERS;
      if (!over && !passed) {
        if (offered.since !== null) wake(offered.since + ECHO_LASTS_MS);
        return;
      }
      withdraw();
    }
    const echoed = memory.read();
    if (echoedEnough(echoed, now(), zone)) return;
    if (now() < restsUntil) return wake(restsUntil);
    ask(told, zone);
    const next = nextEchoAt(echoed);
    if (now() < next) return wake(next);
    const [best] = echoesAt({
      listing: heldNear(at, zone),
      viewerId,
      friendIds,
      at,
      now: now(),
      zone,
      memory: echoed,
    });
    if (best?.thing.where) offer(best.thing.id, best.thing.where.id);
  };

  const held = (of: string, zone: string, span: EchoSpan) =>
    queryClient.getQueryData<Listing>(cellKey(of, zonedDate(now(), zone), span));

  /** What was read of the ground the viewer is on, and of what is next to it. */
  const heldNear = (at: Point, zone: string): Listing => {
    const spans = echoSpans(now(), zone);
    return [...new Set([cell, echoCell(at)])].flatMap((near) =>
      spans.flatMap((span) => held(near, zone, span) ?? []),
    );
  };

  /** Asks for the next piece of the past that was not asked for here today, if it is time. */
  const ask = (told: Point, zone: string) => {
    if (asking) return;
    const here = echoCell(told);
    const span = echoSpans(now(), zone).find((each) => held(here, zone, each) === undefined);
    if (!span) return;
    const from = Math.max(askAfter, here === cell ? 0 : cellAt + ECHO_CELL_GAP_MS);
    if (now() < from) return wake(from);
    if (here !== cell) {
      cell = here;
      cellAt = now();
    }
    asking = true;
    void queryClient
      .fetchQuery(cellQuery(client, here, zonedDate(now(), zone), span))
      .then(
        () => {
          askAfter = now() + ECHO_ASK_GAP_MS;
        },
        () => {
          restsUntil = now() + FAILED_WAIT_MS;
        },
      )
      .then(() => {
        asking = false;
        if (sight) step();
      });
  };

  const offer = (id: string, whereId: string) => {
    offered = { id, whereId, echo: null, since: null };
    const observer = new QueryObserver<Listing>(queryClient, {
      ...oneQuery(client, whereId),
      refetchOnMount: "always",
    });
    unwatch = observer.subscribe((answer) => {
      if (!sight || offered?.whereId !== whereId) return;
      if (answer.isLoadingError) {
        restsUntil = now() + FAILED_WAIT_MS;
        withdraw();
        return step();
      }
      // Not what an earlier look at it left, before the server said that it is still so.
      if (!answer.data || !answer.isFetchedAfterMount) return;
      const entry = entryAt(answer.data, whereId);
      if (!entry) {
        withdraw();
        // An event about it was lost: it leaves everything the map holds.
        dropHappening(queryClient, whereId);
        return step();
      }
      if (offered.echo || !sight.at) return;
      const { viewerId, friendIds, at, zone } = sight;
      const [echo] = echoesAt({
        listing: [entry],
        viewerId,
        friendIds,
        at,
        now: now(),
        zone,
        memory: {},
      });
      // They walked on meanwhile.
      if (!echo) return withdraw();
      offered.echo = echo;
      changed(echo);
    });
  };

  return {
    see(next) {
      sight = next;
      step();
    },
    drawn(id) {
      if (offered?.echo?.thing.id !== id || offered.since !== null) return;
      offered.since = now();
      memory.write(withEchoed(memory.read(), id, now()));
      step();
    },
    stop() {
      sight = null;
      clearTimeout(timer);
      withdraw();
    },
  };
}
