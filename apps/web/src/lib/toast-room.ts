import {
  A_CARD,
  A_WHOLE_TOAST,
  ALONE,
  betweenControls,
  type Company,
  cardWaits,
  clearOfField,
  companyNow,
  endOf,
  THREE_TOASTS,
  toastsOverCard,
} from "@tokuly/core/toast";
import {
  type Ref,
  type RefCallback,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { create } from "zustand";
import { roomAtPageEnd } from "#/lib/page-end";

/**
 * What toasts keep off right now (`docs/develop/ui.md`): what stands on the
 * bottom of the screen (a `Dialog` on a phone, the pickers, the map's sheets),
 * with `ref={useStandsOnBottom()}`, the cards that float over the page there
 * (`useFloatsOverPage`), and what is urgent wherever it stands (a running SOS,
 * a ringing call), with `ref={useUrgent()}`.
 */

/** From the screen's top edge, in pixels. */
export interface Band {
  top: number;
  bottom: number;
}

export interface Taken {
  /** How far up from the bottom edge the open sheets and the cards there reach (0 with none). */
  sheet: number;
  /** The same of what is part of the page: no layer over it (a modal sheet), and not the offer of a new version. */
  page: number;
  /** The same of a `FloatingOffer` alone. */
  card: number;
  /** From the first urgent surface's top to the last one's bottom. */
  urgent: Band | null;
  /** Where what is urgent ends that has a place of its own: a call that rings hangs under it. */
  standing: number;
  /** Where the bar of what fills the screen ends, if it says so (`useBar`); 0: where a page's does. */
  bar: number;
  /** Where the head of a page ends that needs its foot itself (`useHeadOfPage`), and where it begins at the left. */
  head: { left: number; bottom: number } | null;
  /**
   * Where what sticks to the top of the page ends (`useSticksToTop`), wherever the page is scrolled to; 0: nothing does.
   * As the toasts that show found it as the first of them came (`useKeepsItsTop`).
   */
  top: number;
  /** The same for what comes now: as the card of a celebration that is up found it, or else as it is. */
  next: number;
}

/**
 * `over`: on the bottom, in a layer over the page. `hanging`: urgent, under what else is. `below`: what comes and goes
 * under a page's head, below what stands there. `sticks`: to the top of what it scrolls in.
 */
type Kind =
  | "bottom"
  | "over"
  | "urgent"
  | "hanging"
  | "bar"
  | "head"
  | "below"
  | "sticks"
  | "card"
  | "notice";

const NOTHING: Taken = {
  sheet: 0,
  page: 0,
  card: 0,
  urgent: null,
  standing: 0,
  bar: 0,
  head: null,
  top: 0,
  next: 0,
};
/** Where each surface rests; `null` until it does. */
const surfaces = new Map<HTMLElement, { kind: Kind; at: (Band & { left: number }) | null }>();
const listeners = new Set<() => void>();
let taken = NOTHING;
/** What shows now, which stays where the page said its top ends as it came (`useKeepsItsTop`). */
const keeping = new Set<"toasts" | "card">();

function update(): void {
  const resting = (kind: Kind) =>
    [...surfaces.values()].flatMap((each) => (each.kind === kind && each.at ? [each.at] : []));
  // One that is not drawn (over a phone's keyboard) reaches nowhere.
  const reach = (kind: Kind) =>
    Math.max(
      0,
      ...resting(kind).map(({ top, bottom }) => (bottom > top ? window.innerHeight - top : 0)),
    );
  const standing = resting("urgent");
  // Toasts and a card hang under what is below the player too.
  const urgent = [...standing, ...(standing.length ? resting("below") : []), ...resting("hanging")];
  const card = reach("card");
  const page = Math.max(card, reach("bottom"));
  const notice = reach("notice");
  roomAtPageEnd(Math.max(card, notice));
  const [head = null] = resting("head");
  const top = keeping.has("card")
    ? taken.next
    : Math.max(0, ...resting("sticks").map(({ bottom }) => bottom));
  const next: Taken = {
    sheet: Math.max(page, notice, reach("over")),
    page,
    card,
    urgent: urgent.length
      ? {
          top: Math.min(...urgent.map(({ top }) => top)),
          bottom: Math.max(...urgent.map(({ bottom }) => bottom)),
        }
      : null,
    standing: Math.max(0, ...standing.map(({ bottom }) => bottom)),
    bar: Math.max(0, ...resting("bar").map(({ bottom }) => bottom)),
    head: head && { left: head.left, bottom: head.bottom },
    top: keeping.has("toasts") ? taken.top : top,
    next: top,
  };
  if (
    next.sheet === taken.sheet &&
    next.page === taken.page &&
    next.card === taken.card &&
    next.standing === taken.standing &&
    next.bar === taken.bar &&
    next.top === taken.top &&
    next.next === taken.next &&
    next.head?.left === taken.head?.left &&
    next.head?.bottom === taken.head?.bottom &&
    next.urgent?.top === taken.urgent?.top &&
    next.urgent?.bottom === taken.urgent?.bottom
  )
    return;
  taken = next;
  for (const listener of listeners) listener();
}

/** What moves the surface when it moves: itself, and what it stands in (the foot of a full screen sliding in). */
function carriers(surface: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  for (let at: HTMLElement | null = surface; at; at = at.parentElement) found.push(at);
  return found;
}

/** What it sticks to the top of, by the rule of CSS: the first around it that scrolls or hides what is over (a page, a sheet). */
function scrollerOf(surface: HTMLElement): HTMLElement | null {
  for (let around = surface.parentElement; around; around = around.parentElement)
    if (around !== document.body && /auto|scroll|hidden/.test(getComputedStyle(around).overflowY))
      return around;
  return null;
}

const pixels = (length: string) => Number.parseFloat(length) || 0;

/** Where it is once the page is scrolled as far as it sticks. */
function stuck(surface: HTMLElement): Band & { left: number } {
  const { left, height } = surface.getBoundingClientRect();
  const scroller = scrollerOf(surface);
  // Browsers count it from inside the room the scroller leaves at its own edge.
  const room = scroller ? pixels(getComputedStyle(scroller).paddingTop) + scroller.clientTop : 0;
  const from = (scroller?.getBoundingClientRect().top ?? 0) + room;
  const top = from + pixels(getComputedStyle(surface).top);
  return { top, bottom: top + height, left };
}

/** Notes where the surface is once it rests. */
function measure(surface: HTMLElement): void {
  const entry = surfaces.get(surface);
  if (!entry) return;
  // Sliding in or out, it is not where it will rest: measure once it is there.
  // (An animation that has finished but holds its last frame is listed too: not moving.)
  const moving = carriers(surface)
    .flatMap((element) => element.getAnimations())
    .filter((animation) => animation.playState === "running");
  if (moving.length > 0) {
    void Promise.allSettled(moving.map((animation) => animation.finished)).then(() =>
      measure(surface),
    );
    return;
  }
  const { top, bottom, left } =
    entry.kind === "sticks" ? stuck(surface) : surface.getBoundingClientRect();
  entry.at = { top: Math.round(top), bottom: Math.round(bottom), left: Math.round(left) };
  update();
}

export function takesRoom(surface: HTMLElement, kind: Kind): () => void {
  surfaces.set(surface, { kind, at: null });
  const observer = new ResizeObserver(() => measure(surface));
  observer.observe(surface);
  // What is over an urgent surface in its column, or under the notice, moves it without resizing it: the column grows.
  // So does a sheet, with what sticks in it, as its list comes.
  if (
    kind === "sticks" ||
    kind === "urgent" ||
    kind === "hanging" ||
    kind === "bar" ||
    kind === "head" ||
    kind === "below" ||
    kind === "notice"
  )
    for (const element of carriers(surface)) observer.observe(element);
  // What stands by another's place (the player under a page's head) is put elsewhere by its style, at its own size.
  const placed = new MutationObserver(() => measure(surface));
  placed.observe(surface, { attributeFilter: ["style", "class"] });
  // What sticks under a page's bar does so by the bar's height, which the scroller has (`useStickyHead`).
  const scroller = kind === "sticks" && scrollerOf(surface);
  if (scroller) placed.observe(scroller, { attributeFilter: ["style"] });
  const onResize = () => measure(surface);
  window.addEventListener("resize", onResize);
  // A surface first measured in its starting style (below the screen, its slide-in not begun, so
  // nothing is running yet) is measured again where the slide-in ends: moving does not resize it.
  const onArrived = ({ target }: Event) =>
    target instanceof Node && target.contains(surface) && measure(surface);
  document.addEventListener("transitionend", onArrived);
  document.addEventListener("animationend", onArrived);
  // In the frame it comes in, so that what goes by it is never drawn elsewhere first.
  measure(surface);
  return () => {
    observer.disconnect();
    placed.disconnect();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("transitionend", onArrived);
    document.removeEventListener("animationend", onArrived);
    surfaces.delete(surface);
    update();
  };
}

/** The ref of what toasts keep off, by what it is. */
export function useTakesRoom<T extends HTMLElement>(kind: Kind, ref?: Ref<T>): RefCallback<T> {
  return useCallback(
    (surface: T) => {
      const unset = setRef(ref, surface);
      const release = takesRoom(surface, kind);
      return () => {
        unset();
        release();
      };
    },
    [kind, ref],
  );
}

/**
 * The ref of a sheet on the bottom of the screen: it counts for as long as it
 * is mounted. `ref`, when given, is kept pointing at it too. `over`: it is in a layer over the
 * page, whose own cards stay where they are under it.
 */
export function useStandsOnBottom<T extends HTMLElement>(
  ref?: Ref<T>,
  { over = false }: { over?: boolean } = {},
): RefCallback<T> {
  return useTakesRoom(over ? "over" : "bottom", ref);
}

/**
 * The ref of a card that stays over the foot of the page until it is answered: a `FloatingOffer`, or the
 * `notice` of a new version, which stands above that. While it is there every page can be scrolled out
 * from under it (`roomAtPageEnd`). It goes on what holds the card, as high as it: that does not slide in, so the
 * room is there as soon as the card is.
 */
export function useFloatsOverPage(kind: "card" | "notice"): RefCallback<HTMLElement> {
  return useTakesRoom(kind);
}

/**
 * The ref of what has to be pressed now if at all, wherever it stands: no toast lies on it, and none
 * opens over it. It counts for as long as it is mounted. `ref`, when given, is kept pointing at it too.
 */
export function useUrgent<T extends HTMLElement>(ref?: Ref<T>): RefCallback<T> {
  return useTakesRoom("urgent", ref);
}

/**
 * The ref of what sticks to the top of a page as it scrolls: its bar (`useStickyHead` says so for it), the word for what
 * arrived. On a wide screen toasts hang under it for as long as it is mounted, stuck by then or not, so they lie on
 * none of it and do not go by how far the page is scrolled.
 */
export function useSticksToTop<T extends HTMLElement>(ref?: Ref<T>): RefCallback<T> {
  return useTakesRoom("sticks", ref);
}

/**
 * While `what` shows (`on`), what it goes by stays what it was: `Taken.top` for toasts, `Taken.next` for a card. So it
 * keeps its place while the page under it changes.
 */
export function useKeepsItsTop(what: "toasts" | "card", on: boolean): void {
  useEffect(() => {
    if (!on) return;
    keeping.add(what);
    return () => {
      keeping.delete(what);
      update();
    };
  }, [what, on]);
}

/** Points `ref` (an object or a callback) at `element`; returns what lets it go again. */
export function setRef<T>(ref: Ref<T> | undefined, element: T): () => void {
  if (typeof ref === "function") {
    const cleanup = ref(element);
    return typeof cleanup === "function" ? cleanup : () => ref(null);
  }
  if (ref) ref.current = element;
  return () => {
    if (ref) ref.current = null;
  };
}

/** What toasts keep off right now. */
export function useTaken(): Taken {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => taken,
    () => NOTHING,
  );
}

