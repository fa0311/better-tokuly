import { distanceMeters } from "../format";
import { AROUND_METERS } from "./here";
import type { Happening, Point } from "./model";

/** A place where much happened: its middle, and how much from 0 to 1. */
export interface HotSpot extends Point {
  id: string;
  strength: number;
}

/** So many things, by so many people, make a place stand out. */
const THINGS = 3;
const PEOPLE = 2;
/** From this many things on it glows as strongly as it can. */
const MOST = 12;
/** Where everything glows nothing stands out, and each glow is a large thing to draw: only the strongest do. */
const SPOTS = 12;

/**
 * The places where much is happening, out of what the layer shows and nothing else: whoever sees
 * the glow sees each thing it is made of. One person's things are theirs and make no place glow,
 * and a flag is something that has not happened yet. The zoom has no say, so a spot neither
 * splits nor wanders while the map moves.
 */
export function hotSpots(shown: readonly Happening[]): HotSpot[] {
  const spots: { at: Point; things: Happening[] }[] = [];
  const placed = shown
    .filter(({ at, kind, user }) => at !== "pin" && kind !== "plan" && user)
    .sort((a, b) => a.startedAt - b.startedAt || (a.id < b.id ? -1 : 1));
  for (const thing of placed) {
    const at = thing.at as Point;
    const placeId = thing.where?.placeId;
    const spot = spots.find(
      ({ at: middle, things: [first] }) =>
        (placeId !== undefined && first?.where?.placeId === placeId) ||
        distanceMeters(middle, at) <= AROUND_METERS,
    );
    if (spot) spot.things.push(thing);
    else spots.push({ at, things: [thing] });
  }
  const hot = spots.flatMap(({ things }) => {
    const people = new Set(things.map(({ user }) => user?.id));
    if (things.length < THINGS || people.size < PEOPLE) return [];
    const sum = things.reduce(
      (total, { at }) => {
        const { lat, lng } = at as Point;
        return { lat: total.lat + lat, lng: total.lng + lng };
      },
      { lat: 0, lng: 0 },
    );
    return [
      {
        id: (things[0] as Happening).id,
        lat: sum.lat / things.length,
        lng: sum.lng / things.length,
        strength: Math.min(1, 0.4 + (0.6 * (things.length - THINGS)) / (MOST - THINGS)),
      },
    ];
  });
  return hot.sort((a, b) => b.strength - a.strength || (a.id < b.id ? -1 : 1)).slice(0, SPOTS);
}

/** The glow for a map engine: a warm light on the ground, below every pin. */
export function glowLayers(id: string, { sun, coral }: { sun: string; coral: string }) {
  const layer = (name: string, color: string, size: number, opacity: number) => ({
    id: `${id}-${name}`,
    type: "circle" as const,
    paint: {
      "circle-color": color,
      "circle-blur": 1,
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        11,
        ["*", size * 36, ["get", "strength"]],
        17,
        ["*", size * 120, ["get", "strength"]],
      ],
      // A country in view is no place: it comes up with the streets.
      "circle-opacity": ["interpolate", ["linear"], ["zoom"], 10.5, 0, 11.5, opacity],
    },
  });
  return [layer("outer", sun, 1.6, 0.6), layer("inner", coral, 0.9, 0.5)];
}

export const glowData = (spots: readonly HotSpot[]) => ({
  type: "FeatureCollection" as const,
  features: spots.map(({ lat, lng, strength }) => ({
    type: "Feature" as const,
    properties: { strength },
    geometry: { type: "Point" as const, coordinates: [lng, lat] },
  })),
});
