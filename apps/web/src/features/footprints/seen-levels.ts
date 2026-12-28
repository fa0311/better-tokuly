import type { SeenLevels } from "@tokuly/core/footprints";
import { SeenLevelsSchema } from "@tokuly/core/footprints/level-ups";
import { readDeviceMemory, writeDeviceMemory } from "#/lib/device-memory";

/**
 * The levels that were already celebrated, so a level-up is announced once
 * (`@tokuly/core/footprints/level-ups`). Kept on this device per account, and removed on sign-out.
 */
const PREFIX = "tokuly.footprints.levels.";

export function readSeenLevels(userId: string): SeenLevels | null {
  return readDeviceMemory(PREFIX + userId, SeenLevelsSchema) ?? null;
}

export function writeSeenLevels(userId: string, seen: SeenLevels): void {
  writeDeviceMemory(PREFIX + userId, seen);
}
