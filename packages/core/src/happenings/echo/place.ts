import type { Cover, Drawn, PinHost } from "../layout";
import { BADGE_POINTS, BUBBLE_POINTS, isCovered } from "../layout";
import type { Happening, Point } from "../model";

// Where an echo's card stands on the map, and what it says: by itself, since the layer draws with it,
// and what finds an echo (`./watch`) loads only for who shares their position.

/** How long ago something was, in the unit that says it; `sameDay`: on this very day of the month. */
export interface Ago {
  unit: "days" | "weeks" | "months" | "years";
  count: number;
  sameDay: boolean;
}

/** It stands on the map this long, and is gone. */
export const ECHO_LASTS_MS = 10_000;

/** Between the card and what it points at: its tail. */
const TAIL = 8;
/** What the card keeps free around itself. */
const MARGIN = 8;
/** From the card's side to its tail, which needs an edge to hang from. */
const CORNER = 22;

export interface EchoPlaceInput {
  thing: Happening;
  viewerId: string;
  /** What the layer shows in this view (`layOut`), and the pins under it. */
  drawn: readonly Drawn[];
  hosts: readonly PinHost[];
  project(point: Point): { x: number; y: number };
  width: number;
  height: number;
  /** What covers the map at the top. */
  covered: readonly Cover[];
  /** How wide the buttons at the right edge are. */
  buttons: number;
  card: { width: number; height: number };
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const meet = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) < (a.width + b.width) / 2 && Math.abs(a.y - b.y) < (a.height + b.height) / 2;

const square = ({ x, y }: { x: number; y: number }, size: number): Box => ({
  x,
  y,
  width: size,
  height: size,
});

/**
 * The card's place: over its spot, or over the viewer's own pin and what stands on that when they
 * stand on the spot. It covers nobody and nothing: where another pin or bubble is in the way, or the
 * spot is not in view, it has no place and does not show (yet).
 */
export function echoPlace(input: EchoPlaceInput): Drawn | null {
  const { thing, viewerId, drawn, hosts, project, width, height, covered, card } = input;
  if (thing.at === "pin") return null;
  const ground = thing.at;
  const foot = project(ground);
  const [left, right] = [card.width / 2 + MARGIN, width - input.buttons - card.width / 2 - MARGIN];
  if (right < left || foot.y > height) return null;
  const x = Math.max(left, Math.min(foot.x, right));
  if (Math.abs(foot.x - x) > card.width / 2 - CORNER) return null;

  const own = hosts.find(({ memberIds }) => memberIds.includes(viewerId));
  const isOwn = ({ key }: Drawn) => own !== undefined && key === `pin:${own.id}`;
  const boxOf = (entry: Drawn) =>
    square(entry, entry.form === "badge" ? BADGE_POINTS : BUBBLE_POINTS);
  const around = { width: card.width + MARGIN, height: card.height + MARGIN };
  let y = foot.y - TAIL - card.height / 2;
  // The face first, then the bubble over it.
  for (const box of [
    ...(own ? [square(own, own.size)] : []),
    ...drawn.filter(isOwn).map(boxOf),
  ].sort((a, b) => b.y - a.y))
    if (meet({ x, y, ...around }, box)) y = box.y - box.height / 2 - TAIL - card.height / 2;

  const box = { x, y, ...around };
  const clear = { x, y, width: card.width + 2 * MARGIN, height: card.height + 2 * MARGIN };
  if (isCovered(clear, covered)) return null;
  const others = [
    ...hosts.filter((host) => host !== own).map((host) => square(host, host.size)),
    ...drawn.filter((entry) => !isOwn(entry)).map(boxOf),
  ];
  if (others.some((other) => meet(box, other))) return null;
  return {
    key: `echo:${thing.id}`,
    host: "place",
    form: "echo",
    top: thing,
    more: 0,
    unseen: false,
    things: [thing],
    faces: thing.user ? [thing.user] : [],
    x,
    y,
    ground,
    above: foot.y - y,
    aside: x - foot.x,
  };
}

/** The words over it: 「1年前のきょう」. `t` is the app's, of the `map` strings. */
export const agoText = (
  t: (
    key: `echo.ago.${Ago["unit"]}` | "echo.sameDay.months" | "echo.sameDay.years",
    options: { count: number },
  ) => string,
  { unit, count, sameDay }: Ago,
): string =>
  t(
    sameDay && (unit === "months" || unit === "years")
      ? `echo.sameDay.${unit}`
      : `echo.ago.${unit}`,
    { count },
  );
