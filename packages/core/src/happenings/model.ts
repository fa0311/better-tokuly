import type { common, geo } from "@tokuly/api";
import { toMillis } from "@tokuly/api";
import { isBlurred, pinState } from "../map/model";

/**
 * What the layer shows, the most urgent first: a pin shows one of these at a
 * time. An SOS is drawn by the pin itself and silences everything else there.
 */
export const HAPPENING_KINDS = ["live", "together", "plan", "story", "post", "other"] as const;
export type HappeningKind = (typeof HAPPENING_KINDS)[number];

export interface Point {
  lat: number;
  lng: number;
}

/** One thing that happens, drawn on the live map. */
export interface Happening {
  /** Stable for the life of the thing: `live:<stream id>`, `activity:<entry id>`. */
  id: string;
  kind: HappeningKind;
  /**
   * Whose doing it is; the viewer's own are theirs. Unset for something that
   * is nobody's position or doing here: a plan or an event at a venue
   * someone typed in, which follows its own audience.
   */
  user?: common.UserSummary;
  /** Where it is drawn: at the person's pin, or at a point the server gave this viewer. */
  at: "pin" | Point;
  /**
   * Where the server says it happened (`common.v1.Where`): the ID to take it
   * off the map by, and whether that is where its person was or a place it is
   * about. Unset for what is recorded nowhere: a call, a plan's flag.
   */
  where?: { id: string; is: "person" | "place" };
  startedAt: number;
  /** When it was over, if it was; a planned thing may lie ahead. */
  endedAt?: number;
  /** Planned for a day, not for a time of it. */
  allDay?: boolean;
  /** The path in the product it opens; empty for what has no page and plays in its person's reel. */
  path: string;
  /** The ID of the thing itself (the story, the note), where it has one. */
  subjectId?: string;
  /** What it is in one glyph. */
  emoji: string;
  /** Its picture, if it has one that this viewer may see. */
  picture?: string;
  /** Its own words (a title, a summary), for a reader and a screen reader. */
  title: string;
  /** With whom, for `together`: the call or room both are in. */
  room?: string;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/**
 * What was posted stays on the map this long, as the server lists it. What
 * ends by itself (a stream, a call, a plan) stays until its end.
 */
export const STAYS_MS = 48 * HOUR;
/** A story is gone from everywhere after its day. */
export const STORY_LASTS_MS = 24 * HOUR;
const ENDS_BY_ITSELF: ReadonlySet<HappeningKind> = new Set(["live", "together", "plan"]);
/** A plan or an event stands on the map this long before it begins. */
export const AHEAD_MS = 72 * HOUR;
/** Younger than this, a thing that comes onto the layer pops; older, it is simply there. */
export const FRESH_MS = 10 * MINUTE;

/** A person as the viewer sees them right now: where, and as of when. */
export interface Sight extends Point {
  /** When the shown position was recorded: the last moment the viewer is known to see them. */
  seenAt: number;
}

/**
 * Whether, and as of when, the viewer sees this person precisely. `null` for
 * a pin that is blurred, paused, old or not there: nothing of theirs is drawn.
 */
export function sightOf(location: geo.FriendLocation | undefined, now: number): Sight | null {
  if (!location?.position || isBlurred(location) || pinState(location, now) !== "live") return null;
  return {
    lat: location.position.lat,
    lng: location.position.lng,
    seenAt: toMillis(location.recordedAt),
  };
}

/** A person seen on the map, as of the moment they were last seen. */
interface Part {
  /** The time on the pin it goes by: another one is another sight of them. */
  recordedAt: number;
  /** That time, or when the pin came if the device's clock runs ahead of it. */
  seenAt: number;
  /** Since when they are on the layer without a break. */
  since: number;
  /** What of theirs no server vouches for, as of then. */
  things: readonly Happening[];
}

export interface LayerState {
  /** The viewer it was made for. */
  viewerId: string;
  /** Everyone the viewer sees precisely now, those who did nothing included. */
  people: Readonly<Record<string, Part>>;
  /** Everything on the layer now, in a stable order. */
  shown: readonly Happening[];
}

export const NO_HAPPENINGS: LayerState = { viewerId: "", people: {}, shown: [] };

export interface LayerInput {
  viewerId: string;
  now: number;
  /** The viewer's friends; a pin of anyone else brings nothing. */
  friendIds: ReadonlySet<string>;
  pins: Readonly<Record<string, geo.FriendLocation>>;
  /**
   * Everything the sources know of now, from every feature; `undefined` until
   * all of them have answered once. Nothing is on the layer before that, so
   * that what was there already is a first look and does not pop.
   */
  happenings: readonly Happening[] | undefined;
  /** The calls and rooms the viewer is in; `together` with anyone ends when they leave. */
  viewerRooms?: ReadonlySet<string>;
}

/**
 * The layer's next state.
 *
 * **Who may see where something happened is the server's word**: it gives a
 * friend's position (`where.is` = `person`) only to who sees that friend
 * precisely and live, now and when it happened. Such a thing is on the layer
 * as soon as the server told of it. It leaves with the pin all the same, in
 * the same moment and before the server is asked again: whoever is not seen
 * precisely any more (blurred, paused, stale, removed, unfriended) has
 * nothing of theirs on the layer. A place a thing is about says nothing of
 * where its person is, and stays while they are friends.
 *
 * **What the server gives without a place is drawn at the pin, so the pin
 * vouches for it** (who is in a call with the viewer): it is as of the last
 * moment the server showed where they are, appears once a position recorded
 * at or after its beginning has arrived, and changes or ends with the next
 * one. Freezing a pin is never told to the viewer, and must not show here
 * either: a frozen pin is one that stops being renewed.
 */
export function nextLayer(previous: LayerState, input: LayerInput): LayerState {
  const { viewerId, now, friendIds, pins, happenings, viewerRooms } = input;
  if (!happenings) return NO_HAPPENINGS;
  const known = previous.viewerId === viewerId ? previous.people : {};
  const people: Record<string, Part> = {};
  const shown: Happening[] = [];

  const byPerson = new Map<string, Happening[]>();
  for (const happening of happenings) {
    const id = happening.user?.id;
    if (!id || id === viewerId) {
      if (runs(happening, now)) shown.push(happening);
      continue;
    }
    const theirs = byPerson.get(id);
    if (theirs) theirs.push(happening);
    else byPerson.set(id, [happening]);
  }

  for (const id of friendIds) {
    const theirs = byPerson.get(id) ?? [];
    const listed = theirs.filter((thing) => runs(thing, now));
    shown.push(...listed.filter(({ where }) => where?.is === "place"));
    const sight = sightOf(pins[id], now);
    if (!sight) continue;
    shown.push(...listed.filter(({ where }) => where?.is === "person"));

    // As of the last sight: begun by then, and not over by then.
    const things = new Map<string, Happening>();
    const same = known[id]?.recordedAt === sight.seenAt ? known[id] : undefined;
    // A clock that runs ahead must not vouch for what comes after a pin froze.
    const seenAt = same ? same.seenAt : Math.min(sight.seenAt, now);
    for (const thing of same?.things ?? []) things.set(thing.id, thing);
    for (const thing of theirs) {
      if (thing.where || thing.startedAt > seenAt || things.has(thing.id)) continue;
      const over = thing.endedAt !== undefined && thing.endedAt <= seenAt;
      if (over) continue;
      // An end after the last sight is not known here yet.
      things.set(thing.id, { ...thing, endedAt: undefined });
    }
    const vouched = [...things.values()].filter(
      (thing) => runs(thing, now) && (!thing.room || viewerRooms?.has(thing.room)),
    );
    const since = known[id]?.since ?? now;
    people[id] = { recordedAt: sight.seenAt, seenAt, since, things: vouched };
    shown.push(...vouched);
  }
  return { viewerId, people, shown: shown.sort(byUrgency) };
}

/**
 * Whether somebody came onto the map or left it: what the server gives of
 * them changed with it, and nothing says so. The layer itself does not wait.
 */
export function sightsChanged(previous: LayerState, next: LayerState): boolean {
  if (previous.viewerId !== next.viewerId) return false;
  const before = Object.keys(previous.people);
  return before.length !== Object.keys(next.people).length || before.some((id) => !next.people[id]);
}

/** Whether the viewer may take this off the map: it is theirs, and the server keeps where it happened. */
export function mayTakeOff({ user, where }: Happening, viewerId: string): boolean {
  return where !== undefined && user?.id === viewerId;
}

function runs(happening: Happening, now: number): boolean {
  if (happening.endedAt !== undefined && happening.endedAt <= now) return false;
  if (happening.startedAt - now > AHEAD_MS) return false;
  return ENDS_BY_ITSELF.has(happening.kind) || now - happening.startedAt < STAYS_MS;
}

/** The most urgent kind first, then the newest, of plans the soonest; equal ones by ID, so the order never flickers. */
export function byUrgency(a: Happening, b: Happening): number {
  return (
    HAPPENING_KINDS.indexOf(a.kind) - HAPPENING_KINDS.indexOf(b.kind) ||
    (a.kind === "plan" ? a.startedAt - b.startedAt : b.startedAt - a.startedAt) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}

/**
 * What just came onto the layer and is young enough to pop. The first look at
 * a map pops nothing, and neither does a person who comes (back) onto it: what
 * they did before is simply there, not played again, whenever the server's
 * list brings it.
 */
export function arrivals(previous: LayerState, next: LayerState, now: number): Happening[] {
  if (previous.viewerId !== next.viewerId) return [];
  const before = new Set(previous.shown.map((happening) => happening.id));
  return next.shown.filter(
    ({ id, user, where, startedAt }) =>
      !before.has(id) &&
      now - startedAt < FRESH_MS &&
      (!user ||
        user.id === next.viewerId ||
        where?.is === "place" ||
        startedAt >= (previous.people[user.id]?.since ?? Number.POSITIVE_INFINITY)),
  );
}

/** The people in one room or call with the viewer whose pins are joined by a line, by room. */
export function gatheredRooms(shown: readonly Happening[]): Map<string, string[]> {
  const rooms = new Map<string, string[]>();
  for (const { kind, room, user } of shown) {
    if (kind !== "together" || !room || !user) continue;
    const people = rooms.get(room) ?? [];
    if (!people.includes(user.id)) rooms.set(room, [...people, user.id]);
  }
  return rooms;
}

/** How long until a planned thing begins, in the one unit that says it. */
export function countdown(
  { startedAt, allDay }: Pick<Happening, "startedAt" | "allDay">,
  now: number,
): { unit: "now" | "today" | "minutes" | "hours" | "days"; count: number } {
  const left = startedAt - now;
  if (allDay)
    return left <= 0
      ? { unit: "today", count: 0 }
      : { unit: "days", count: Math.ceil(left / (24 * HOUR)) };
  if (left <= 0) return { unit: "now", count: 0 };
  if (left <= HOUR) return { unit: "minutes", count: Math.ceil(left / MINUTE) };
  if (left < 36 * HOUR) return { unit: "hours", count: Math.round(left / HOUR) };
  return { unit: "days", count: Math.round(left / (24 * HOUR)) };
}

/**
 * Something that flies from one person to another: a gift, a bump of two
 * friends. `by` are the people whose doing it is.
 */
export interface Flight {
  id: string;
  kind: "gift" | "bump";
  from: string;
  to: string;
  by: readonly string[];
  /** When it happened: a position since then confirms its people. */
  at: number;
  /** When this device was told of it. A busy phone hears late, and the positions come after. */
  heardAt: number;
}

/** Who is on the layer, and as of when: what a flight goes by, as everything else on it. */
export interface FlightInput extends Pick<LayerState, "viewerId" | "people"> {
  now: number;
}

/** How long a flight waits, once heard of, for the position that confirms its people before it flies without. */
export const FLIGHT_WAITS_MS = 6_000;

/**
 * Where a flight starts and lands. An end is `null` when that person has no
 * place on this map (the flight then comes from, or leaves over, the edge):
 * they are not seen precisely, or it is their doing and no position since
 * confirms it. While that position may still come the answer is `"wait"`.
 */
export function flightEnds(
  flight: Pick<Flight, "from" | "to" | "by" | "at" | "heardAt">,
  input: FlightInput,
): "wait" | { from: string | null; to: string | null } {
  const end = (id: string): string | null | "wait" => {
    if (id === input.viewerId) return id;
    const part = input.people[id];
    if (!part) return null;
    if (!flight.by.includes(id) || part.seenAt >= flight.at) return id;
    return input.now - flight.heardAt < FLIGHT_WAITS_MS ? "wait" : null;
  };
  const from = end(flight.from);
  const to = end(flight.to);
  return from === "wait" || to === "wait" ? "wait" : { from, to };
}

/**
 * What of the flights waiting takes off now, and what waits on. A gift is
 * between the viewer and one other, whom the viewer knows of from the gift
 * itself: with nobody to see it comes from the edge. A bump of two friends is
 * told only when both are seen to have been there; with one of them frozen or
 * hidden it is as if it had not happened.
 */
export function takeOff<T extends Flight>(
  waiting: readonly T[],
  input: FlightInput,
): { off: { flight: T; from: string | null; to: string | null }[]; waiting: T[] } {
  const off: { flight: T; from: string | null; to: string | null }[] = [];
  const still: T[] = [];
  for (const flight of waiting) {
    const ends = flightEnds(flight, input);
    if (ends === "wait") still.push(flight);
    else if (flight.kind === "gift" || (ends.from && ends.to)) off.push({ flight, ...ends });
  }
  return { off, waiting: still };
}
