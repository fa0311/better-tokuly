import type { common } from "@tokuly/api";
import { pinStacks } from "../map/stacks";
import { byUrgency, type Happening, type Point } from "./model";

/** Where the engine draws a pin: a person alone, or several as one stack or gathering. */
export interface PinHost {
  id: string;
  memberIds: readonly string[];
  /** The middle of the face, in screen points. */
  x: number;
  y: number;
  /** The face's width. */
  size: number;
}

/**
 * How much room a thing gets: a bubble with its picture, a stack of them where
 * several people did something, a badge with its glyph. A stack is as large as
 * a bubble. A ring goes around the face itself and takes no room. An echo is a
 * card of its own, which `layOut` knows nothing of (`./echo/place`).
 */
export type Form = "bubble" | "stack" | "badge" | "echo";

export interface Drawn {
  /** The pin's or the stack's: the same one keeps its key while things on it change. */
  key: string;
  host: "pin" | "place";
  form: Form;
  ring?: "live" | "story";
  /** The one thing shown. */
  top: Happening;
  /** The others here, shown as a count. */
  more: number;
  /** Whether anything here is new to the viewer. */
  unseen: boolean;
  /** Everything here, the most urgent first. */
  things: readonly Happening[];
  /**
   * The small faces on it, where no pin below says whose it is: of a stack its
   * first people, else whoever did the thing shown.
   */
  faces: readonly common.UserSummary[];
  /** The middle of the bubble or badge, in screen points. */
  x: number;
  y: number;
  /** The face it belongs to, for a pin. */
  face?: { x: number; y: number; size: number };
  /** Where on the ground it stands, for a place, and how far above that its middle is; below it is negative. */
  ground?: Point;
  above?: number;
  /** How far beside its spot an echo's card has its middle, to be on the map as a whole. */
  aside?: number;
}

export const BUBBLE_POINTS = 52;
export const BADGE_POINTS = 28;
/** How far above the ground a bubble at a place has its middle: its tail points there. */
const BUBBLE_ABOVE = BUBBLE_POINTS / 2 + 8;
const BADGE_ABOVE = BUBBLE_POINTS / 2 - 4;
/** Something that floats over the map from its left edge on: from so far down to so far down, so far to the right. */
export interface Cover {
  top: number;
  right: number;
  bottom: number;
}

/** Whether something with this middle and size would be under one of these. */
export function isCovered(
  { x, y, width, height }: { x: number; y: number; width: number; height: number },
  covers: readonly Cover[],
): boolean {
  return covers.some(
    ({ top, right, bottom }) =>
      x - width / 2 < right && y - height / 2 < bottom && y + height / 2 > top,
  );
}

/** So many faces fit on a stack. */
const STACK_FACES = 3;
/** Things at places closer than this stack up. */
const PLACE_STACK_POINTS = 60;

/**
 * How many bubbles a map of this size carries at this zoom: one for each
 * 110 × 110 points from street level on, about a third of that when a whole
 * country is in view. A phone gets about twenty, a wide screen at most forty.
 */
export function bubbleBudget(zoom: number, width: number, height: number): number {
  const room = (width * height) / 110 ** 2;
  const closeness = Math.min(1, Math.max(0.35, 0.35 + (zoom - 5) * 0.072));
  return Math.min(40, Math.max(3, Math.round(room * closeness)));
}

export interface LayoutInput {
  shown: readonly Happening[];
  hosts: readonly PinHost[];
  /** People with a running SOS: their pin shows that and nothing else. */
  sosIds: ReadonlySet<string>;
  /** Where a place is drawn, in screen points. */
  project(point: Point): { x: number; y: number };
  zoom: number;
  width: number;
  height: number;
  /** What covers the map at the top (the tabs, the row of today, the status line): nothing of the layer goes under it. */
  covered: readonly Cover[];
  calm: boolean;
  /**
   * What pops right now, the first first: for that moment its person's pin
   * shows it (a thing about a place: the place), whatever else is there, and
   * then again what it showed before. Several at one take turns in this order.
   */
  popping?: ReadonlySet<string>;
  /** What is new to the viewer (`unseenOf`): marked, and drawn where and in the order it is anyway. */
  unseen?: ReadonlySet<string>;
}

/**
 * Lays the layer out for one view: one thing per pin, places stacked, what
 * pops and then the most urgent in bubbles up to the budget where they do not
 * cover each other and nothing covers them, the next as badges, and what is left not at all: as little
 * as a bubble does a badge lie under what covers the map. Calm:
 * badges only, for what goes on right now (a stream, a call, a plan). Nothing
 * lies on the pin of someone with a running SOS, and nothing points at it: a pin
 * that lies under theirs, whose bubble would read as theirs, is silent too.
 */
