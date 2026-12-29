import { useQueryClient } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { formatDistance } from "@tokuly/core/format";
import type { MapStyleId } from "@tokuly/core/map";
import {
  autoplays,
  distanceUnitOf,
  livelinessFactor,
  livelinessOf,
  mapStyleOf,
  vibrates,
} from "@tokuly/core/settings";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { Vibration } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { settingsKeys, useSettings } from "./data";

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
 * Whether videos in feeds start by themselves; undefined until the account's settings are there,
 * so nothing starts that the account wants still.
 */
export function useAutoplay(): boolean | undefined {
  const settings = useSettings();
  return settings.isLoading ? undefined : autoplays(settings.data);
}

/**
 * How lively motion may be: the account's ドパガキ度 as a factor (0 to 1.6), and 0 when the phone
 * asks for less motion. Durations, distances and how many sparks fly are multiplied by it.
 */
export function useLiveliness(): number {
  const level = livelinessOf(useSettings().data);
  return useReducedMotion() ? 0 : livelinessFactor(level);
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

/** Vibrates for so long and rests for so long, in turns, unless the account turned vibration off. */
export function useVibrate(): (pattern: readonly number[]) => void {
  const query = useQueryClient();
  return (pattern) => {
    // The phone's own begins with a rest.
    if (vibrates(query.getQueryData<identity.Settings>(settingsKeys.settings)))
      Vibration.vibrate([0, ...pattern]);
  };
}
