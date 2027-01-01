import type { common, geo } from "@tokuly/api";
import { toMillis } from "@tokuly/api";
import type { PostRef } from "../map/address";
import { isBlurred, pinState } from "../map/model";

/**
 * What the layer shows, the most urgent first: a pin shows one of these at a
 * time. An SOS is drawn by the pin itself and silences everything else there.
 */
export const HAPPENING_KINDS = [
  "live",
  // In a call or a room with the viewer; in a room the viewer could enter; ...
  "together",
  "room",
  "plan",
  "story",
  // ...what they listen to, while they do.
  "music",
  "post",
  // Left at a place for friends, until it ends (`../drops`).
  "drop",
  "other",
] as const;
export type HappeningKind = (typeof HAPPENING_KINDS)[number];

export interface Point {
  lat: number;
  lng: number;
}

/** What a flag on the map stands for: a plan. */
export interface FlagSubject {
  kind: "plan";
  id: string;
}

/** The way somebody went, for a trip that is over: from where it began to where it led. */
export interface Way {
  points: readonly Point[];
  startedAt?: number;
  endedAt?: number;
  /** What they posted on it, where they did, the first first. */
  along: readonly Happening[];
}

/** A drop as this viewer has it: `found` once two who know each other have opened it. */
export interface DropSeen {
  id: string;
  state: "sealed" | "opened" | "found";
  /** Of a found one, who the two are, without the viewer. */
  foundBy: readonly common.UserSummary[];
}

/** One thing that happens, drawn on the live map. */
export interface Happening {
  /** Stable for the life of the thing: `live:<stream id>`, `activity:<entry id>`. */
  id: string;
  kind: HappeningKind;
  /** What it is, in the server's words and the viewer's language, where `kind` does not say it. */
  called?: string;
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
  where?: { id: string; is: "person" | "place"; placeId?: string };
  startedAt: number;
  /** When it was over, if it was; a planned thing may lie ahead. */
  endedAt?: number;
  /** Planned for a day, not for a time of it. */
  allDay?: boolean;
  /** The path in the product it opens; empty for what has no page and plays in its person's reel. */
  path: string;
  /** A plan that is not over, as its flag or as what somebody made: nothing has happened there yet. */
  ahead?: true;
  /** The plan or event whose card the map opens for it (`FlagSubject`), with an answer to it. */
  flag?: FlagSubject;
  /** The drop whose sheet the map opens for it. */
  drop?: DropSeen;
  /** The ID of the thing itself (the story, the note, the plan), where it has one. */
  subjectId?: string;
  /** A trip's recap: opened, the map draws it. */
  way?: Way;
  /** Which post it is, for what is one: what can be done with it is the post's. */
  post?: PostRef;
  /** What it is in one glyph. */
  emoji: string;
  /** Its picture, if it has one that this viewer may see. */
  picture?: string;
  /** Its own words (a title, a summary), for a reader and a screen reader. */
  title: string;
  /** The call or room they are in, for `together` and `room`. */
  room?: string;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/**
 * What was posted stays on the map this long, as the server lists it. What
 * ends by itself (a stream, a call, a plan, a drop) stays until its end.
 */
export const STAYS_MS = 48 * HOUR;
/** A story is gone from everywhere after its day. */
export const STORY_LASTS_MS = 24 * HOUR;
const ENDS_BY_ITSELF: ReadonlySet<HappeningKind> = new Set([
  "live",
  "together",
  "room",
  "plan",
  "music",
  "drop",
]);
/** A plan or an event stands on the map this long before it begins. */
export const AHEAD_MS = 72 * HOUR;
/** Younger than this, a thing that comes onto the layer pops; older, it is simply there. */
export const FRESH_MS = 10 * MINUTE;

/** A person as the viewer sees them right now: where, and as of when. */
export interface Sight extends Point {
  /** When the shown position was recorded: the last moment the viewer is known to see them. */
  seenAt: number;
}

/** Whether the viewer has a precise pin of this person, however old: a silent phone is one too. */
function isShown(location: geo.FriendLocation | undefined): boolean {
  return Boolean(location?.position && !isBlurred(location) && !location.sharingPaused);
}

/**
 * Whether, and as of when, the viewer sees this person precisely. `null` for
 * a pin that is blurred, paused, old or not there: it vouches for nothing.
 */
export function sightOf(location: geo.FriendLocation | undefined, now: number): Sight | null {
  if (!location?.position || !isShown(location) || pinState(location, now) !== "live") return null;
  return {
    lat: location.position.lat,
    lng: location.position.lng,
    seenAt: toMillis(location.recordedAt),
  };
}

/** A person seen live on the map, as of the moment they were last seen. */
interface Part {
  /** The time on the pin it goes by: another one is another sight of them. */
  recordedAt: number;
  /** That time, or when the pin came if the device's clock runs ahead of it. */
  seenAt: number;
  /** What of theirs no server vouches for, as of then. */
  things: readonly Happening[];
}

export interface LayerState {
  /** The viewer it was made for. */
  viewerId: string;
  /** Everyone the viewer sees precisely and live now, those who did nothing included. */
  people: Readonly<Record<string, Part>>;
  /** Every friend with a precise pin on the map, a silent one too, and since when without a break. */
  pinned: Readonly<Record<string, number>>;
  /** Everything on the layer now, in a stable order. */
  shown: readonly Happening[];
  /**
   * What was on the layer and is still young enough to pop, and when it began:
   * the server may take all of a person's things away and give some again.
   */
  known: Readonly<Record<string, number>>;
}

export const NO_HAPPENINGS: LayerState = {
  viewerId: "",
  people: {},
  pinned: {},
  shown: [],
  known: {},
};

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
  /**
   * The calls and rooms the viewer is told of now: the ones they are in and the ones they could enter.
   * Who is in any other is on the map no more.
   */
  rooms?: ReadonlySet<string>;
}

