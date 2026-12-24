import type { feed } from "@tokuly/api";
import { distanceMeters } from "../format";
import type { ClientSource } from "../query";
import { type Area, happeningQueries, type Listing } from "./listing";
import type { Point } from "./model";
import { listedHappenings, type Standing } from "./sources";

/**
 * What happened at one place or around one point, for the sheet that opens there: the server's
 * list of that piece of the ground (`ListHappenings`), further back than the map shows, and nothing
 * else. Who may know of what is the server's word, as everywhere on the map.
 */

/** A place on the map, or a point nobody named. */
export interface Spot extends Point {
  placeId?: string;
  /** How far a place reaches. */
  radiusMeters?: number;
}

/** A point stands for what is this near; a smaller place too, since a phone is seldom exact. */
export const AROUND_METERS = 150;

const METERS_PER_DEGREE = 111_320;

const reachOf = ({ radiusMeters = 0 }: Spot) => Math.max(AROUND_METERS, radiusMeters);

/** The piece of the ground to ask for: a box around the spot. */
export function areaAround(spot: Spot): Area {
  const up = reachOf(spot) / METERS_PER_DEGREE;
  // Towards a pole the degrees narrow; at one they mean nothing, and the box stays a box.
  const across = up / Math.max(0.01, Math.cos((spot.lat * Math.PI) / 180));
  const wrapped = (lng: number) => ((((lng + 180) % 360) + 360) % 360) - 180;
  return {
    south: Math.max(-90, spot.lat - up),
    west: wrapped(spot.lng - across),
    north: Math.min(90, spot.lat + up),
    east: wrapped(spot.lng + across),
  };
}

export const happenedQuery = (client: ClientSource<typeof feed.HappeningService>, spot: Spot) =>
  happeningQueries.past(client, areaAround(spot));

/**
 * What of the list is of this spot, the newest first. The list also takes in what is pushed from
 * anywhere, and its box has corners. What names another place is that place's, however near.
 */
export function happenedAt(spot: Spot, listing: Listing, standing: Standing, now: number) {
  const reach = reachOf(spot);
  const here = listing.filter(({ activity }) => {
    const where = activity?.where;
    if (!where) return false;
    if (spot.placeId && where.placeId) return where.placeId === spot.placeId;
    return where.point !== undefined && distanceMeters(spot, where.point) <= reach;
  });
  return listedHappenings(here, standing)
    .filter(({ endedAt }) => endedAt === undefined || endedAt > now)
    .sort((a, b) => b.startedAt - a.startedAt || (a.id < b.id ? -1 : 1));
}
