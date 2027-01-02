import type { MapPoint } from "./address";

/** What a map looks at: the middle of it, and how close. */
export type Look = MapPoint & { zoom: number };

/** How steeply a flight climbs: what MapLibre Native flies with. */
const CURVE = 1.42;
/** Screens it passes in a second, as seen from where it is on its curve: as fast as the web's map flies. */
const SPEED = 1.6;
/** Never over before the eye has followed it, and never waited for. */
const SHORTEST = 600;
const LONGEST = 2000;

/** The world in points at zoom 0 is this wide (MapLibre's tiles). */
const WORLD = 512;
const x = ({ lng }: MapPoint) => lng / 360;
const y = ({ lat }: MapPoint) => Math.asinh(Math.tan((lat * Math.PI) / 180)) / (2 * Math.PI);

/**
 * How long a flight between two looks at the map takes, in milliseconds, on a screen whose longer side is `screen`
 * points: it grows with the way, so that every way is seen to be travelled. MapLibre's own flights on the web take
 * as long as their path is (van Wijk, "Smooth and efficient zooming and panning"); its phone SDKs have to be told.
 */
export function flightMs(from: Look, to: Look, screen: number): number {
  const closer = 2 ** (to.zoom - from.zoom);
  const wide = [screen, screen / closer] as const;
  const way = WORLD * 2 ** from.zoom * Math.hypot(x(to) - x(from), y(to) - y(from));
  const climb = CURVE ** 2;
  /** Where on the curve the flight is where the map shows `shown` points of the first look. */
  const at = (shown: number, sign: 1 | -1) =>
    -Math.asinh(
      (wide[1] ** 2 - wide[0] ** 2 + sign * (climb * way) ** 2) / (2 * shown * climb * way),
    );
  // Without a way there is only the zoom to change.
  const path = way < 1 ? Math.abs(Math.log(closer)) : at(wide[1], -1) - at(wide[0], 1);
  return Math.round(Math.min(LONGEST, Math.max(SHORTEST, (1000 * path) / CURVE / SPEED)));
}
