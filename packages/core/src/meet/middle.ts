import bearing from "@turf/bearing";
import destination from "@turf/destination";
import { packEnclose } from "d3-hierarchy";
import { distanceMeters } from "../format";
import type { MapPoint } from "../map/address";
import { MEET_LEAST, type Pins } from "./picking";

const RADIANS = Math.PI / 180;
/** Seen from the middle itself its circle is centred: a few looks from ever nearer get there. */
const LOOKS = 10;
/** Nearer than this it is found. */
const FOUND_METERS = 1;

/**
 * The fair middle: the point that whoever comes from furthest away is nearest to, which is the
 * centre of the smallest circle around all of them. The point with the least way for everybody
 * together (the median) is not it: of three friends, two who live side by side would stay at home
 * and the third would go all the way.
 *
 * `packEnclose` finds the circle on a plane. The plane here is the ground as seen from a point,
 * where every distance from that point is right; looked at again from the centre found, until that
 * no longer moves, it is right on the globe.
 */
export function fairMiddle(points: readonly MapPoint[]): MapPoint | null {
  let [middle] = points;
  if (!middle) return null;
  for (let look = 0; look < LOOKS; look++) {
    const from: MapPoint = middle;
    // To a decimetre, and each spot once: friends in one place are one point of the circle.
    const spots = new Map(
      points.map((point) => {
        const meters = distanceMeters(from, point);
        const angle = bearing([from.lng, from.lat], [point.lng, point.lat]) * RADIANS;
        const x = Math.round(meters * Math.sin(angle) * 10) / 10;
        const y = Math.round(meters * Math.cos(angle) * 10) / 10;
        return [`${x},${y}`, { x, y, r: 0 }];
      }),
    );
    const { x, y } = packEnclose([...spots.values()]);
    const off = Math.hypot(x, y);
    if (off < FOUND_METERS) break;
    const [lng = 0, lat = 0] = destination([from.lng, from.lat], off, Math.atan2(x, y) / RADIANS, {
      units: "meters",
    }).geometry.coordinates;
    middle = { lat, lng: ((((lng + 180) % 360) + 360) % 360) - 180 };
  }
  return { lat: middle.lat, lng: middle.lng };
}

/** How far whoever is furthest from it has to come. */
export const furthest = (to: MapPoint, points: readonly MapPoint[]): number =>
  Math.max(0, ...points.map((point) => distanceMeters(point, to)));

/**
 * The middle that was looked for, from the pins as they were then: nothing moves while its places
 * are read. It is the viewer's own reckoning, from what their map shows them, and stays on it.
 */
export interface Middle {
  at: MapPoint;
  userIds: readonly string[];
  /** Everybody's point, the viewer's own among them where this device knows it. */
  points: readonly MapPoint[];
}

export function middleOf(
  pins: Pins,
  userIds: readonly string[],
  own: MapPoint | null,
): Middle | null {
  const points = [...userIds.map((id) => pins[id]?.position), own].flatMap((point) =>
    point ? [{ lat: point.lat, lng: point.lng }] : [],
  );
  const at = userIds.length >= MEET_LEAST ? fairMiddle(points) : null;
  return at && { at, userIds, points };
}