/**
 * On the search fields and the chips of the kit: what hangs from the top hangs under those that a page or its list begins
 * with (`controlsEnd`), and under its tabs, which their role tells. No screen says anything.
 */
export const STANDS_ON_TOP = "stands-on-top";

/** How wide the card of a celebration is drawn, the widest thing that hangs from the top. */
const WIDE = 384;

/**
 * Down to where the page in front has controls now: its header, and what stands under it from there on (`endOf`), for
 * as much of it as is in view and in the column that toasts and a card hang in. Rows of a list are not among it: they
 * can be scrolled out from under a toast.
 */
export function controlsEnd(): number {
  const middle = window.innerWidth / 2;
  const stretches = (what: string) =>
    [...document.querySelectorAll(what)]
      .filter((element) => !element.closest("[role=dialog]"))
      .map((element) => element.getBoundingClientRect())
      .filter(
        ({ left, right, bottom, height }) =>
          height > 0 && bottom > 0 && left < middle + WIDE / 2 && right > middle - WIDE / 2,
      );
  const header = Math.max(0, ...stretches("[data-page-header]").map(({ bottom }) => bottom));
  return Math.round(endOf(header, stretches(`[role=tablist], .${STANDS_ON_TOP}`)));
}

/** Below this much room above a sheet, toasts would lie on the page's own header: they go to the top. */
const ROOM_ABOVE_SHEET = 200;
/** What stands on the bottom and is no higher than this (a floating card) leaves room to spread out. */
const LOW_SHEET = 280;
/** Between a toast and what it keeps off. */
const GAP = 12;
/** A toast of two lines and the gap before it. */
const ONE_TOAST = 88;
/** The floating tab bar of a phone. */
const TAB_BAR = 84;
/** The card of a celebration is never higher than this: the page's title and the way back are there. */
const HIGHEST_CARD = 80;

