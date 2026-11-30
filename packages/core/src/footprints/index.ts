/**
 * Footprint logic every app shares: query keys and options, region names,
 * the game around the scratch map (explorer and region levels, readable
 * percentages, which level-ups are new), imports of location history,
 * and the cells turned into the fog and hexagons every app's map draws.
 */

export {
  cellArt,
  cellPolygons,
  type FogShapes,
  type FootprintView,
  fogShapes,
  footprintViewAround,
  type GeoFeature,
  type GeoFeatures,
  type GeoRing,
  snappedFootprintView,
} from "./hexes";
export {
  IMPORT_FILE_TYPES,
  importFormatKey,
  importKeys,
  importProgress,
  importQueries,
  importRunning,
  importStatusKey,
  staySuggestions,
  suggestionsOfImport,
} from "./imports";
export { footprintKeys, regionName } from "./keys";
export {
  cellsForLevel,
  type ExplorerLevel,
  explorerLevel,
  formatPercent,
  type LevelUps,
  levelUps,
  REGION_MILESTONES,
  type RegionLevel,
  regionLevel,
  type SeenLevels,
} from "./levels";
export { footprintQueries } from "./queries";
