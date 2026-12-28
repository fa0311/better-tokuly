import type { common, feed } from "@tokuly/api";
import { toMillis } from "@tokuly/api";
import { nearestPointOnLine } from "@turf/nearest-point-on-line";
import { distanceMeters } from "../format";
import { dayRange, positionAt, type TrackPoint } from "../history";
import { AROUND_METERS } from "./here";
import type { Listing } from "./listing";
import { byUrgency, type Happening, type Point } from "./model";
import { entryHappening, listedHappenings, type Standing } from "./sources";

/**
 * A day on the map, played again. It is made of what the server gives this
 * viewer now and of nothing else: the day's happenings (`dayQuery`) and, for
 * the viewer alone, the points of their own history. Somebody's pin is there
 * from the first to the last moment of a route the server gave, and at no
 * other time: where they were between two things is not known, and not drawn.
 */

/** How long a whole day takes at normal speed. */
const DAY_PLAYS_MS = 60_000;
const DAY_MS = 24 * 60 * 60_000;
export const REPLAY_SPEEDS = [0.5, 1, 2] as const;
export type ReplaySpeed = (typeof REPLAY_SPEEDS)[number];
/** Without motion a play goes from one moment to the next, each shown this long at normal speed. */
export const STEP_MS = 1_500;
/** Playing begins this long before the first thing of a day, not at an empty midnight. */
const LEAD_MS = 15 * 60_000;
/**
 * Without a point of the viewer's own history for this long, and somewhere else after it, the way
 * between is not known: their pin is not there meanwhile. A phone that lies still is seldom heard.
 */
const GAP_MS = 10 * 60_000;

/** The day as it is played: from midnight to midnight, today until the moment it was opened. */
export interface ReplaySpan {
  from: number;
  to: number;
}

export function replaySpan(date: string, zone: string, now: number): ReplaySpan | null {
  const range = dayRange(date, zone);
  if (!range || range.from.getTime() >= now) return null;
  return { from: range.from.getTime(), to: Math.min(range.to.getTime(), now) };
}

type Fix = Pick<TrackPoint, "lat" | "lng" | "at">;

/** A way somebody went, with when they were where on it. */
export interface ReplayRoute {
  id: string;
  user: common.UserSummary;
  /** In the order of time; at least two. */
  track: readonly Fix[];
}

export interface Replay {
  span: ReplaySpan;
  /** What happened that day, the first first. */
  things: readonly Happening[];
  routes: readonly ReplayRoute[];
  /** The moments at which something changes, with the beginning and the end of the day. */
  marks: readonly number[];
  /** Everywhere something of the day was, to have it in view. */
  points: readonly Point[];
}

export interface ReplayInput {
  span: ReplaySpan;
  now: number;
  listing: Listing;
  standing: Standing;
  /** The viewer's friends; anyone else's things are not theirs to see any more. */
  friendIds: ReadonlySet<string>;
  /** The viewer, with the points of their own day (`historyQueries.route`), when it could be read. */
  own: { user: common.UserSummary; track: readonly TrackPoint[] } | null;
}

export function replayOf({ span, now, listing, standing, friendIds, own }: ReplayInput): Replay {
  const theirs = listing.filter(({ activity }) => {
    const id = activity?.actor?.id;
    return id !== undefined && (id === standing.viewerId || friendIds.has(id));
  });
  const things = theirs
    .flatMap((happening) => thingOf(happening, standing) ?? [])
    .filter(({ startedAt, endedAt }) => {
      const happened = startedAt >= span.from && startedAt < span.to;
      return happened && (endedAt === undefined || endedAt > now);
    })
    .sort((a, b) => a.startedAt - b.startedAt || (a.id < b.id ? -1 : 1));

  const mine = own ? ownRoutes(own.user, own.track) : [];
  const given = theirs.flatMap(({ activity, along }) => {
    // The viewer's own points say more than the recap of their trip.
    if (mine.length > 0 && activity?.actor?.id === own?.user.id) return [];
    return givenRoute(activity, along, listing) ?? [];
  });
  const routes = [...mine, ...given].filter(
    ({ track }) => startOf(track) < span.to && endOf(track) > span.from,
  );
  return dayOf(span, things, routes);
}