export function layOut(input: LayoutInput): Drawn[] {
  const { shown, hosts, sosIds, project, zoom, width, height, covered, calm, popping } = input;
  const isNew = ({ id }: Happening) => input.unseen?.has(id) ?? false;
  const candidates: Drawn[] = [];
  const things = calm ? shown.filter(isRunning) : shown;

  const hostOf = new Map(hosts.flatMap((host) => host.memberIds.map((id) => [id, host] as const)));
  const atPins = new Map<string, Happening[]>();
  const atPlaces: Happening[] = [];
  for (const thing of things) {
    if (thing.at !== "pin" && !isAtPin(thing, hostOf.get(thing.user?.id ?? "")))
      atPlaces.push(thing);
    else if (thing.user && !sosIds.has(thing.user.id))
      atPins.set(thing.user.id, [...(atPins.get(thing.user.id) ?? []), thing]);
  }

  /** Where a thing with a spot of its own is on its person's pin all the same. */
  function isAtPin({ id, at, where }: Happening, host: PinHost | undefined): boolean {
    // A place it is about is not where they are, however close they stand.
    if (!host || at === "pin" || where?.is === "place") return false;
    return Boolean(popping?.has(id)) || standsOn(host, project(at));
  }

  const alarms = hosts.filter((host) => host.memberIds.some((id) => sosIds.has(id)));
  for (const host of hosts) {
    if (alarms.some((alarm) => isUnder(host, alarm))) continue;
    const here = host.memberIds.flatMap((id) => atPins.get(id) ?? []).sort(byUrgency);
    const urgent = here[0];
    if (!urgent) continue;
    const top = shownOf(here, popping);
    const alone = host.memberIds.length === 1;
    candidates.push({
      key: `pin:${host.id}`,
      host: "pin",
      ...groupOf(here, top, alone ? [] : [top], popping),
      // A stack of faces has no face to put a ring around.
      ring: alone && (urgent.kind === "live" || urgent.kind === "story") ? urgent.kind : undefined,
      top,
      more: here.length - 1,
      unseen: here.some(isNew),
      things: here,
      x: host.x,
      y: host.y - host.size / 2 - BUBBLE_POINTS / 2 - 14,
      face: { x: host.x, y: host.y, size: host.size },
    });
  }
  for (const { key, ground, here } of placeStacks(atPlaces, zoom)) {
    const top = shownOf(here, popping);
    const { x, y } = project(ground);
    candidates.push({
      key,
      host: "place",
      ...groupOf(here, top, [top], popping),
      top,
      more: here.length - 1,
      unseen: here.some(isNew),
      things: here,
      x,
      y: y - BUBBLE_ABOVE,
      ground,
      above: BUBBLE_ABOVE,
    });
  }

  const pops = ({ top }: Drawn) => (popping?.has(top.id) ? 0 : 1);
  const margin = BUBBLE_POINTS;
  const visible = candidates
    .filter(
      ({ x, y }) => x > -margin && y > -margin && x < width + margin && y < height + margin * 2,
    )
    .sort((a, b) => pops(a) - pops(b) || byUrgency(a.top, b.top) || (a.key < b.key ? -1 : 1));
  const budget = bubbleBudget(zoom, width, height);
  const placed: Drawn[] = [];
  let bubbles = 0;
  for (const candidate of visible) {
    const roomy =
      !calm &&
      bubbles < budget &&
      !isUnderCover(candidate, BUBBLE_POINTS, covered) &&
      !placed.some((other) => covers(candidate, BUBBLE_POINTS, other)) &&
      !hosts.some(
        (host) => candidate.key !== `pin:${host.id}` && hides(candidate, BUBBLE_POINTS, host),
      );
    if (roomy) {
      bubbles += 1;
      placed.push(candidate);
      continue;
    }
    const badge = asBadge(candidate, hosts, covered);
    if (isUnderCover(badge, BADGE_POINTS, covered)) continue;
    if (alarms.some((host) => hides(badge, BADGE_POINTS, host))) continue;
    // A pin's badge sits on its own face and needs no room; a place's gives way.
    if (placed.length >= budget * 3) continue;
    if (badge.host === "place" && placed.some((other) => covers(badge, BADGE_POINTS, other)))
      continue;
    placed.push(badge);
  }
  return placed;
}

/** Several people's things are a stack, unless one of them pops; `alone` is what a single bubble names someone for. */
function groupOf(
  here: readonly Happening[],
  top: Happening,
  alone: readonly Happening[],
  popping?: ReadonlySet<string>,
): Pick<Drawn, "form" | "faces"> {
  const people = new Map(here.flatMap(({ user }) => (user ? [[user.id, user] as const] : [])));
  return people.size > 1 && !popping?.has(top.id)
    ? { form: "stack", faces: [...people.values()].slice(0, STACK_FACES) }
    : { form: "bubble", faces: alone.flatMap(({ user }) => user ?? []) };
}

