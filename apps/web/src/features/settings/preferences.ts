import { useQueryClient } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { formatDistance } from "@tokuly/core/format";
import type { MapStyleId } from "@tokuly/core/map";
import { autoplays, distanceUnitOf, mapStyleOf, vibrates } from "@tokuly/core/settings";
import { useTranslation } from "#/lib/use-translation";
import { keys, useSettings } from "./data";

/** The account's map style. */
export function usePreferredMapStyle(): MapStyleId {
  return mapStyleOf(useSettings().data);
}

/** Writes a distance in the account's unit and the language shown (kilometres until its settings are there). */
export function useFormatDistance(): (meters: number) => string {
  const { i18n } = useTranslation();
  const unit = distanceUnitOf(useSettings().data);
  return (meters) => formatDistance(i18n.language, meters, unit);
}

/**
 * Whether a feed's video starts by itself. Not before the account's settings are read: a video
 * that started and then stopped is what the switch turns off.
 */
export function useAutoplay(): boolean {
  const settings = useSettings();
  return !settings.isLoading && autoplays(settings.data);
}

/**
 * Whether this device can vibrate for a page. A desktop browser has the function and no motor, so
 * a finger as the main pointer is asked for too; Safari has neither on any device.
 */
export function canVibrate(): boolean {
  return "vibrate" in navigator && window.matchMedia("(pointer: coarse)").matches;
}

/**
 * Vibrates, unless the account turned it off; the only way to `navigator.vibrate`. The setting is
 * read when it happens, not watched: every list that can be reordered asks.
 */
export function useVibrate(): (pattern: number | number[]) => void {
  const queryClient = useQueryClient();
  return (pattern) => {
    if (vibrates(queryClient.getQueryData<identity.Settings>(keys.settings)))
      navigator.vibrate?.(pattern);
  };
}
