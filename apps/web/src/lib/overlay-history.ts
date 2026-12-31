import type { AnyRouter, RouterHistory } from "@tanstack/react-router";
import {
  createContext,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { askUnsent, holdsUnsent, keepUnsent, useUnsent } from "./unsent";
import { useAttention } from "./use-attention";

/**
 * The back button closes the topmost overlay instead of leaving the page under it.
 *
 * Each open overlay owns one history entry above the page's own: the page's URL and router state
 * again, marked with its depth (`tokulyOverlay`). Back pops one entry, and the overlays above that
 * depth close. The router never sees these entries: they are pushed with the browser's own
 * `pushState` (the router wraps the instance's), and a pop between two entries of the same router
 * entry is nothing to navigate (same key). `hearBackFirst` listens before the router does, because
 * the window calls its listeners in the order they were added, and keeps such a pop from it: the
 * router would take an overlay's address for the page's, and a page that asks before it is left (an
 * upload under way) would ask when back closes an overlay over it. A pop that moves to another
 * router entry is a navigation; open overlays close with it. One that comes back to the page still
 * drawn, before the page that was opened from it had come, leaves them: that page never went.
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
 * An overlay may have an address of its own (`address`: a place's sheet on the map). Its entry
 * carries it, so a reload or a copied address comes back to the overlay, while the page's entry
 * below keeps the page's own. The router is not told: to it the page has not changed.
 *
 * An overlay that refuses to close (`dismissible: false`: an answer on its way, a ringing call)
 * gets its entry back, so a second back press does not leave the page either. The app's own back
 * controls (`router.history.back()`) skip the overlay entries and go to the previous page.
 */

const MARK = "tokulyOverlay";

/** The Escape presses an open overlay has closed on: one press closes one. */
const taken = new WeakSet<Event>();

export interface Overlay {
  close(): void;
  dismissible: boolean;
  /** What is in it, on the screen. */
  element(): Element | null;
  /** It goes with the page it was opened on (`lib/followed-link.ts`). */
  ofPage: boolean;
  /** A state of the page, not something over it: a followed link leaves it. */
  state: boolean;
  /** The page's address asks for it: a link to that address opens it. */
  named: boolean;
  /** What the browser's address says while this is the topmost with one. */
  address?: string;
}

/** Open overlays, bottom first. */
const stack: Overlay[] = [];
const watchers = new Set<() => void>();

/** How many overlays are open: each closes on a back press before the page is left. */
export function openOverlays(): number {
  return stack.length;
}

/** What is open, bottom first. */
export const overlaysOpen = (): readonly Overlay[] => [...stack];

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

/**
 * Whether the router has gone to another page that is not drawn yet. The overlays still open are of the page
 * being left: an entry for one would lie above the new page's, and a back press would close it and let the
 * new page come all the same.
 */
function leaving(): boolean {
  const { location, resolvedLocation } = router!.state;
  return (
    resolvedLocation !== undefined && resolvedLocation.state.__TSR_key !== location.state.__TSR_key
  );
}

/** The address of the entry at `depth`: of the topmost overlay up to it that has one, else the page's. */
function addressAt(depth: number): string | undefined {
  const own = stack.slice(0, depth).findLast((overlay) => overlay.address !== undefined);
  return own?.address ?? router?.history.location.href;
}

function pushEntry(depth: number): void {
  const state = { ...(window.history.state as State), [MARK]: depth };
  // The router wraps `window.history.pushState` and would take this for a navigation.
  History.prototype.pushState.call(window.history, state, "", addressAt(depth));
  here = depth;
}

/** An overlay's entry says what is open now; the page's own is the router's to write. */
function writeAddress(): void {
  const wanted = addressAt(here);
  const { pathname, search, hash } = window.location;
  if (here === 0 || wanted === undefined || wanted === pathname + search + hash) return;
  History.prototype.replaceState.call(window.history, window.history.state, "", wanted);
}

/** Pushes an entry for each open overlay that has none above the current router entry. */
function sync(): void {
  if (!router) return;
  router.history.flush();
  const state = window.history.state as State;
  // The router is between a navigation and the browser; it calls again when it has settled.
  if (keyOf(state) !== routerKey() || leaving()) return;
  here = depthOf(state);
  for (let next = here + 1; next <= stack.length; next++) pushEntry(next);
  writeAddress();
}

/** After closes and navigations: once the router has written its entry to the browser. */
function schedule(): void {
  clearTimeout(scheduled);
  scheduled = setTimeout(sync, 0);
}

/** Whether an overlay the person closes has something unsent in it: then it stays, and they are asked. */
function asksFirst(overlay: Overlay): boolean {
  if (!overlay.dismissible || !holdsUnsent(overlay.element())) return false;
  // The press that answered an open question is not one for what lies under it.
  if (!useUnsent.getState().question)
    askUnsent(() => {
      if (overlay.dismissible) overlay.close();
    }, keepUnsent(overlay.element()));
  return true;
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
    const isDrawn = keyOf(state) === router.state.resolvedLocation?.state.__TSR_key;
    if (!isDrawn)
      for (const overlay of [...stack].reverse()) if (overlay.dismissible) overlay.close();
    schedule();
    return;
  }
  // The router's blocker putting back the entry a navigation left: the router's own pop.
  if (from !== undefined && from === routerKey()) return;
  event.stopImmediatePropagation();
  // Forward onto an entry whose overlay has closed: it stays a spare.
  if (here >= before) {
    schedule();
    return;
  }
  let closed = false;
  for (let index = stack.length - 1; index >= here; index--) {
    const overlay = stack[index]!;
    if (!overlay.dismissible) continue;
    closed = asksFirst(overlay);
    // It stays until the answer, with what is under it.
    if (closed) break;
    stack.splice(index, 1);
    overlay.close();
    closed = true;
  }
  if (!closed && here >= stack.length) {
    // Back left a spare entry. The press is for the topmost overlay, or, with none open, for the
    // page itself: on to the entry below the page's.
    const top = stack.at(-1);
    if (top?.dismissible) {
      if (!asksFirst(top)) {
        stack.pop();
        top.close();
      }
    } else if (!top) {
      window.history.go(-(here + 1));
      return;
    }
  }
  // Entries back for overlays that stay.
  schedule();
  changed();
}