export interface ToastPlace {
  /** The edge the newest toast is at; the others open away from it. */
  side: "top" | "bottom";
  /** From that edge, in pixels; `null`: the edge's own margin (the header's, the tab bar's). */
  offset: number | null;
  /** Side by side from the start, not stacked. */
  spread: boolean;
}

/**
 * Where toasts go. They hang under what is urgent and open downwards, away from it, or stand above it
 * when a sheet leaves no room between. Otherwise they are at the top on wide screens, under what sticks there; on phones they
 * stand above the tab bar or the sheet, or at the top when the sheet leaves no room above it. Under what is urgent
 * a phone has them spread out where there is room for three, and not `behind` a celebration's card that is up where
 * there is none for both (`useCardPlace`). Under what is urgent they hang under the page's own controls too
 * (`controls`: `controlsEnd`), where that leaves room for one.
 */
export function toastPlace(
  phone: boolean,
  height: number,
  { sheet, urgent, top }: Pick<Taken, "sheet" | "urgent" | "top">,
  behind = false,
  controls = 0,
): ToastPlace {
  const low = phone && sheet <= LOW_SHEET;
  // Over a tall sheet the page's controls are not what is pressed.
  const own = low || !phone ? controls : 0;
  if (urgent) {
    const end = height - (phone ? Math.max(sheet, TAB_BAR) : 0);
    const under = end - urgent.bottom;
    if (under < ONE_TOAST && urgent.top >= ONE_TOAST)
      return { side: "bottom", offset: height - urgent.top + GAP, spread: false };
    const from = Math.max(urgent.bottom, phone ? 0 : top, end - own < ONE_TOAST ? 0 : own) + GAP;
    return {
      side: "top",
      offset: from,
      spread: low && underToasts(phone, height, from, sheet, behind).spread,
    };
  }
  if (!phone) return { side: "top", offset: top > 0 ? top + GAP : null, spread: false };
  if (sheet > 0 && height - sheet < ROOM_ABOVE_SHEET)
    return { side: "top", offset: null, spread: false };
  return {
    side: "bottom",
    offset: sheet > 0 ? sheet + GAP : null,
    spread: low && (!behind || underToasts(phone, height, own + GAP, sheet).both),
  };
}