/**
 * The layer's next state.
 *
 * **Who may see where something happened is the server's word**, in both
 * directions: what it gives is on the layer as soon as it told of it, and stays
 * until it takes it back (`./listing`), it is over, or they are no longer
 * friends. No pin is asked: a phone that fell silent and a pin that is frozen
 * look the same, and take nothing away.
 *
 * **What the server gives without a place is drawn at the pin, so the pin
 * vouches for it** (who is in a call or a room, what they listen to): it is as of the last
 * moment the server showed where they are, appears once a position recorded
 * at or after its beginning has arrived, and changes or ends with the next
 * one. Freezing a pin is never told to the viewer, and must not show here
 * either: a frozen pin is one that stops being renewed.
 *
 * **A plan stands there once**: as the viewer's own flag while that is on the layer, else as what
 * the server says somebody did (they made it, they were there).
 */
export function nextLayer(previous: LayerState, input: LayerInput): LayerState {
  const { viewerId, now, friendIds, pins, happenings, rooms } = input;
  if (!happenings) return NO_HAPPENINGS;
  const known = previous.viewerId === viewerId ? previous.people : {};
  const people: Record<string, Part> = {};
  const since = previous.viewerId === viewerId ? previous.pinned : {};
  const pinned: Record<string, number> = {};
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
    shown.push(...theirs.filter((thing) => thing.where && runs(thing, now)));
    if (isShown(pins[id])) pinned[id] = since[id] ?? now;
    const sight = sightOf(pins[id], now);
    if (!sight) continue;

    // As of the last sight: begun by then, and not over by then.
    const things = new Map<string, Happening>();
    const same = known[id]?.recordedAt === sight.seenAt ? known[id] : undefined;
    // A clock that runs ahead must not vouch for what comes after a pin froze.
    const seenAt = same ? same.seenAt : Math.min(sight.seenAt, now);
    for (const thing of same?.things ?? []) {
      // Whether the viewer is in the room too is not the friend's doing, and needs no sight of them.
      const { kind } = theirs.find(({ id }) => id === thing.id) ?? thing;
      things.set(thing.id, { ...thing, kind });
    }
    for (const thing of theirs) {
      if (thing.where || thing.startedAt > seenAt || things.has(thing.id)) continue;
      const over = thing.endedAt !== undefined && thing.endedAt <= seenAt;
      if (over) continue;
      // An end after the last sight is not known here yet.
      things.set(thing.id, { ...thing, endedAt: undefined });
    }
    const vouched = [...things.values()].filter(
      (thing) => runs(thing, now) && (!thing.room || rooms?.has(thing.room)),
    );
    people[id] = { recordedAt: sight.seenAt, seenAt, things: vouched };
    shown.push(...vouched);
  }
  const before = previous.viewerId === viewerId ? Object.entries(previous.known) : [];
  const young = [...before, ...shown.map(({ id, startedAt }) => [id, startedAt] as const)].filter(
    ([, startedAt]) => now - startedAt < FRESH_MS,
  );
  return {
    viewerId,
    people,
    pinned,
    shown: withPlansOnce(shown).sort(byUrgency),
    known: Object.fromEntries(young),
  };
}

