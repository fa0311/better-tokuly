import { type FocusEvent, useCallback, useLayoutEffect, useRef } from "react";

/** A picture that links where the name beside it does is no stop of the keyboard (`tabIndex={-1}`). */
const CONTROL =
  ":is(a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex='0']):not([tabindex='-1'])";
const OVERLAY = "[role=dialog], [role=alertdialog], [role=menu]";
/** What can be named as the place when no control is left in it. */
const REGION = "section, [role=region], main";

/** Off, or out of sight where it still has its room (`DecisionPlace` of a row that is decided): it takes no focus. */
const isOff = (control: Element) =>
  control.matches(":disabled") || getComputedStyle(control).visibility !== "visible";
/** The first control in `part`, itself too, that takes the focus. */
const controlIn = (part: Element) =>
  [part, ...part.querySelectorAll(CONTROL)].find(
    (each): each is HTMLElement =>
      each instanceof HTMLElement && each.matches(CONTROL) && !isOff(each),
  );
const overlayOf = (at: Element | null) => at?.closest(OVERLAY);

/** Where a control stood: around it, from the inside out, and beside each of those. */
interface Place {
  control: HTMLElement;
  /** The page it stood on. */
  page: string;
  /** It stood in an overlay: where that was opened from, once the overlay is gone with it. */
  behind?: Place;
  /** Counts up with each overlay opened. */
  turn: number;
  around: { element: Element; after: Element[]; before: Element[] }[];
}

/** The place taken last: an overlay opened from another one stands behind it. */
let last: Place | undefined;

/** The overlays that are open, by their turn. */
const standing = new Set<number>();
let turns = 0;
/** One opened after it is still there: the focus is that one's, also while it is on nothing. */
const isUnder = (turn: number) => [...standing].some((other) => other > turn);

function placeOf(control: Element | null, turn: number): Place | undefined {
  if (!(control instanceof HTMLElement) || control === document.body) return;
  const overlay = overlayOf(control);
  let behind = overlay ? last : undefined;
  // Another one opened from the same overlay before: not what this one stands on.
  while (behind && overlayOf(behind.control) === overlay) behind = behind.behind;
  const end = overlay ?? control.closest("main") ?? document.body;
  const around: Place["around"] = [];
  let inner: Element = control;
  while (inner !== end && inner.parentElement) {
    const element = inner.parentElement;
    const all = Array.from(element.children);
    const at = all.indexOf(inner);
    around.push({ element, after: all.slice(at + 1), before: all.slice(0, at).reverse() });
    inner = element;
  }
  return { control, page: location.pathname, around, behind, turn };
}

const isThere = ({ control }: Place) => control.isConnected && !isOff(control);
/** On the next page nothing has its place. */
const isLeft = ({ page }: Place) => location.pathname !== page;

/** What stands there now that did not when it was opened: a form in the place of the button that asked for it. */
function between(element: Element, before: Element[], after: Element[]): Element[] {
  const now = Array.from(element.children);
  const from = now.findLastIndex((child) => before.includes(child)) + 1;
  const to = now.findIndex((child) => after.includes(child));
  return now.slice(from, to < 0 ? undefined : to);
}

/** What opened it, or the first control of what has its place now: what came after it, else before it, else what it stood in. */
function inPlaceOf(place: Place): HTMLElement | undefined {
  if (isThere(place)) return place.control;
  const { around, behind } = place;
  for (const { element, after, before } of around) {
    if (!element.isConnected) continue;
    for (const beside of [...between(element, before, after), ...after, ...before]) {
      if (!beside.isConnected || beside.closest("[inert]")) continue;
      const to = controlIn(beside);
      if (to) return to;
    }
    if (element.matches(REGION) && element instanceof HTMLElement) {
      element.tabIndex = -1;
      element.classList.add("outline-none");
      return element;
    }
  }
  return behind && inPlaceOf(behind);
}

/** Looks whenever the focus came somewhere or the page changed, in these `attributes` too, until it is told to stop. */
function onChange(look: () => void, attributes: string[]) {
  const changes = new MutationObserver(look);
  changes.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: attributes,
  });
  document.addEventListener("focusin", look);
  return () => {
    changes.disconnect();
    document.removeEventListener("focusin", look);
  };
}

/** Once what was opened from there is over: waits until the focus is somewhere, or has to be put there. */
function keep(place: Place) {
  const { control } = place;
  const over = () => {
    stop();
    document.removeEventListener("pointerdown", pressed, true);
  };
  const pressed = (event: Event) => {
    if (event.target instanceof Element && !overlayOf(event.target)) over();
  };
  const look = () => {
    if (isLeft(place)) return over();
    const at = document.activeElement;
    const nowhere = !at || at === document.body || (at === control && isOff(control));
    if (!nowhere) {
      if (at !== control && !overlayOf(at)) over();
    } else if (!isThere(place) && !isUnder(place.turn)) {
      over();
      inPlaceOf(place)?.focus({ preventScroll: true });
    }
  };
  const stop = onChange(look, ["disabled"]);
  document.addEventListener("pointerdown", pressed, true);
  return look;
}

