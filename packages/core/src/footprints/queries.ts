import { geo } from "@tokuly/api";
import type { ClientSource } from "../query";
import { footprintKeys as keys } from "./keys";

/** A map that comes to rest again and again in one spot asks this often at most. */
export const TURF_FRESH_MS = 15_000;

type Footprints = ClientSource<typeof geo.FootprintService>;

/**
 * Query options of the footprint screens on every app. `userId` empty is the
 * caller; someone else's are there while they show them to the caller and the
 * caller sees their precise position (FOOTPRINTS_PRIVATE otherwise, not asked
 * twice).
 */
export const footprintQueries = {
  stats: (client: Footprints, userId = "") => ({
    queryKey: keys.stats(userId),
    queryFn: () => client().getStats({ userId }),
    ...(userId ? { retry: false } : {}),
  }),
  /** How much of the region a point lies in the caller has uncovered (`regionSpot` says which point). */
  here: (client: Footprints, at: { lat: number; lng: number }) => ({
    queryKey: keys.here(at),
    queryFn: async () =>
      (await client().getStats({ kind: geo.RegionKind.ADMIN1, at })).regions[0] ?? null,
    staleTime: 60_000,
    retry: false,
  }),
  /** The uncovered cells in one map view. Someone else's may be kept from the caller: not asked twice. */
  cells: (
    client: Footprints,
    userId: string,
    { box, zoom }: { box: readonly number[]; zoom: number },
  ) => ({
    queryKey: keys.cells(userId, box, zoom),
    queryFn: () =>
      client().getCells({
        userId,
        bounds: {
          southWest: { lat: box[0], lng: box[1] },
          northEast: { lat: box[2], lng: box[3] },
        },
        zoom,
      }),
    staleTime: 60_000,
    retry: false,
  }),
  /**
   * The cells of the viewer and their friends in one map view. Whose they are is decided anew with
   * every answer, so an answer is dropped once the map shows another one, and read again when the
   * map comes to rest there later.
   */
  turf: (client: Footprints, view: { box: readonly number[]; zoom: number }) => ({
    queryKey: keys.turfIn(view.box, view.zoom),
    queryFn: () =>
      client().getTurf({
        bounds: {
          southWest: { lat: view.box[0], lng: view.box[1] },
          northEast: { lat: view.box[2], lng: view.box[3] },
        },
        zoom: view.zoom,
      }),
    gcTime: 0,
    staleTime: TURF_FRESH_MS,
    retry: 1,
  }),
  /** `regionId` "world" or a region's ID. */
  leaderboard: (client: Footprints, regionId: string, scope: geo.LeaderboardScope) => ({
    queryKey: keys.leaderboard(regionId, scope),
    queryFn: () =>
      client().getLeaderboard({ regionId: regionId === "world" ? "" : regionId, scope, limit: 50 }),
  }),
  /** What was uncovered since the caller last looked (not marked seen by reading it). */
  recap: (client: Footprints) => ({
    queryKey: keys.recap,
    queryFn: () => client().getRecap({ markSeen: false }),
  }),
};
