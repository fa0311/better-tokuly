import { GRAVITY, shakeListener } from "@tokuly/core/map";
import { Accelerometer } from "expo-sensors";
import { useEffect } from "react";
import { useMe } from "#/features/session/store";
import { useWatched } from "./happenings/watched";
import { tryBump } from "./nudges";

/** Often enough for the peak of a shake, which swings a few times a second. */
const EVERY_MS = 33;

/**
 * Shaking the phone while the map is looked at is a bump, as on the web; what counts as a shake is
 * `shakeListener` of `@tokuly/core/map`. The accelerometer asks for no permission, on neither system.
 */
export function useShakeToBump(): void {
  const myId = useMe()?.user?.id;
  const watched = useWatched();
  useEffect(() => {
    if (!watched) return;
    const hear = shakeListener((intensity) => void tryBump(myId, intensity));
    Accelerometer.setUpdateInterval(EVERY_MS);
    // It measures in g.
    const listening = Accelerometer.addListener(({ x, y, z }) =>
      hear({ x: x * GRAVITY, y: y * GRAVITY, z: z * GRAVITY }),
    );
    return () => listening.remove();
  }, [myId, watched]);
}
