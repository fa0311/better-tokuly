import type { AnyRouter, RouterHistory } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useAttention } from "./use-attention";

/**
 * The back button closes the topmost overlay instead of leaving the page under it.
 *
 * Each open overlay owns one history entry above the page's own: the page's URL and router state
 * again, marked with its depth (`tokulyOverlay`). Back pops one entry, and the overlays above that
 * depth close. The router never sees these entries: they are pushed with the browser's own
 * `pushState` (the router wraps the instance's), and a pop between two entries of the same router
 * entry is nothing to navigate (same key). Where the router's listener still hears that pop
 * (listeners on the window may run in the order they were added, and the router's came first), its
 * blockers are told to let it through: a page that asks before it is left (an upload under way)
 * does not ask when back closes an overlay over it. A pop that moves to another router entry is a
 * navigation; open overlays close with it.
 *
 * Nothing here ever moves through the history by itself, except in answer to a back or forward
 * press: a traversal is asynchronous, and one started when an overlay closes would cancel a
 * navigation started in the same moment (a link inside a sheet, Escape and then a link). So an
 * overlay that closes any other way (outside tap, Escape, its close control, a drag, the code)
 * leaves its entry in place as a spare:
 *
 * - the next overlay opened on the page takes it instead of pushing one;
 * - the router's next push replaces it, so a page reached from an overlay sits right above the page
 *   it was opened on;
 * - a back press that lands on it and has nothing left to close goes on to the page before, so
 *   every press does what it shows.
 *
 * An overlay that refuses to close (`dismissible: false`: an answer on its way, a ringing call)
 * gets its entry back, so a second back press does not leave the page either. The app's own back
 * controls (`router.history.back()`) skip the overlay entries and go to the previous page.
 */

const MARK = "tokulyOverlay";

interface Overlay {
  close(): void;
  dismissible: boolean;
}

/** Open overlays, bottom first. */
const stack: Overlay[] = [];
const watchers = new Set<() => void>();

/** How many overlays are open: each closes on a back press before the page is left. */
export function openOverlays(): number {
  return stack.length;
}

/** Calls `listener` whenever an overlay opened or closed; the function it returns stops that. */
export function watchOverlays(listener: () => void): () => void {
  watchers.add(listener);
  return () => watchers.delete(listener);
}

function changed(): void {
  for (const watcher of watchers) watcher();
}
let router: AnyRouter | undefined;
/** The depth of the entry the browser is on, as last seen: tells a back pop from a forward one. */
let here = 0;
/** The router's key before a navigation by back, while its blockers may still undo it. */
let navigatedFrom: string | undefined;
let scheduled: ReturnType<typeof setTimeout> | undefined;

type State = Record<string, unknown> | null;

function depthOf(state: State): number {
  const depth = state?.[MARK];
  return typeof depth === "number" ? depth : 0;
}

function keyOf(state: State): unknown {
  return state?.__TSR_key;
}

function routerKey(): unknown {
  return router?.history.location.state.__TSR_key;
}

function pushEntry(depth: number): void {
  const state = { ...(window.history.state as State), [MARK]: depth };
  // The router wraps `window.history.pushState` and would take this for a navigation.
  History.prototype.pushState.call(window.history, state, "");
  here = depth;
}

/** Pushes an entry for each open overlay that has none above the current router entry. */
function sync(): void {
  if (!router) return;
  router.history.flush();
  const state = window.history.state as State;
  // The router is between a navigation and the browser; it calls again when it has settled.
  if (keyOf(state) !== routerKey()) return;
  here = depthOf(state);
  for (let next = here + 1; next <= stack.length; next++) pushEntry(next);
}

/** After closes and navigations: once the router has written its entry to the browser. */
function schedule(): void {
  clearTimeout(scheduled);
  scheduled = setTimeout(sync, 0);
}