/** Where toasts hang on a wide screen where nothing sticks to the top of the page: the margin of `sonner`. */
const MARGIN = 24;

const underToasts = (
  phone: boolean,
  height: number,
  from: number,
  sheet: number,
  behind = false,
) =>
  phone
    ? toastsOverCard(from, height - Math.max(sheet, TAB_BAR), THREE_TOASTS, behind)
    : // Stacked there, whatever room there is.
      toastsOverCard(from, height - GAP, Number.POSITIVE_INFINITY, behind);

/**
 * How far down the list of the toasts one hangs that comes now, in pixels (`sonner` has one place for the list): with
 * the last that came, where the page still has that place free, else in a stack of its own, below them and at the place
 * a first one would have now. So it lies on nothing that came to stick there since, and none that shows moves for it.
 */
export function startOfNext(phone: boolean, list: Element | null): number {
  if (!list?.children.length) return 0;
  // As it was given: worked out, `top` also says where one lies that hangs from the bottom.
  const last = Math.max(
    ...[...list.children].map((toast) =>
      toast instanceof HTMLElement ? pixels(toast.style.top || toast.style.bottom) : 0,
    ),
  );
  const now = toastPlace(
    phone,
    window.innerHeight,
    { ...taken, top: taken.next },
    false,
    useCompany.getState().controls,
  );
  const from = startOf(now, list);
  // Nothing is there (`null`), or they hang from the other edge, which moves them all.
  if (now.side === "bottom" || now.offset === null || now.offset <= from + last) return last;
  const end = Math.max(...[...list.children].map((toast) => toast.getBoundingClientRect().bottom));
  const start = Math.max(now.offset, Math.ceil(end) + GAP);
  return (clearOfTyping({ ...now, offset: start }, list, start).offset ?? start) - from;
}

