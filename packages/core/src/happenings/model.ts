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
  startedAt: number;
  /** When it was over, if it was; a planned thing may lie ahead. */
  endedAt?: number;
  /** Planned for a day, not for a time of it. */
  allDay?: boolean;
  /** The path in the product it opens; empty for what has no page and plays in its person's reel. */
  path: string;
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
 * How long each kind stays after it began. What ends by itself (a stream, a
 * call, a plan) stays until its end; the rest fades from the map while it
 * remains where it always was in the product.
 */
export const STAYS_MS: Record<HappeningKind, number> = {
  live: Number.POSITIVE_INFINITY,
  together: Number.POSITIVE_INFINITY,
  plan: Number.POSITIVE_INFINITY,
  story: 24 * HOUR,
  post: 6 * HOUR,
  other: 3 * HOUR,
};
/** What was posted at a place stays there longer: the place is what is looked at. */
export const PLACE_STAYS_MS = 48 * HOUR;
/** A plan or an event stands on the map this long before it begins. */
export const AHEAD_MS = 72 * HOUR;
/** Younger than this, a thing that comes onto the layer pops; older, it is simply there. */
export const FRESH_MS = 10 * MINUTE;

function stays(happening: Happening): number {
  const kind = STAYS_MS[happening.kind];
  return happening.at === "pin" ? kind : Math.max(kind, PLACE_STAYS_MS);
}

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

/** A person's part of the layer, as of the moment they were last seen. */
interface Part {
  /** The time on the pin it goes by: another one is another sight of them. */
  recordedAt: number;
  /** That time, or when the pin came if the device's clock runs ahead of it. */
  seenAt: number;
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
  /** IDs that leave at once: watched by the viewer, or taken back by whoever made them. */
  withdrawn?: ReadonlySet<string>;
  /** The calls and rooms the viewer is in; `together` with anyone ends when they leave. */
  viewerRooms?: ReadonlySet<string>;
}

/**
 * The layer's next state.
 *
 * **A person's part of the layer is what they did up to the last moment the
 * server showed where they are.** Freezing a pin is never told to the viewer:
 * a frozen pin is a pin that stops being renewed. So a thing appears once a
 * position recorded at or after its beginning has arrived, and it changes or
 * ends with the next position, not before. A friend who froze their pin looks
 * the same whatever they do; one who shares gets their next position within
 * seconds while moving, within minutes on the spot.
 *
 * Whoever is not seen precisely any more (blurred, paused, stale, removed,
 * unfriended) has nothing on the layer from that moment on, and nothing is
 * remembered for when they come back.
 */
export function nextLayer(previous: LayerState, input: LayerInput): LayerState {
  const { viewerId, now, friendIds, pins, happenings, withdrawn, viewerRooms } = input;
  if (!happenings) return NO_HAPPENINGS;
  const known = previous.viewerId === viewerId ? previous.people : {};
  const people: Record<string, Part> = {};
  const shown: Happening[] = [];

  const byPerson = new Map<string, Happening[]>();
  for (const happening of happenings) {
    const id = happening.user?.id;
    if (!id || id === viewerId) {
      if (!withdrawn?.has(happening.id) && runs(happening, now)) shown.push(happening);
      continue;
    }
    const theirs = byPerson.get(id);
    if (theirs) theirs.push(happening);
    else byPerson.set(id, [happening]);
  }

  for (const id of friendIds) {
    const sight = sightOf(pins[id], now);
    if (!sight) continue;
    // As of the last sight: begun by then, and not over by then.
    const things = new Map<string, Happening>();
    const same = known[id]?.recordedAt === sight.seenAt ? known[id] : undefined;
    // A clock that runs ahead must not vouch for what comes after a pin froze.
    const seenAt = same ? same.seenAt : Math.min(sight.seenAt, now);
    for (const thing of same?.things ?? []) things.set(thing.id, thing);
    for (const thing of byPerson.get(id) ?? []) {
      if (thing.startedAt > seenAt || things.has(thing.id)) continue;
      const over = thing.endedAt !== undefined && thing.endedAt <= seenAt;
      if (over) continue;
      // An end after the last sight is not known here yet.
      things.set(thing.id, { ...thing, endedAt: undefined });
    }
    for (const thing of withdrawn ?? []) things.delete(thing);
    const theirs = [...things.values()].filter(
      (thing) => runs(thing, now) && (!thing.room || viewerRooms?.has(thing.room)),
    );
    people[id] = { recordedAt: sight.seenAt, seenAt, things: theirs };
    shown.push(...theirs);
  }
  return { viewerId, people, shown: shown.sort(byUrgency) };
}

function runs(happening: Happening, now: number): boolean {
  if (happening.endedAt !== undefined && happening.endedAt <= now) return false;
  if (happening.startedAt - now > AHEAD_MS) return false;
  return now - happening.startedAt < stays(happening);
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
 * they did before is simply there, not played again.
 */
export function arrivals(previous: LayerState, next: LayerState, now: number): Happening[] {
  if (previous.viewerId !== next.viewerId) return [];
  const before = new Set(previous.shown.map((happening) => happening.id));
  return next.shown.filter(
    ({ id, user, startedAt }) =>
      !before.has(id) &&
      now - startedAt < FRESH_MS &&
      (!user || user.id === next.viewerId || Boolean(previous.people[user.id])),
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