function onPopState(event: PopStateEvent): void {
  if (!router) return;
  const state = event.state as State;
  const from = navigatedFrom;
  navigatedFrom = undefined;
  const before = here;
  here = depthOf(state);
  if (keyOf(state) !== routerKey()) {
    // Another router entry: a navigation, the router's to handle. What was open over the page
    // closes; overlays that stay get their entries once the router has moved (or a blocker has
    // kept it).
    navigatedFrom = routerKey() as string | undefined;
    for (const overlay of [...stack].reverse()) if (overlay.dismissible) overlay.close();
    schedule();
    return;
  }
  // The router's blocker putting back the entry a navigation left: the router's own pop.
  if (from !== undefined && from === routerKey()) return;
  event.stopImmediatePropagation();
  // Forward onto an entry whose overlay has closed: it stays a spare.
  if (here >= before) return;
  let closed = false;
  for (let index = stack.length - 1; index >= here; index--) {
    const overlay = stack[index]!;
    if (!overlay.dismissible) continue;
    stack.splice(index, 1);
    overlay.close();
    closed = true;
  }
  if (!closed && here >= stack.length) {
    // Back left a spare entry. The press is for the topmost overlay, or, with none open, for the
    // page itself: on to the entry below the page's.
    const top = stack.at(-1);
    if (top?.dismissible) {
      stack.pop();
      top.close();
    } else if (!top) {
      window.history.go(-(here + 1));
      return;
    }
  }
  // Entries back for overlays that stay.
  schedule();
  changed();
}

/**
 * Ties the open overlays to the router's history. Called once, on the client, with the app's
 * router.
 */
export function followOverlays(next: AnyRouter): void {
  if (router) {
    router = next;
    return;
  }
  router = next;
  here = depthOf(window.history.state as State);
  // Where capture listeners on the window run first, a pop between overlay entries is kept from the
  // router's listener; where they run in the order added, its blockers let it through (below).
  window.addEventListener("popstate", onPopState, { capture: true });
  const history: RouterHistory = next.history;
  // A navigation by the router leaves the open overlays without an entry above the new one.
  history.subscribe(schedule);
  // A pop between overlay entries of one router entry leaves nothing to block.
  const block = history.block.bind(history);
  history.block = (blocker) =>
    block({
      ...blocker,
      blockerFn: (args) =>
        args.action !== "PUSH" &&
        args.action !== "REPLACE" &&
        args.nextLocation.state.__TSR_key === args.currentLocation.state.__TSR_key
          ? false
          : blocker.blockerFn(args),
    });
  // The router's push from an overlay entry takes that entry's place, so the page reached from an
  // overlay sits right above the page it was opened on, and no closed overlay's entry is left
  // between them. These are the router's own wrappers of the browser's functions.
  const push = window.history.pushState;
  const replace = window.history.replaceState;
  window.history.pushState = function (this: History, ...args) {
    const fromOverlay = here > 0 && keyOf(args[0] as State) !== undefined;
    (fromOverlay ? replace : push).apply(this, args);
    here = depthOf(window.history.state as State);
  };
  window.history.replaceState = function (this: History, ...args) {
    replace.apply(this, args);
    here = depthOf(window.history.state as State);
  };
  // The app's back controls leave the page, not the topmost overlay.
  const back = history.back.bind(history);
  history.back = (options?: Parameters<typeof back>[0]) => {
    const state = window.history.state as State;
    const depth = keyOf(state) === routerKey() ? depthOf(state) : 0;
    if (depth > 0) history.go(-(depth + 1), options);
    else back(options);
  };
}

/** Whether `followOverlays` has run (it has not in unit tests and on the server). */
function following(): boolean {
  return router !== undefined;
}

/**
 * Gives an open overlay a history entry, so that back closes it. `close` is called when back is
 * pressed over it (unless `dismissible` is false), and when a back or forward press moves to
 * another page. A navigation forward (a link inside the overlay, `navigate`) does not close it:
 * what opens a page from inside an overlay closes the overlay itself (the identity components'
 * `onOpen`, a link's `onClick`).
 *
 * While it is open the person is busy with it: what the page would do by itself waits
 * (`@tokuly/core/attention`).
 */
export function useBackToClose(
  open: boolean,
  close: () => void,
  { dismissible = true }: { dismissible?: boolean } = {},
): void {
  const latest = useRef({ close, dismissible });
  useLayoutEffect(() => {
    latest.current = { close, dismissible };
  });
  useAttention(open);
  useEffect(() => {
    if (!open || !following()) return;
    const overlay: Overlay = {
      close: () => latest.current.close(),
      get dismissible() {
        return latest.current.dismissible;
      },
    };
    stack.push(overlay);
    // Opening pushes at once, inside the tap that opened it (browsers may skip entries pushed
    // without one).
    sync();
    changed();
    return () => {
      const index = stack.indexOf(overlay);
      if (index !== -1) stack.splice(index, 1);
      // Its entry stays as a spare.
      changed();
    };
  }, [open]);
}
