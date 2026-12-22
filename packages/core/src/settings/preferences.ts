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
