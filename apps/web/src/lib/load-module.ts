import { NetworkError } from "@tokuly/core/errors";
import { reloadIfRedeployed } from "./deploy";
import { whenServed } from "./when-served";

/**
 * Code split off the app's entry loads through here, or through what is built
 * on it (`onDemand`, `onFramesLoading`): a bare `import()` has no way out of
 * a failure, so it fails lint (`lint/no-bare-import.grit`).
 */

/**
 * Loads a piece of code split off the app's entry (a feature's chunk). A
 * load that fails, because the connection dropped or the server was away
 * right then, is tried again once the server hands out code again
 * (`whenServed`), so a missing chunk leaves only its own part off for a
 * while: never the app's error screen. A chunk gone with a deploy never
 * comes back: then the page reloads into the new build (`reloadIfRedeployed`).
 *
 * `loaded` runs once, with the module. The returned function stops trying.
 */
export function loadModule<T>(load: () => Promise<T>, loaded: (module: T) => void): () => void {
  let current = true;
  let stopWaiting = () => {};
  const attempt = () => {
    load().then(
      (module) => {
        if (current) loaded(module);
      },
      () => {
        void reloadIfRedeployed();
        if (current) stopWaiting = whenServed(attempt);
      },
    );
  };
  attempt();
  return () => {
    current = false;
    stopWaiting();
  };
}

/**
 * Loads code something waits on right now: a player about to play, what a tap
 * opens. A load that fails, after the check for a gone build
 * (`reloadIfRedeployed`), rejects with a `NetworkError`, so `errorMessage`
 * asks to check the connection; nothing keeps the failure, and the next call
 * loads again. Code nobody waits on loads with `loadModule`, which tries
 * again by itself.
 */
export function loadNow<T>(load: () => Promise<T>): Promise<T> {
  return load().catch((error: unknown) => {
    void reloadIfRedeployed();
    throw new NetworkError("code failed to load", { cause: error });
  });
}