/**
 * The viewer's own day by itself, as its page plays it: the way they went, whole, and the moments
 * they came to a place (`arrivals`), at which a play without motion stands still.
 */
export function ownReplay({
  span,
  user,
  track,
  arrivals,
}: {
  span: ReplaySpan;
  user: common.UserSummary;
  track: readonly TrackPoint[];
  arrivals: readonly number[];
}): Replay {
  return dayOf(span, [], track.length > 1 ? [{ id: "own", user, track }] : [], arrivals);
}

function dayOf(
  span: ReplaySpan,
  things: readonly Happening[],
  routes: readonly ReplayRoute[],
  arrivals: readonly number[] = [],
): Replay {
  const moments = [
    ...arrivals,
    ...things.map(({ startedAt }) => startedAt),
    ...routes.flatMap(({ track }) => [startOf(track), endOf(track)]),
  ].filter((at) => at > span.from && at < span.to);
  const marks = [...new Set([span.from, ...moments, span.to])].sort((a, b) => a - b);
  const points = [
    ...things.flatMap(({ at }) => (at === "pin" ? [] : [at])),
    ...routes.flatMap(({ track }) => track.map(({ lat, lng }) => ({ lat, lng }))),
  ];
  return { span, things, routes, marks, points };
}

const startOf = (track: readonly Fix[]) => track[0]?.at ?? 0;
const endOf = (track: readonly Fix[]) => track.at(-1)?.at ?? 0;

/** An entry as it was that day: a stream is where it began, not at a pin of now. */
function thingOf(happening: feed.Happening, standing: Standing): Happening | null {
  const entry = entryHappening(happening.activity);
  if (entry?.kind === "live")
    return { ...entry, kind: "other", called: happening.activity?.kindLabel || undefined };
  return listedHappenings([happening], standing)[0] ?? null;
}

/**
 * The route the server gave with an entry. It says when the way began and ended; what its person
 * posted on it says when they were there, and between two such moments they went evenly.
 */
function givenRoute(
  activity: feed.Activity | undefined,
  along: readonly feed.Activity[],
  listing: Listing,
): ReplayRoute | null {
  const { actor, where } = activity ?? {};
  const route = where?.route;
  const [from, to] = [toMillis(route?.startedAt), toMillis(route?.endedAt)];
  if (!activity || !actor || !route || route.points.length < 2 || !from || to <= from) return null;
  // Of a long trip only the first things come with it; the others are entries of their own.
  const posted = [...along, ...listing.flatMap((other) => other.activity ?? [])].flatMap((entry) =>
    entry.id !== activity.id && entry.actor?.id === actor.id && entry.where?.point
      ? [{ point: entry.where.point, at: toMillis(entry.where.at ?? entry.occurredAt) }]
      : [],
  );
  return { id: activity.id, user: actor, track: timed(route.points, from, to, posted) };
}

/** A moment of a way: how far along it, and when. */
interface Knot extends Point {
  along: number;
  at: number;
}

function timed(
  points: readonly Point[],
  from: number,
  to: number,
  posted: readonly { point: Point; at: number }[],
): Fix[] {
  let total = 0;
  const way = points.map(({ lat, lng }, index) => {
    const before = points[index - 1];
    if (before) total += distanceMeters(before, { lat, lng });
    return { lat, lng, along: total };
  });
  const [first, last] = [way[0], way.at(-1)] as [(typeof way)[number], (typeof way)[number]];
  const line = {
    type: "LineString" as const,
    coordinates: points.map(({ lng, lat }) => [lng, lat]),
  };
  const knots: Knot[] = [{ ...first, at: from }];
  for (const { point, at } of [...posted].sort((a, b) => a.at - b.at)) {
    const previous = knots.at(-1) as Knot;
    if (at <= previous.at || at >= to) continue;
    const { geometry, properties } = nearestPointOnLine(line, [point.lng, point.lat], {
      units: "meters",
    });
    // Off the way, or on a piece of it they were past already (a way crosses itself): no help.
    if (properties.pointDistance > AROUND_METERS || properties.totalDistance < previous.along)
      continue;
    const [lng, lat] = geometry.coordinates as [number, number];
    knots.push({ lat, lng, along: Math.min(properties.totalDistance, total), at });
  }
  knots.push({ ...last, at: to });
  const between = way.slice(1, -1).map(({ lat, lng, along }) => {
    const next = Math.max(
      1,
      knots.findIndex((knot) => knot.along >= along),
    );
    const [a, b] = [knots[next - 1], knots[next]] as [Knot, Knot];
    const share = b.along === a.along ? 0 : (along - a.along) / (b.along - a.along);
    return { lat, lng, along, at: a.at + (b.at - a.at) * share };
  });
  return [...knots, ...between]
    .sort((a, b) => a.at - b.at || a.along - b.along)
    .map(({ lat, lng, at }) => ({ lat, lng, at }));
}

