import type { MapPoint } from "./address";

/** From here in, what is in the middle of the map is one neighbourhood, and a name for it says something. */
const NEAR_ENOUGH_ZOOM = 12;

const rounded = (point: MapPoint, digits: number): MapPoint => ({
  lat: Number(point.lat.toFixed(digits)),
  lng: Number(point.lng.toFixed(digits)),
});

/**
 * "Here", for something made while looking at the map: what is in its middle, never the device's own
 * position, to about fifty metres. The map often opens on the person themselves, and nobody pointed
 * at a door. None while the map shows a whole region.
 */
export function hereOnMap(center: MapPoint, zoom: number): MapPoint | undefined {
  return zoom >= NEAR_ENOUGH_ZOOM ? rounded(center, 3) : undefined;
}

/**
 * The same spot for people its author did not choose: as wide as its name, which is a part of the
 * town (about a kilometre).
 */
export const partOfTown = (point: MapPoint): MapPoint => rounded(point, 2);
