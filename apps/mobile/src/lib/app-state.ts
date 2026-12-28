import { useEffect, useRef, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { isOnScreen, watchOnScreen } from "#/platform/on-screen";
import { keepTimers } from "#/platform/timers";

/** Calls `changed` whenever the app comes to the front, leaves it, comes on screen or leaves it. */
export function watchApp(changed: () => void): () => void {
  const subscription = AppState.addEventListener("change", changed);
  const stop = watchOnScreen(changed);
  return () => {
    subscription.remove();
    stop();
  };
}

/**
 * Android pauses the app's own window under a full-screen video, a small window or a question of the
 * system, and every timer with it. As long as the app is seen, its timers go on: the watching of a
 * video or a stream is reported by them.
 */
let release: (() => void) | undefined;
watchApp(() => {
  const paused = AppState.currentState === "background" && isOnScreen();
  if (paused === Boolean(release)) return;
  release?.();
  release = paused ? keepTimers() : undefined;
});

/**
 * Whether the app is the one being used ("active"): what is read, seen or marked as seen needs
 * this. Under the notification shade or the app switcher (iOS "inactive") it is false.
 */
export function useAppActive(): boolean {
  return useSyncExternalStore(watchApp, () => AppState.currentState === "active");
}

/**
 * Whether the app is still on screen: what plays goes on under the notification shade, a system
 * dialog, full screen and in a small window, and stops once the app is left.
 */
export function useAppInFront(): boolean {
  return useSyncExternalStore(watchApp, isOnScreen);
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
