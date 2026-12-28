import type { geo } from "@tokuly/api";
import * as v from "valibot";
import type { Values } from "../answers";
import { opaqueHash } from "../places/suggestions";
import { recordOf } from "../stored";
import { regionName } from "./keys";
import { explorerLevel, levelUps, regionLevel, type SeenLevels } from "./levels";

/** What rains down over a level reached. */
export const LEVEL_GLYPHS = ["🎉", "⭐", "🆙", "✨"];

/** `SeenLevels` as a device keeps them. */
export const SeenLevelsSchema = v.object({ explorer: v.number(), regions: recordOf(v.number()) });

export type LevelLine =
  { say: "levelUp.explorer"; values: Values } | { say: "levelUp.region"; values: Values };

/**
 * What there is to tell about the levels an account has reached since `seen`, and what the device
 * remembers next, so that each is told once. Regions are remembered by a fingerprint for the
 * account, never by their ID: what is kept does not say where the account has been.
 */
export function newLevels(
  userId: string,
  stats: Pick<geo.GetFootprintStatsResponse, "totalCellCount" | "regions">,
  seen: SeenLevels | null,
  language: string,
): { lines: LevelLine[]; seen: SeenLevels } {
  const names = new Map<string, string>();
  const regions = stats.regions.flatMap(({ region, percent }) => {
    if (!region) return [];
    const id = opaqueHash(`${userId}|${region.id}`);
    names.set(id, regionName(region, language));
    return [{ id, level: regionLevel(percent).level }];
  });
  const ups = levelUps(seen, explorerLevel(Number(stats.totalCellCount)).level, regions);
  const lines: LevelLine[] = [];
  if (ups.explorer) lines.push({ say: "levelUp.explorer", values: { level: ups.explorer } });
  for (const { id, level } of ups.regions)
    lines.push({ say: "levelUp.region", values: { region: names.get(id) ?? "", level } });
  return { lines, seen: ups.seen };
}
