import type { LatLng } from "@tokuly/core/places";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { askPermission } from "#/components/permission";
import { currentPosition, permissionState } from "#/lib/permissions";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";

export interface KnownPosition {
  position: LatLng | null;
  /** The browser may tell, and has not yet. */
  reading: boolean;
  /**
   * Asks for it, from a tap: the explanation first where it has not been allowed yet. A device that
   * may tell and cannot is said.
   */
  locate(): void;
}

/**
 * The device's position for a screen that is better with it and works without: what the live map
 * knows already, else read by itself only where the browser allows it. Nobody is asked before
 * they press what needs it (`locate`, with `reason` in the explanation).
 */
export function useKnownPosition(enabled: boolean, reason?: string): KnownPosition {
  const { t } = useTranslation("places");
  const tracked = useLocations((state) => state.own);
  const [read, setRead] = useState<LatLng | null>(null);
  const [reading, setReading] = useState(true);
  const known = tracked !== null;
  const ask = async (current: () => boolean) => {
    setReading(true);
    try {
      const { coords } = await currentPosition({
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 60_000,
      });
      if (current()) setRead({ lat: coords.latitude, lng: coords.longitude });
      return true;
    } catch {
      // Not found or not allowed: the screen goes on without.
      return false;
    } finally {
      if (current()) setReading(false);
    }
  };
  useEffect(() => {
    if (!enabled || known) return;
    let live = true;
    void permissionState("location").then((state) => {
      if (!live) return;
      if (state === "granted") void ask(() => live);
      else setReading(false);
    });
    return () => {
      live = false;
    };
  }, [enabled, known]);
  const position = tracked ? { lat: tracked.lat, lng: tracked.lng } : read;
  return {
    position,
    reading: reading && !position,
    locate: () =>
      void askPermission("location", { reason }).then(async (granted) => {
        if (granted && !(await ask(() => true))) toast.error(t("editor.noPosition"));
      }),
  };
}