/**
 * Who of the toasts and a celebration's card is there, and down to where the page had controls as the first of them
 * came: they stay where they are while the page is scrolled under them, and one that comes goes by the same.
 */
const useCompany = create(() => ({ ...ALONE, controls: 0 }));

const tellCompany = (now: Partial<Company>) =>
  useCompany.setState((last) => {
    const next = companyNow(last, now);
    const first = last.toasts === 0 && !last.card && (next.toasts > 0 || next.card);
    return { ...next, controls: first ? controlsEnd() : last.controls };
  });

/** Tells the card of a celebration how many toasts show; how `toastPlace` has them go by it and by the page. */
export function useToastCompany(toasts: number): { behind: boolean; controls: number } {
  useLayoutEffect(() => tellCompany({ toasts }), [toasts]);
  const behind = useCompany((company) => company.behind);
  const controls = useCompany((company) => company.controls);
  return { behind, controls };
}

/** Between which distances from the top and the bottom edge the card of a celebration stands, in pixels. */
export interface CardPlace {
  top: number;
  bottom: number;
}

/**
 * Where the card of a celebration stands: under the page's `controls` and what is urgent, and under the toasts where
 * they are at the top or over them where they are at the bottom; nothing while it waits (`cardWaits`). It goes by
 * what sticks to the top as it comes (`next`), as a toast would that comes with it.
 *
 * Over toasts at the bottom it waits as well while something on the page's foot (an offer, the map's sheet) leaves too
 * little for it and a stack of them under the page's controls: that goes again, and it lies on neither. What comes there
 * once it is up moves it no more. A page's own controls stay, so it waits for none: on a screen too short for both it
 * is as far down as it goes.
 */
export function cardPlace(
  phone: boolean,
  height: number,
  taken: Pick<Taken, "sheet" | "urgent" | "next">,
  company: Company = ALONE,
  controls = 0,
): CardPlace | undefined {
  const { side, offset, spread } = toastPlace(
    phone,
    height,
    { ...taken, top: taken.next },
    false,
    controls,
  );
  const place = (top: number, bottom = 0) => ({ top: Math.max(HIGHEST_CARD, top), bottom });
  if (side === "bottom" && taken.urgent) return place(taken.urgent.bottom + GAP);
  const from = side === "bottom" ? place(controls + GAP).top : (offset ?? MARGIN);
  const over = underToasts(phone, height, from, taken.sheet, company.behind);
  if (side === "top")
    return cardWaits(company, over)
      ? undefined
      : place(Math.max(over.card, Math.min(controls + GAP, height - A_CARD)));
  // The same room from its other end: the card first, and what the toasts take under it.
  const foot = Math.max(taken.sheet, TAB_BAR);
  const held = foot > TAB_BAR && height - foot - from < A_WHOLE_TOAST + A_CARD;
  if (held && !company.card) return undefined;
  const toasts = over.both ? THREE_TOASTS : A_WHOLE_TOAST;
  return cardWaits(company, { spread, both: over.both })
    ? undefined
    : place(Math.min(from, height - TAB_BAR - A_WHOLE_TOAST - A_CARD), foot + toasts);
}

