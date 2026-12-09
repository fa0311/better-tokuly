import type { AnyRouter } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * The back button closes the topmost overlay instead of leaving the page under it.
 *
 * Each open overlay owns one history entry above the page's own: the page's URL and router state
 * again, marked with how many overlays are open (`tokulyOverlay`). Back pops one entry, and the
 * overlay above that depth closes. Closing an overlay any other way (outside tap, Escape, its
 * close control, a drag, the code) removes its entry again, so no stale entry is left to make a
 * later back press do nothing.
 *
 * The router never sees these entries: they are pushed with the browser's own `pushState`
 * (the router wraps the instance's), and a pop between two entries of the same router entry is
 * stopped before the router's listener (same key: nothing to navigate). A pop that moves to
 * another router entry is a navigation; open overlays close with it.
 *
 * - A reload with overlay entries on top drops them (no overlay is open after a reload).
 * - An overlay that refuses to close (`dismissible: false`: an answer on its way, a ringing call)
 *   gets its entry back, so a second back press does not leave the page either.
 * - The app's own back controls (`router.history.back()`) skip the overlay entries and go to the
 *   previous page.
 */

const MARK = "tokulyOverlay";

interface Overlay {
  close(): void;
  dismissible: boolean;
}

/** Open overlays, bottom first. */
const stack: Overlay[] = [];
let router: AnyRouter | undefined;
/** A pop we started to remove entries; it closes nothing. */
let expectingPop = false;
let expectingPopTimer: ReturnType<typeof setTimeout> | undefined;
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
}

function go(delta: number): void {
  expectingPop = true;
  clearTimeout(expectingPopTimer);
  // A pop that never comes (nothing to go back to) must not swallow the next real one.
  expectingPopTimer = setTimeout(() => {
    expectingPop = false;
  }, 1000);
  window.history.go(delta);
}

/** Brings the overlay entries on top of the current router entry to the number of open overlays. */
function sync(): void {
  if (!router || expectingPop) return;
  router.history.flush();
  const state = window.history.state as State;
  // The router is between a navigation and the browser; it calls again when it has settled.
  if (keyOf(state) !== routerKey()) return;
  const depth = depthOf(state);
  if (depth > stack.length) go(stack.length - depth);
  for (let next = depth + 1; next <= stack.length; next++) pushEntry(next);
}

/**
 * After closes: on the next task, so that a navigation started in the same handler (a link inside
 * a menu) has reached the browser first and its entry is not taken back.
 */
function schedule(): void {
  clearTimeout(scheduled);
  scheduled = setTimeout(sync, 0);
}

function onPopState(event: PopStateEvent): void {
  if (!router) return;
  const state = event.state as State;
  const from = navigatedFrom;
  navigatedFrom = undefined;
  if (keyOf(state) !== routerKey()) {
    // Another router entry: a navigation, the router's to handle. What was open over the page
    // closes; the entries settle once the router has moved (or a blocker has kept it).
    navigatedFrom = routerKey() as string | undefined;
    for (const overlay of [...stack].reverse()) if (overlay.dismissible) overlay.close();
    schedule();
    return;
  }
  // The router's blocker putting back the entry a navigation left: the router's own pop.
  if (from !== undefined && from === routerKey() && !expectingPop) return;
  event.stopImmediatePropagation();
  if (expectingPop) {
    expectingPop = false;
    clearTimeout(expectingPopTimer);
    sync();
    return;
  }
  const depth = depthOf(state);
  for (let index = stack.length - 1; index >= depth; index--) {
    const overlay = stack[index]!;
    if (!overlay.dismissible) continue;
    stack.splice(index, 1);
    overlay.close();
  }
  // Entries back for overlays that stay, or away for ones above a depth jumped over.
  schedule();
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
  // Capture listeners on the window run before the router's (a plain listener), so a pop between
  // overlay entries can be kept from it.
  window.addEventListener("popstate", onPopState, { capture: true });
  // A navigation by the router leaves the open overlays without an entry above the new one, or
  // lands on entries of overlays that have closed.
  next.history.subscribe(schedule);
  // The app's back controls leave the page, not the topmost overlay.
  const history = next.history;
  const back = history.back.bind(history);
  history.back = (options?: Parameters<typeof back>[0]) => {
    const state = window.history.state as State;
    const depth = keyOf(state) === routerKey() ? depthOf(state) : 0;
    if (depth > 0) history.go(-(depth + 1), options);
    else back(options);
  };
  // Entries left by a reload.
  schedule();
}

/** Whether `followOverlays` has run (it has not in unit tests and on the server). */
function following(): boolean {
  return router !== undefined;
}

/**
 * Gives an open overlay a history entry, so that back closes it. `close` is called when back is
 * pressed over it (unless `dismissible` is false), and whenever the router leaves the page.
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
    return () => {
      const index = stack.indexOf(overlay);
      if (index === -1) return;
      stack.splice(index, 1);
      schedule();
    };
  }, [open]);
}
