import type { geo } from "@tokuly/api";
import { localized } from "../quest/text";

/** Query keys: everything here starts with `["geo", "footprints"]`, so one invalidation refreshes the lot. */
export const footprintKeys = {
  all: ["geo", "footprints"] as const,
  stats: (userId: string) => ["geo", "footprints", "stats", userId] as const,
  cells: (userId: string, box: readonly number[], zoom: number) =>
    ["geo", "footprints", "cells", userId, ...box, zoom] as const,
  here: (at: { lat: number; lng: number }) =>
    ["geo", "footprints", "here", at.lat, at.lng] as const,
  turf: ["geo", "footprints", "turf"] as const,
  turfIn: (box: readonly number[], zoom: number) =>
    ["geo", "footprints", "turf", ...box, zoom] as const,
  leaderboard: (regionId: string, scope: geo.LeaderboardScope) =>
    ["geo", "footprints", "leaderboard", regionId, scope] as const,
  recap: ["geo", "footprints", "recap"] as const,
};

/** A region's name in the app's language. */
export const regionName = (region: geo.Region | undefined, language: string): string =>
  localized(region?.name, language);