/** Without what somebody did with a plan whose flag is there. */
function withPlansOnce(shown: readonly Happening[]): Happening[] {
  const flags = new Set(shown.flatMap(({ flag }) => flag?.id ?? []));
  return shown.filter(({ flag, subjectId }) => flag || !subjectId || !flags.has(subjectId));
}

/** Whether the layer draws this post or plan (`Happening.subjectId`) itself, a plan as its flag or not. */
export const isDrawn = (shown: readonly Happening[], id: string): boolean =>
  shown.some(({ subjectId }) => subjectId === id);

/**
 * Whether somebody came onto the map or left it: what the server gives of
 * them may have changed with it, and nothing says that something is there again.
 */
export function pinnedChanged(previous: LayerState, next: LayerState): boolean {
  if (previous.viewerId !== next.viewerId) return false;
  const before = Object.keys(previous.pinned);
  return (
    before.length !== Object.keys(next.pinned).length ||
    before.some((id) => next.pinned[id] === undefined)
  );
}

/**
 * Whether the viewer may take this off the map: it is theirs, and the server keeps where it happened.
 * A drop is nothing without its place: it is deleted instead.
 */
export function mayTakeOff({ user, where, drop }: Happening, viewerId: string): boolean {
  return where !== undefined && user?.id === viewerId && !drop;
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
    ({ id, kind, user, where, startedAt }) =>
      // The next song is no news.
      kind !== "music" &&
      !before.has(id) &&
      previous.known[id] !== startedAt &&
      now - startedAt < FRESH_MS &&
      (!user ||
        user.id === next.viewerId ||
        where?.is === "place" ||
        startedAt >= (previous.pinned[user.id] ?? Number.POSITIVE_INFINITY)),
  );
}

/**
 * Whose pins a line joins, because they are in one call or room: the viewer with everyone else in
 * theirs, and friends in a room the viewer is not in one with the next, so that the line goes
 * through all of them. Not a friend with an SOS: nothing playful lies at their pin.
 */
export function joinedPairs(
  shown: readonly Happening[],
  viewerId: string,
  sosIds: ReadonlySet<string>,
): [from: string, to: string][] {
  const rooms = new Map<string, { with: boolean; people: Set<string> }>();
  for (const { kind, room: id, user } of shown) {
    if ((kind !== "together" && kind !== "room") || !id || !user || sosIds.has(user.id)) continue;
    const room = rooms.get(id) ?? { with: false, people: new Set() };
    room.with ||= kind === "together";
    room.people.add(user.id);
    rooms.set(id, room);
  }
  return [...rooms.values()].flatMap((room) => {
    // By ID: who joined last does not turn the line around.
    const people = [...room.people].sort();
    return room.with
      ? people.map((id): [string, string] => [viewerId, id])
      : people.slice(1).map((id, index): [string, string] => [people[index] as string, id]);
  });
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
