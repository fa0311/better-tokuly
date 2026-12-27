import type { geo } from "@tokuly/api";
import { cellToBoundary, cellToLatLng, isValidCell, latLngToCell } from "h3-js";
import { faceTint } from "../identity";
import type { GeoFeatures, GeoRing } from "../map/geojson";

/*
 * Turf on the live map: the cells friends uncovered, each in the colour of who knows it best.
 * What a viewer gets is the server's to say (`GetTurf`); this turns the answer into what the map
 * engine draws, and a tap back into a cell.
 */

/** The colours of people (a face without a picture has them too), in the order `faceTint` counts. */
export const TURF_TINTS = ["brand", "lime", "pink", "sky", "sun", "coral", "mint"] as const;
export type TurfTint = (typeof TURF_TINTS)[number];

/** The colour of a friend's turf: the one their face has wherever there is no picture. */
export const turfTint = (userId: string): TurfTint =>
  TURF_TINTS[faceTint(userId, TURF_TINTS.length)] ?? "brand";

type CellShape = { type: "Polygon"; coordinates: GeoRing[] };
type Spot = { type: "Point"; coordinates: [number, number] };

export interface TurfShapes {
  /** One hexagon per cell, with its `color` and whether it is the viewer's own (`mine`: 1). */
  cells: GeoFeatures<CellShape>;
  /** The middle of each cell several people know, with how many (`count`). */
  counts: GeoFeatures<Spot>;
}

/** How many people know a cell, the viewer too. */
export const turfPeople = (cell: geo.TurfCell): number =>
  cell.best.length + cell.more + (cell.mine ? 1 : 0);

/** What to draw. The viewer's own ground is theirs (`brand`, as their pin is) whoever else knows it. */
export function turfShapes(
  turf: Pick<geo.GetTurfResponse, "cells" | "friends"> | undefined,
  colors: Readonly<Record<TurfTint, string>>,
): TurfShapes {
  const cells: TurfShapes["cells"]["features"] = [];
  const counts: TurfShapes["counts"]["features"] = [];
  for (const cell of turf?.cells ?? []) {
    if (!isValidCell(cell.cell)) continue;
    const first = turf?.friends[cell.best[0] ?? -1];
    if (!cell.mine && !first) continue;
    cells.push({
      type: "Feature",
      properties: {
        color: colors[cell.mine || !first ? "brand" : turfTint(first.id)],
        mine: cell.mine ? 1 : 0,
      },
      geometry: {
        type: "Polygon",
        coordinates: [cellToBoundary(cell.cell, true) as [number, number][]],
      },
    });
    const people = turfPeople(cell);
    if (people < 2) continue;
    const [lat, lng] = cellToLatLng(cell.cell);
    counts.push({
      type: "Feature",
      properties: { count: String(people) },
      geometry: { type: "Point", coordinates: [lng, lat] },
    });
  }
  return {
    cells: { type: "FeatureCollection", features: cells },
    counts: { type: "FeatureCollection", features: counts },
  };
}

/** Where the numbers of `counts` have room in their hexagons: from this zoom on at each resolution. */
const COUNTS_FROM: Readonly<Record<number, number>> = { 9: 13.5, 7: 9, 5: 5 };

/**
 * The style layers over the two sources of `turfShapes`, for either map: a fill, the edges, the
 * viewer's own edge, and the numbers.
 */
export function turfLayers(id: string, resolution: number, ink: string, halo: string) {
  return {
    cells: [
      {
        id: `${id}-fill`,
        type: "fill" as const,
        // The viewer's own is fuller: a friend can have the same colour, and an edge between the two is nobody's.
        paint: {
          "fill-color": ["get", "color"],
          "fill-opacity": ["case", ["==", ["get", "mine"], 1], 0.6, 0.32],
        },
      },
      {
        id: `${id}-edge`,
        type: "line" as const,
        paint: { "line-color": ["get", "color"], "line-width": 1, "line-opacity": 0.8 },
      },
      {
        id: `${id}-mine`,
        type: "line" as const,
        filter: ["==", ["get", "mine"], 1],
        paint: { "line-color": ink, "line-width": 2, "line-opacity": 0.85 },
      },
    ],
    counts: [
      {
        id: `${id}-count`,
        type: "symbol" as const,
        minzoom: COUNTS_FROM[resolution] ?? 0,
        layout: {
          "text-field": ["get", "count"],
          "text-font": ["Noto Sans Medium"],
          "text-size": 13,
        },
        paint: { "text-color": ink, "text-halo-color": halo, "text-halo-width": 1.5 },
      },
    ],
  };
}

/** Whose cell a point of the map lies in. */
export interface TurfSpot {
  mine: boolean;
  /** Those who know it best, the best first. */
  friends: geo.GetTurfResponse["friends"];
  /** How many more friends do. */
  more: number;
}

/** What a tap at a point opens; nothing on ground nobody has been to. */
export function turfAt(
  turf: geo.GetTurfResponse | undefined,
  at: { lat: number; lng: number },
): TurfSpot | undefined {
  if (!turf || turf.cells.length === 0) return undefined;
  const id = latLngToCell(at.lat, at.lng, turf.resolution);
  const cell = turf.cells.find((one) => one.cell === id);
  if (!cell) return undefined;
  return {
    mine: cell.mine,
    friends: cell.best.flatMap((index) => turf.friends[index] ?? []),
    more: cell.more,
  };
}

/** What the layer says of itself in its one line. */
export type TurfNote = "offline" | "failed" | "loading" | "truncated" | "empty" | "shown";

/** `empty`: no friend shows footprints here, whether or not the viewer has some. */
export function turfNote(
  turf: geo.GetTurfResponse | undefined,
  { online, failed }: { online: boolean; failed: boolean },
): TurfNote {
  if (!online) return "offline";
  if (failed) return "failed";
  if (!turf) return "loading";
  if (turf.truncated) return "truncated";
  return turf.cells.some(({ best }) => best.length > 0) ? "shown" : "empty";
}