/** The most urgent thing here, unless another one was posted this very moment. */
function shownOf(here: readonly Happening[], popping?: ReadonlySet<string>): Happening {
  for (const id of popping ?? []) {
    const thing = here.find((other) => other.id === id);
    if (thing) return thing;
  }
  return here[0] as Happening;
}

/** What goes on right now, as against what was posted: this much stays in calm mode. */
function isRunning({ kind }: Happening): boolean {
  return ["live", "together", "room", "plan", "music"].includes(kind);
}

/**
 * On the corner of its own face; at a place above the spot, or below it where someone's face is above
 * or something covers the map there.
 */
function asBadge(drawn: Drawn, hosts: readonly PinHost[], covered: readonly Cover[]): Drawn {
  if (drawn.face) {
    const { x, y, size } = drawn.face;
    return { ...drawn, form: "badge", x: x + size / 2, y: y + size / 2 - 4 };
  }
  const at = (above: number): Drawn => ({
    ...drawn,
    form: "badge",
    y: drawn.y + BUBBLE_ABOVE - above,
    above,
  });
  const badge = at(BADGE_ABOVE);
  const taken =
    hosts.some((host) => hides(badge, BADGE_POINTS, host)) ||
    isUnderCover(badge, BADGE_POINTS, covered);
  return taken ? at(-BADGE_POINTS / 2 - 6) : badge;
}

/**
 * Whether a point of the ground is where this pin points: what they posted there is at them.
 * A person's pin stands above its ground, a stack of pins lies on it.
 */
function standsOn(host: PinHost, ground: { x: number; y: number }): boolean {
  const below = ground.y - host.y;
  return (
    Math.abs(ground.x - host.x) < host.size / 2 && below > -host.size / 2 && below < host.size * 1.8
  );
}

/** Whether this pin is the other one, or so close that what stands on it seems to stand on the other. */
function isUnder(pin: PinHost, other: PinHost): boolean {
  return Math.max(Math.abs(pin.x - other.x), Math.abs(pin.y - other.y)) < other.size / 2;
}

/** Whether a bubble or badge of this size would sit on this face. */
function hides(bubble: Drawn, size: number, host: PinHost): boolean {
  const reach = (host.size + size) / 2 - 16;
  return Math.abs(bubble.x - host.x) < reach && Math.abs(bubble.y - host.y) < reach;
}

function isUnderCover({ x, y }: Drawn, size: number, covered: readonly Cover[]): boolean {
  return isCovered({ x, y, width: size, height: size }, covered);
}

function covers(one: Drawn, size: number, other: Drawn): boolean {
  const reach = (size + (other.form === "badge" ? BADGE_POINTS : BUBBLE_POINTS)) / 2;
  return Math.abs(one.x - other.x) < reach && Math.abs(one.y - other.y) < reach;
}

/** The things at places, those that would cover each other as one stack where most of them are. */
function placeStacks(
  things: readonly Happening[],
  zoom: number,
): { key: string; ground: Point; here: Happening[] }[] {
  const byId = new Map(things.map((thing) => [thing.id, thing]));
  const stacks = pinStacks(
    things.map((thing) => ({ id: thing.id, ...(thing.at as Point) })),
    zoom,
    PLACE_STACK_POINTS,
  );
  const stacked = new Set(stacks.flatMap((stack) => stack.ids));
  return [
    ...things
      .filter((thing) => !stacked.has(thing.id))
      .map((thing) => ({ key: `place:${thing.id}`, ground: thing.at as Point, here: [thing] })),
    ...stacks.map((stack) => {
      const here = stack.ids.map((id) => byId.get(id) as Happening).sort(byUrgency);
      return {
        key: `place:${(here[0] as Happening).id}`,
        ground: { lat: stack.lat, lng: stack.lng },
        here,
      };
    }),
  ];
}

/** The thing under a tap, the topmost (last drawn) first; a finger is 44 points wide. */
export function drawnAt(drawn: readonly Drawn[], x: number, y: number): Drawn | undefined {
  return drawn.findLast((entry) => {
    const reach = Math.max(44, entry.form === "badge" ? BADGE_POINTS : BUBBLE_POINTS) / 2;
    // A badge on a face leaves the face to the pin.
    const own = entry.form === "badge" && entry.host === "pin" ? BADGE_POINTS / 2 : reach;
    return Math.abs(entry.x - x) <= own && Math.abs(entry.y - y) <= own;
  });
}
