import { useEffect, useRef, useSyncExternalStore } from "react";
import { AppState } from "react-native";

let fullScreenVideo = false;
const watching = new Set<() => void>();

/**
 * A video is shown full screen, or no longer. Android does it in a window of its own over the app's
 * and says the app is in the background meanwhile; it still is what the person looks at.
 */
export function setFullScreenVideo(shown: boolean): void {
  fullScreenVideo = shown;
  for (const changed of watching) changed();
}

const subscribe = (changed: () => void) => {
  watching.add(changed);
  const subscription = AppState.addEventListener("change", changed);
  return () => {
    watching.delete(changed);
    subscription.remove();
  };
};

/**
 * Whether the app is the one being used ("active"): what is read, seen or marked as seen needs
 * this. Under the notification shade or the app switcher (iOS "inactive") it is false.
 */
export function useAppActive(): boolean {
  return useSyncExternalStore(subscribe, () => AppState.currentState === "active");
}

/**
 * Whether the app is still on screen (not in the background): what plays goes on under the
 * notification shade or a system dialog, and stops once the app is left.
 */
export function useAppInFront(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => fullScreenVideo || AppState.currentState !== "background",
  );
}

/**
 * Calls `back` each time the app comes back to the front: what may have changed outside the app
 * (a permission in the settings, a payment in the browser) is read again. `enabled: false`
 * listens to nothing. The newest `back` is the one called.
 */
export function useOnAppActive(back: () => void, enabled = true): void {
  const latest = useRef(back);
  latest.current = back;
  useEffect(() => {
    if (!enabled) return;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") latest.current();
    });
    return () => subscription.remove();
  }, [enabled]);
}
