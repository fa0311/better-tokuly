import type { identity } from "@tokuly/api";
import type { DistanceUnit } from "../format";
import type { MapStyleId } from "../map";

/**
 * How each preference of the account is read. The settings are `undefined` until they are read, and
 * for someone without an account: then everything is as on a new account.
 */
type Stored = Pick<identity.Settings, "appearance"> | null | undefined;

/** The map styles offered, the usual one first. */
export const MAP_STYLES = ["tokuly", "light", "dark", "mono"] as const satisfies MapStyleId[];

/** The map's style; a stored one this app cannot draw is the usual one. */
export function mapStyleOf(settings: Stored): MapStyleId {
  return MAP_STYLES.find((style) => style === settings?.appearance?.mapStyle) ?? "tokuly";
}

/** The unit distances are written in. */
export function distanceUnitOf(settings: Stored): DistanceUnit {
  return settings?.appearance?.distanceUnit === "mi" ? "mi" : "km";
}

/** Whether the device may vibrate. */
export function vibrates(settings: Stored): boolean {
  return settings?.appearance?.haptics !== false;
}

/** Whether a video of a feed starts by itself when it comes on screen. */
export function autoplays(settings: Stored): boolean {
  return settings?.appearance?.autoplay !== false;
}

/** ドパガキ度: how far things bounce and sparkle, from none at all (0) to everything (5). */
export const LIVELINESS_MOST = 5;

/** What motion is multiplied by at each level; the web's `look.css` has the same for its styles. */
const LIVELINESS_FACTORS = [0, 0.5, 0.75, 1, 1.3, 1.6] as const;

/** The account's level. */
export function livelinessOf(settings: Stored): number {
  const level = settings?.appearance?.dopamineLevel ?? 3;
  return Math.min(LIVELINESS_MOST, Math.max(0, Math.round(level)));
}

/** How lively motion is at a level: 0 (none) to 1.6. */
export function livelinessFactor(level: number): number {
  return LIVELINESS_FACTORS[level] ?? 1;
}
