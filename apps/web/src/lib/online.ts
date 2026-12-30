import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/**
 * Whether the device has a network connection. `false` is certain; `true`
 * only means the device is connected to something, not that Tokuly can be
 * reached.
 */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, isOnline, () => true);
}

/** The same, for what is said once; true on the server. TanStack Query's own takes a page that was opened offline for online. */
export const isOnline = (): boolean => navigator.onLine !== false;