/** Listens for back and forward presses. Called once, on the client, before the router is made. */
export function hearBackFirst(): void {
  window.addEventListener("popstate", onPopState, { capture: true });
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
  const history: RouterHistory = next.history;
  // A navigation by the router leaves the open overlays without an entry above the new one.
  history.subscribe(schedule);
  next.subscribe("onResolved", schedule);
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

/** Whether an overlay in here goes with the page; not in what the signed-in frame holds over every page. */
export const OfPage = createContext(true);

/**
 * Whether what is drawn here lies in something open over the page that asks, as it closes, about what is unsent in
 * it (`element` of `useBackToClose`). Then nothing else asks about the same work: `components/leave-guard.tsx`.
 */
export const InOverlay = createContext(false);

/** How an overlay closes, besides by its own controls. */
interface Closing {
  dismissible?: boolean;
  address?: string;
  element?: RefObject<Element | null>;
  state?: boolean;
  named?: boolean;
}

/** Whether `followOverlays` has run (it has not in unit tests and on the server). */
function following(): boolean {
  return router !== undefined;
}

/**
 * Gives an open overlay a history entry, so that back closes it. `close` is called when back is
 * pressed over it (unless `dismissible` is false), and when a back or forward press moves to
 * another page. `address` is where the overlay is found again after a reload. A link that is
 * followed, inside it or anywhere, closes it (`lib/followed-link.ts`): `element` is asked for
 * what is unsent in it. A `navigate` of the code does not: that code closes what it has to.
 *
 * The function it returns is asked as Base UI is about to close the overlay (`stays`): whether it is to
 * stay, for now. It does with something unsent in it (`lib/unsent.ts`), about which the person is asked; and
 * for an Escape meant for an overlay above this one, which the key then goes on to: only the topmost one
 * closes. Base UI knows that for an overlay drawn inside another; for two side by side (a question
 * asked once more) both hear the key until the focus has moved into the upper one.
 *
 * While it is open the person is busy with it: what the page would do by itself waits
 * (`@tokuly/core/attention`).
 */
export function useBackToClose(
  open: boolean,
  close: () => void,
  { dismissible = true, address, element, state = false, named = false }: Closing = {},
): (details: ChangeDetails) => boolean {
  const own = useRef<Overlay>(undefined);
  const ofPage = useContext(OfPage);
  const now = { close, dismissible, address, element, state, named, ofPage };
  const latest = useRef(now);
  useLayoutEffect(() => {
    latest.current = now;
  });
  useAttention(open);
  useEffect(() => {
    if (!open || !following()) return;
    const overlay: Overlay = {
      close: () => latest.current.close(),
      get dismissible() {
        return latest.current.dismissible;
      },
      get address() {
        return latest.current.address;
      },
      element: () => latest.current.element?.current ?? null,
      get ofPage() {
        return latest.current.ofPage;
      },
      get state() {
        return latest.current.state;
      },
      get named() {
        return latest.current.named;
      },
    };
    stack.push(overlay);
    own.current = overlay;
    // Opening pushes at once, inside the tap that opened it (browsers may skip entries pushed
    // without one).
    sync();
    changed();
    return () => {
      const index = stack.indexOf(overlay);
      if (index !== -1) stack.splice(index, 1);
      own.current = undefined;
      // Its entry stays as a spare, with the address of what is below.
      schedule();
      changed();
    };
  }, [open]);
  useEffect(() => {
    if (open && address !== undefined && following()) schedule();
  }, [open, address]);
  return useCallback((details) => {
    if (details.reason === "escape-key") {
      const press = details.event;
      if (taken.has(press) || (own.current && stack.at(-1) !== own.current)) {
        details.cancel();
        details.allowPropagation();
        return true;
      }
      taken.add(press);
    }
    if (!own.current || !asksFirst(own.current)) return false;
    details.cancel();
    return true;
  }, []);
}

/** What Base UI says about a change, as far as `useBackToClose` reads it. */
interface ChangeDetails {
  reason: string;
  event: Event;
  cancel(): void;
  allowPropagation(): void;
}
