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

/** What is seen of a person who is on the page still, or came back to it. */
const STAYS = ["pointerdown", "keydown", "focus", "pageshow"] as const;

/** Resolves once the person is seen to be on the page after all. */
function stays(): Promise<void> {
  return new Promise((resolve) => {
    const seen = new AbortController();
    const here = (event: Event) => {
      // A page whose loads are ended as it is left may still be told that it is loaded; only one brought back is `persisted`.
      if (event.type === "pageshow" && !(event as PageTransitionEvent).persisted) return;
      seen.abort();
      resolve();
    };
    for (const sign of STAYS) window.addEventListener(sign, here, { signal: seen.signal });
  });
}

/**
 * Loads code something waits on right now: a player about to play, what a tap
 * opens. A load that fails, after the check for a gone build
 * (`reloadIfRedeployed`), rejects with a `NetworkError`, so `errorMessage`
 * asks to check the connection; nothing keeps the failure, and the next call
 * loads again. Code nobody waits on loads with `loadModule`, which tries
 * again by itself.
 *
 * A page that is left has its loads ended by the browser. That is no failure, and what stands in for the code (a film's
 * plain file) would be loaded for nobody: the load says nothing, unless the person is seen to have stayed. Where they
 * were asked whether to leave, they may have said no, and it fails as any other.
 *
 * Firefox alone ends the loads before it knows whether another page comes. Where none does (the address is a file to
 * save, or its answer is empty) it tells the page nothing, so what waits for the code goes on waiting until the person's
 * next press, key or return to the window.
 */
export function loadNow<T>(load: () => Promise<T>): Promise<T> {
  const loading = load();
  const ended = new AbortController();
  let leave: BeforeUnloadEvent | undefined;
  // Code is also loaded where there is no page to leave.
  if (typeof window !== "undefined")
    window.addEventListener(
      "beforeunload",
      (event) => {
        leave = event;
      },
      { signal: ended.signal },
    );
  return loading.then(
    (module) => {
      ended.abort();
      return module;
    },
    (error: unknown) => {
      ended.abort();
      const fail = (): never => {
        void reloadIfRedeployed();
        throw new NetworkError("code failed to load", { cause: error });
      };
      return leave && !leave.defaultPrevented ? stays().then(fail) : fail();
    },
  );
}