/**
 * Whether what stays on the page's foot until it is answered (an offer, the notice of a new version) is there, once it
 * is `wanted`. It is in no hurry and comes by itself, so it waits the seconds until no toast and no celebration's card
 * shows: on a phone toasts stand above it, and it would push them from under the finger. Once there it stays.
 */
export function useComesToFoot(wanted: boolean): boolean {
  const free = useCompany(({ toasts, card }) => toasts === 0 && !card);
  const [came, setCame] = useState(wanted && free);
  const there = wanted && (came || free);
  if (there !== came) setCame(there);
  return there;
}

/**
 * `controlsEnd` as the page is now, followed while a card waits that nothing else is up with (`asked`): the next page,
 * or the same one scrolled, may have the room.
 */
function useControlsNow(asked: boolean): number {
  const watch = useCallback(
    (changed: () => void) => {
      if (!asked) return () => {};
      const drawn = new MutationObserver(changed);
      drawn.observe(document.body, { childList: true, subtree: true });
      // Scrolling does not bubble: it is heard on its way down.
      document.addEventListener("scroll", changed, { capture: true, passive: true });
      window.addEventListener("resize", changed);
      return () => {
        drawn.disconnect();
        document.removeEventListener("scroll", changed, { capture: true });
        window.removeEventListener("resize", changed);
      };
    },
    [asked],
  );
  return useSyncExternalStore(
    watch,
    () => (asked ? controlsEnd() : 0),
    () => 0,
  );
}

/** `cardPlace` while there is a `card` (its ID), which the toasts go by while it is up. */
export function useCardPlace(card: number | undefined, phone: boolean): CardPlace | undefined {
  const taken = useTaken();
  const company = useCompany();
  const alone = company.toasts === 0 && !company.card;
  const now = useControlsNow(card !== undefined && alone);
  const place =
    card === undefined
      ? undefined
      : cardPlace(phone, window.innerHeight, taken, company, alone ? now : company.controls);
  const up = place && card;
  useKeepsItsTop("card", up !== undefined);
  useLayoutEffect(() => {
    if (up === undefined) return;
    tellCompany({ card: true });
    return () => tellCompany({ card: false });
  }, [up]);
  return place;
}

/**
 * How far from the bottom edge the notice of a new version stands (`ReloadOffer`), in pixels; `null`: the edge's own
 * margin. It stays until it is answered, so it is never at the top, where the page's title and controls are: it is
 * above what the page has on the bottom, as far as the screen goes. On wide screens a sheet of the page is a panel
 * at its side, and only a card stands there.
 */
export function noticeOffset(
  phone: boolean,
  height: number,
  { page, card }: Pick<Taken, "page" | "card">,
): number | null {
  const under = phone ? page : card;
  return under > 0 ? Math.min(under + GAP, height - ONE_TOAST - 2 * GAP) : null;
}

/** The header of a phone's page. */
const HEADER = 64;
/** What has the focus and is typed in. */
const TYPED_IN =
  "input:not([type=button], [type=checkbox], [type=color], [type=file], [type=radio], [type=range], [type=submit]), textarea, [contenteditable]";

/** What is typed in now, and the list that hangs open from it (a combobox names it), which is pressed next. */
function typedIn(): Element[] {
  const field = document.activeElement;
  if (!field?.matches(TYPED_IN)) return [];
  const id = field.getAttribute("aria-expanded") === "true" && field.getAttribute("aria-controls");
  const list = id ? document.getElementById(id) : null;
  return list ? [field, list] : [field];
}

/** How far from the edge they are at the toasts of `list` begin, in pixels. */
export function startOf({ side }: ToastPlace, list: Element): number {
  const { top, bottom } = list.getBoundingClientRect();
  return side === "top" ? top : window.innerHeight - bottom;
}

/** What the toasts of `list` take, one under the other or (not `spread`) behind each other. */
function heightOf(list: Element, spread: boolean): number {
  const heights = [...list.children].map((toast) => toast.getBoundingClientRect().height);
  return spread
    ? heights.reduce((sum, height) => sum + height + GAP, -GAP)
    : Math.max(0, ...heights);
}

const PRESSED = "button, a[href], input, textarea, select, [role=button], [role=switch]";

