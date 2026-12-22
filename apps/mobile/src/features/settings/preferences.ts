import { useQueryClient } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { formatDistance } from "@tokuly/core/format";
import type { MapStyleId } from "@tokuly/core/map";
import * as Haptics from "expo-haptics";
import { settingsKeys, useSettings } from "./data";

/** The map styles offered, the usual one first. */
export const MAP_STYLES = ["tokuly", "light", "dark", "mono"] as const satisfies MapStyleId[];

/** A map style as the settings store it; one this app cannot draw is the usual one. */
export function mapStyleOf(stored: string | undefined): MapStyleId {
  return MAP_STYLES.find((style) => style === stored) ?? "tokuly";
}

/** The account's map style. */
export function usePreferredMapStyle(): MapStyleId {
  return mapStyleOf(useSettings().data?.appearance?.mapStyle);
}

/** Writes a distance in the account's unit (kilometres until its settings are there). */
export function useFormatDistance(): (meters: number) => string {
  const unit = useSettings().data?.appearance?.distanceUnit === "mi" ? "mi" : "km";
  return (meters) => formatDistance(meters, unit);
}

/**
 * A short vibration for something grabbed or swiped, unless the account turned them off. Read
 * when it happens, not watched: every row of a list asks.
 */
export function useHaptics(): (strength: "light" | "medium") => void {
  const query = useQueryClient();
  return (strength) => {
    const settings = query.getQueryData<identity.Settings>(settingsKeys.settings);
    if (settings?.appearance?.haptics === false) return;
    const style = {
      light: Haptics.ImpactFeedbackStyle.Light,
      medium: Haptics.ImpactFeedbackStyle.Medium,
    };
    void Haptics.impactAsync(style[strength]).catch(() => {});
  };
}
