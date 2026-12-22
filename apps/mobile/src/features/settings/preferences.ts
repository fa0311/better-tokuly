import { useQueryClient } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { formatDistance } from "@tokuly/core/format";
import type { MapStyleId } from "@tokuly/core/map";
import { autoplays, distanceUnitOf, mapStyleOf, vibrates } from "@tokuly/core/settings";
import * as Haptics from "expo-haptics";
import { settingsKeys, useSettings } from "./data";

/** The account's map style. */
export function usePreferredMapStyle(): MapStyleId {
  return mapStyleOf(useSettings().data);
}

/** Writes a distance in the account's unit (kilometres until its settings are there). */
export function useFormatDistance(): (meters: number) => string {
  const unit = distanceUnitOf(useSettings().data);
  return (meters) => formatDistance(meters, unit);
}

/**
 * Whether videos in feeds start by themselves; undefined until the account's settings are there,
 * so nothing starts that the account wants still.
 */
export function useAutoplay(): boolean | undefined {
  const settings = useSettings();
  return settings.isLoading ? undefined : autoplays(settings.data);
}

/**
 * A short vibration for something grabbed or swiped, unless the account turned them off. Read
 * when it happens, not watched: every row of a list asks.
 */
export function useHaptics(): (strength: "light" | "medium") => void {
  const query = useQueryClient();
  return (strength) => {
    if (!vibrates(query.getQueryData<identity.Settings>(settingsKeys.settings))) return;
    const style = {
      light: Haptics.ImpactFeedbackStyle.Light,
      medium: Haptics.ImpactFeedbackStyle.Medium,
    };
    void Haptics.impactAsync(style[strength]).catch(() => {});
  };
}