/** What can be pressed in the column of `toasts`, in the layer of what is typed in (a sheet, else the page). */
function controlsUnder(toasts: DOMRect): DOMRect[] {
  const layer = document.activeElement?.closest("[role=dialog]") ?? document.body;
  return [...layer.querySelectorAll(PRESSED)]
    .filter((element) => !element.closest("[data-sonner-toaster]"))
    .map((element) => element.getBoundingClientRect())
    .filter(({ left, right, height }) => height > 0 && left < toasts.right && right > toasts.left);
}

/**
 * `place`, for the toasts of `list`, clear of the field that is typed in now (`clearOfField`): where they would lie
 * on it they hang past it, and where there is room between what is to press there, on none of that (`betweenControls`). `start` is where they begin when they stand where `place` has them (`startOf`).
 */
export function clearOfTyping(place: ToastPlace, list: Element, start: number): ToastPlace {
  const typed = typedIn().map((element) => element.getBoundingClientRect());
  if (typed.length === 0) return place;
  const height = window.innerHeight;
  const toasts = list.getBoundingClientRect();
  if (typed.every((box) => box.right <= toasts.left || box.left >= toasts.right)) return place;
  const top = Math.min(...typed.map((box) => box.top));
  const bottom = Math.max(...typed.map((box) => box.bottom));
  const [end, way] =
    place.side === "top"
      ? [height, { top, bottom }]
      : // From the bottom up, as they open.
        [height - HEADER, { top: height - bottom, bottom: height - top }];
  const room = clearOfField(start, end, way);
  const past = room.from > start;
  const from = past
    ? betweenControls(
        room.from,
        room.end,
        heightOf(list, place.spread) + 2 * GAP,
        controlsUnder(toasts).map((box) =>
          place.side === "top" ? box : { top: height - box.bottom, bottom: height - box.top },
        ),
      )
    : start;
  return {
    side: place.side,
    offset: past ? Math.round(from) + GAP : place.offset,
    spread: place.spread && room.end - room.from >= THREE_TOASTS,
  };
}

/** Whether one of `toasts` lies on what is typed in now, or past the edge of what a keyboard leaves of the page. */
export function isInTheWay(toasts: Iterable<Element>): boolean {
  const typed = typedIn().map((element) => element.getBoundingClientRect());
  return [...toasts].some((toast) => {
    const { top, bottom, left, right } = toast.getBoundingClientRect();
    if (typed.length > 0 && top < 0) return true;
    return typed.some(
      (box) => box.top < bottom && box.bottom > top && box.left < right && box.right > left,
    );
  });
}

/** The person does something else than going into a field: what scrolls from here on is theirs. */
const THEIRS = ["pointerdown", "wheel", "keydown"] as const;

/**
 * Runs `ask` as the person goes into a field, while the browser brings it over the keyboard, and as the list of that
 * field opens or grows. Not for what they scroll, and not for a keyboard that goes. Returns what ends it.
 */
export function onGoingIntoField(ask: () => void): () => void {
  let height = window.innerHeight;
  let arriving = false;
  const grown = new ResizeObserver(ask);
  const follow = () => {
    grown.disconnect();
    for (const element of typedIn().slice(1)) grown.observe(element);
    ask();
  };
  const opened = new MutationObserver(follow);
  const into = () => {
    opened.disconnect();
    const [field] = typedIn();
    arriving = field !== undefined;
    if (field) opened.observe(field, { attributeFilter: ["aria-expanded", "aria-controls"] });
    follow();
  };
  const resized = () => {
    const shorter = window.innerHeight < height;
    height = window.innerHeight;
    if (shorter) follow();
  };
  const scrolled = () => arriving && ask();
  const theirs = () => {
    arriving = false;
  };
  into();
  document.addEventListener("focusin", into);
  window.addEventListener("resize", resized);
  document.addEventListener("scroll", scrolled, { capture: true, passive: true });
  for (const what of THEIRS)
    document.addEventListener(what, theirs, { capture: true, passive: true });
  return () => {
    grown.disconnect();
    opened.disconnect();
    document.removeEventListener("focusin", into);
    window.removeEventListener("resize", resized);
    document.removeEventListener("scroll", scrolled, { capture: true });
    for (const what of THEIRS) document.removeEventListener(what, theirs, { capture: true });
  };
}
