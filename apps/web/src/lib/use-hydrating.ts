import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Whether React is hydrating the calling component: it reads the server snapshot only then. */
export function useHydrating(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
}