/**
 * Where the keyboard goes on after a question, a form or a menu that took away what it was opened from (a row
 * deleted, a request sent or taken back), or left it off: at what has its place now, instead of the top of the page.
 * The focus goes back to a control that is still there; this is for the one that is not, whether it goes with the
 * answer or once the list was read again.
 *
 * `opener`: what opened it, where that is known; else what had the focus.
 *
 * Gives the `finalFocus` that goes with it: left to itself, Base UI falls back on whatever opened something
 * before, wherever on the page that is.
 */
export function useFocusPlace(open: boolean, opener?: () => HTMLElement | null | undefined) {
  const place = useRef<Place>(undefined);
  const turn = useRef(0);
  /** The overlay it was opened from, and itself, by the focus that is in it as it closes. */
  const own = useRef<(Element | null | undefined)[]>([]);
  useLayoutEffect(() => {
    if (!open) return;
    const now = ++turns;
    turn.current = now;
    standing.add(now);
    const taken = placeOf(opener?.() ?? document.activeElement, now);
    if (taken) last = taken;
    place.current = taken;
    const from = overlayOf(taken?.control ?? null);
    return () => {
      standing.delete(now);
      own.current = [from, overlayOf(document.activeElement)];
      if (taken) keep(taken);
    };
    // What opened it is asked once, as it opens.
  }, [open]);
  return useCallback(() => {
    const at = document.activeElement;
    if (isUnder(turn.current)) return false;
    // Asked once it has faded out: another one, opened and closed meanwhile, may have the focus and sees to it itself.
    const within = overlayOf(at);
    if (at && at !== document.body && !(within && own.current.includes(within))) return false;
    if (place.current && isLeft(place.current) && !isThere(place.current)) return false;
    return (place.current && inPlaceOf(place.current)) ?? true;
  }, []);
}

/**
 * Where the keyboard goes on after a button that is pressed with nothing opened by it, and is out of sight once its
 * row is `decided`: by the same rule. Gives what the part that hides its buttons has on it.
 */
export function useDecidedPlace(decided: boolean) {
  const place = useRef<Place>(undefined);
  useLayoutEffect(() => {
    // It is out of sight already: nothing that is still to come would say so.
    if (decided && place.current) keep(place.current)();
    place.current = undefined;
  }, [decided]);
  return {
    // Taken as it comes to the button: pressed, that is off until the answer is there, and off it has no focus.
    // What a menu of the row draws elsewhere has a place of its own (`useFocusPlace`).
    onFocus: ({ target, currentTarget }: FocusEvent) => {
      if (currentTarget.contains(target)) place.current = placeOf(target, turns);
    },
    onBlur: ({ relatedTarget }: FocusEvent) => {
      if (relatedTarget && !overlayOf(relatedTarget as Element)) place.current = undefined;
    },
  };
}

/**
 * Where the keyboard goes on after a button that is off once it has done what it does (all is read, the last try is
 * spent): by the same rule. For the keyboard alone: a finger has gone on by itself, and a field that took the focus
 * would bring the phone's keyboard up. Gives what the button has on it.
 */
export function useOffPlace(off: boolean) {
  const held = useRef<HTMLElement>(undefined);
  useLayoutEffect(() => {
    const control = held.current;
    if (!off || !control || control !== document.activeElement) return;
    if (!control.matches(":focus-visible")) return;
    const place = placeOf(control, turns);
    if (place) keep(place)();
  }, [off]);
  return {
    onFocus: ({ currentTarget }: FocusEvent<HTMLElement>) => {
      held.current = currentTarget;
    },
    onBlur: () => {
      held.current = undefined;
    },
  };
}

/**
 * A page was left because its thing is gone, and the person has not gone on by themselves since: over (`aborted`)
 * once they do.
 */
let owed: AbortSignal | undefined;

/**
 * Says that a page is left because its thing is gone: the focus goes to the first thing of the list that comes, or
 * to the action of its `EmptyState` (`takesFocus`), unless the person goes on by themselves first.
 */
export function oweFocus() {
  const over = new AbortController();
  owed = over.signal;
  for (const type of ["pointerdown", "keydown"])
    document.addEventListener(type, () => over.abort(), { capture: true, signal: over.signal });
}

/** What puts a question away, or brings out words that were not there yet. */
const SHOWS = ["class", "disabled", "hidden", "inert", "style"];

/**
 * The `ref` of a list, or of what stands in its place: it takes the focus that is owed (`oweFocus`), once the
 * question is gone and its words are there (what cannot be seen yet takes no focus). The page that is left may say
 * for a moment that its thing is gone: what takes the focus there goes with it, and the list still gets it.
 */
export function takesFocus(list: HTMLElement | null) {
  if (!list || !owed || owed.aborted) return;
  const look = () => {
    const at = document.activeElement;
    if (at && at !== document.body) {
      // In a question it is on its way out; anywhere else it has been taken.
      if (!overlayOf(at)) stop();
    } else list.querySelector<HTMLElement>(CONTROL)?.focus({ preventScroll: true });
  };
  const stop = onChange(look, SHOWS);
  owed.addEventListener("abort", stop, { once: true });
  look();
  // Gone with the list.
  return stop;
}