/** The viewer's own day, in pieces where their phone was not heard and they went somewhere else. */
function ownRoutes(user: common.UserSummary, track: readonly TrackPoint[]): ReplayRoute[] {
  const pieces: TrackPoint[][] = [];
  for (const point of track) {
    const piece = pieces.at(-1);
    const before = piece?.at(-1);
    if (
      piece &&
      before &&
      (point.at - before.at <= GAP_MS || distanceMeters(before, point) <= AROUND_METERS)
    )
      piece.push(point);
    else pieces.push([point]);
  }
  return pieces
    .filter((piece) => piece.length > 1)
    .map((piece) => ({ id: `own:${startOf(piece)}`, user, track: piece }));
}

/** Somebody on their way at a moment of the day. */
export interface Traveller extends Point {
  user: common.UserSummary;
  route: ReplayRoute;
}

/** What stands on the map at a moment of the day. */
export interface ReplayMoment {
  /** The day it is a moment of. */
  of: Replay;
  /** How many of the day's things had happened. */
  count: number;
  /** Those, in the layer's order (`layOut` takes them as the live map's). */
  shown: readonly Happening[];
  /** One pin a person: of two ways at once the one begun later. */
  travellers: readonly Traveller[];
}

/** What stands on the map at `at`. With the moment `before`, what did not change is the same object. */
export function replayAt(replay: Replay, at: number, before?: ReplayMoment): ReplayMoment {
  const next = replay.things.findIndex(({ startedAt }) => startedAt > at);
  const count = next < 0 ? replay.things.length : next;
  const shown =
    before?.of === replay && before.count === count
      ? before.shown
      : replay.things.slice(0, count).sort(byUrgency);
  const byPerson = new Map<string, Traveller>();
  for (const route of replay.routes) {
    if (at < startOf(route.track) || at > endOf(route.track)) continue;
    const other = byPerson.get(route.user.id);
    if (other && startOf(other.route.track) >= startOf(route.track)) continue;
    const reached = positionAt(route.track, at);
    if (reached)
      byPerson.set(route.user.id, { user: route.user, route, lat: reached.lat, lng: reached.lng });
  }
  const travellers = [...byPerson.values()].sort((a, b) => (a.user.id < b.user.id ? -1 : 1));
  return { of: replay, count, shown, travellers };
}

/** What happened between two moments of a play: it pops. */
export const popsBetween = ({ things }: Replay, from: number, to: number): Happening[] =>
  things.filter(({ startedAt }) => startedAt > from && startedAt <= to);

/** Where the day is after it played for `elapsed` milliseconds from `at`. */
export const playedFor = (
  { span }: Replay,
  at: number,
  elapsed: number,
  speed: ReplaySpeed,
): number => Math.min(span.to, at + elapsed * speed * (DAY_MS / DAY_PLAYS_MS));

/** Where playing begins from `at`: from the start again at the end, and not in the empty hours before the first thing. */
export function playsFrom({ span, marks }: Replay, at: number): number {
  const from = at >= span.to ? span.from : at;
  const first = marks[1];
  return first === undefined || first >= span.to ? from : Math.max(from, first - LEAD_MS);
}

/** The next moment at which something changes, for a play without motion; the end after the last. */
export const nextMark = ({ span, marks }: Replay, at: number): number =>
  marks.find((mark) => mark > at) ?? span.to;

/** The mark that stands for `at`: the last one reached. */
export function markIndex({ marks }: Replay, at: number): number {
  const next = marks.findIndex((mark) => mark > at);
  return next < 0 ? marks.length - 1 : Math.max(0, next - 1);
}
