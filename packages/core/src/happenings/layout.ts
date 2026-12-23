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
 * How much room a thing gets: a bubble with its picture, a badge with its
 * glyph. A ring goes around the face itself and takes no room.
 */
export type Form = "bubble" | "badge";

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
  /** Everything here, the most urgent first. */
  things: readonly Happening[];
  /** The middle of the bubble or badge, in screen points. */
  x: number;
  y: number;
  /** The face it belongs to, for a pin. */
  face?: { x: number; y: number; size: number };
  /** Where on the ground it stands, for a place. */
  ground?: Point;
}

export const BUBBLE_POINTS = 52;
export const BADGE_POINTS = 28;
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
  calm: boolean;
  /**
   * What pops right now, the first first: for that moment it is what its pin
   * or place shows, whatever is there. Several at one take turns in this order.
   */
  popping?: ReadonlySet<string>;
}

/**
 * Lays the layer out for one view: one thing per pin, places stacked, the
 * most urgent in bubbles up to the budget where they do not cover each other,
 * the next as badges, and what is left not at all. Calm: badges only, for
 * what goes on right now (a stream, a call, a plan).
 */
export function layOut(input: LayoutInput): Drawn[] {
  const { shown, hosts, sosIds, project, zoom, width, height, calm, popping } = input;
  const candidates: Drawn[] = [];
  const things = calm ? shown.filter(isRunning) : shown;

  const hostOf = new Map(hosts.flatMap((host) => host.memberIds.map((id) => [id, host] as const)));
  const atPins = new Map<string, Happening[]>();
  const atPlaces: Happening[] = [];
  for (const thing of things) {
    if (thing.at !== "pin" && !standsOn(hostOf.get(thing.user?.id ?? ""), project(thing.at)))
      atPlaces.push(thing);
    else if (thing.user && !sosIds.has(thing.user.id))
      atPins.set(thing.user.id, [...(atPins.get(thing.user.id) ?? []), thing]);
  }

  for (const host of hosts) {
    const here = host.memberIds.flatMap((id) => atPins.get(id) ?? []).sort(byUrgency);
    const urgent = here[0];
    if (!urgent) continue;
    const top = shownOf(here, popping);
    const alone = host.memberIds.length === 1;
    candidates.push({
      key: `pin:${host.id}`,
      host: "pin",
      form: "bubble",
      // A stack of faces has no face to put a ring around.
      ring: alone && (urgent.kind === "live" || urgent.kind === "story") ? urgent.kind : undefined,
      top,
      more: here.length - 1,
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
      form: "bubble",
      top,
      more: here.length - 1,
      things: here,
      x,
      y: y - BUBBLE_POINTS / 2 - 8,
      ground,
    });
  }

  const margin = BUBBLE_POINTS;
  const visible = candidates
    .filter(
      ({ x, y }) => x > -margin && y > -margin && x < width + margin && y < height + margin * 2,
    )
    .sort((a, b) => byUrgency(a.top, b.top) || (a.key < b.key ? -1 : 1));
  const budget = bubbleBudget(zoom, width, height);
  const placed: Drawn[] = [];
  let bubbles = 0;
  for (const candidate of visible) {
    const roomy =
      !calm &&
      bubbles < budget &&
      !placed.some((other) => covers(candidate, BUBBLE_POINTS, other)) &&
      !hosts.some((host) => candidate.key !== `pin:${host.id}` && hides(candidate, host));
    if (roomy) {
      bubbles += 1;
      placed.push(candidate);
      continue;
    }
    const badge = asBadge(candidate);
    // A pin's badge sits on its own face and needs no room; a place's gives way.
    if (placed.length >= budget * 3) continue;
    if (badge.host === "place" && placed.some((other) => covers(badge, BADGE_POINTS, other)))
      continue;
    placed.push(badge);
  }
  return placed;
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
  return kind === "live" || kind === "together" || kind === "plan";
}

function asBadge(drawn: Drawn): Drawn {
  if (drawn.face) {
    const { x, y, size } = drawn.face;
    return { ...drawn, form: "badge", x: x + size / 2, y: y + size / 2 - 4 };
  }
  return { ...drawn, form: "badge", y: drawn.y + (BUBBLE_POINTS - BADGE_POINTS) / 2 };
}

/** Whether a point of the ground is where this pin points: what they posted there is at them. */
function standsOn(host: PinHost | undefined, ground: { x: number; y: number }): boolean {
  if (!host) return false;
  const below = ground.y - host.y;
  return Math.abs(ground.x - host.x) < host.size / 2 && below > 0 && below < host.size * 1.8;
}

/** Whether a bubble would sit on somebody else's face. */
function hides(bubble: Drawn, host: PinHost): boolean {
  const reach = (host.size + BUBBLE_POINTS) / 2 - 16;
  return Math.abs(bubble.x - host.x) < reach && Math.abs(bubble.y - host.y) < reach;
}

function covers(one: Drawn, size: number, other: Drawn): boolean {
  const reach = (size + (other.form === "bubble" ? BUBBLE_POINTS : BADGE_POINTS)) / 2;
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
    const reach = Math.max(44, entry.form === "bubble" ? BUBBLE_POINTS : BADGE_POINTS) / 2;
    // A badge on a face leaves the face to the pin.
    const own = entry.form === "badge" && entry.host === "pin" ? BADGE_POINTS / 2 : reach;
    return Math.abs(entry.x - x) <= own && Math.abs(entry.y - y) <= own;
  });
}
