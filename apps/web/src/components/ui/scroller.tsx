import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "#/lib/cn";
import { takesRoom } from "#/lib/toast-room";

/**
 * The element that scrolls a page, and the router's part in it.
 *
 * The shell never scrolls (`AppShell` is one screen high); each page scrolls
 * inside itself, in a `Scroller`. The router (`scrollRestoration` in
 * `src/router.tsx`) remembers the position of every element carrying
 * `data-scroll-restoration-id` per history entry, so going back returns to
 * where the person was; the page's own scroller is also one of its
 * `scrollToTopSelectors`, so every new navigation (another page, other route
 * params, another search-param filter) starts at the top, even when the route
 * keeps its component. A tab of the page is the exception (`keepPagePlace`):
 * it changes what is under it and leaves the page where it is.
 *
 * A page has exactly one. A screen that needs the whole height (a
 * conversation, a room) puts the `Scroller` around the list that scrolls, and
 * names any second one beside it (`name`); a deck column names the scrollers
 * inside it (`ScrollerScope`), since several columns are on screen at once and
 * each keeps its own place.
 */

/** The restoration id of the page's scroller: what the router resets on a new navigation. */
const PAGE = "page";

/** For `scrollToTopSelectors`: the scroller of the page being shown. */
export const PAGE_SCROLLER_SELECTOR = `[data-scroll-restoration-id="${PAGE}"]`;

/** When a control in the page last chose another view of it (`keepPagePlace`). */
let keptAt = 0;
/** The address that choice led to: the page stays where it is when it shows. */
let keptHref: string | undefined;

/**
 * The navigation about to start shows another view of the page the person is on (a tab below a
 * profile's header): the page stays where it is. Only what the control governs changes; what is
 * above it, and the control under the finger, must not jump away. `Tabs` calls this.
 */
export function keepPagePlace(control: HTMLElement): void {
  keptAt = performance.now();
  // A shorter view would leave the page too short to stay scrolled this far, and the control
  // would jump down under the finger: the page keeps the length it is scrolled to (`styles.css`).
  const scroller = control.closest<HTMLElement>("[data-scroll-restoration-id]");
  if (!scroller) return;
  scroller.style.setProperty("--kept-extent", `${scroller.scrollTop + scroller.clientHeight}px`);
  scroller.dataset.kept = "";
}

/**
 * For chips or a select in the middle of a page that choose what is listed under them: `part` is what they stand in, and
 * `keep` is called as one is chosen (`keepPagePlace`).
 */
export function useKeptPlace<T extends HTMLElement>() {
  const part = useRef<T>(null);
  return {
    part,
    keep: () => {
      if (part.current) keepPagePlace(part.current);
    },
  };
}

/** Told every address the history moves to (`src/router.tsx`). */
export function notePageNavigation(href: string): void {
  keptHref = performance.now() - keptAt < 250 ? href : undefined;
  keptAt = 0;
}

/**
 * For `scrollToTopSelectors`: the scroller of the page being shown, which a new navigation puts
 * at its top; none when the navigation only switched a view inside the page (`keepPagePlace`).
 */
export function pageScrollerToReset(): Element | null {
  const here = window.location.pathname + window.location.search + window.location.hash;
  if (keptHref === here) return null;
  const scroller = document.querySelector<HTMLElement>(PAGE_SCROLLER_SELECTOR);
  if (scroller) {
    delete scroller.dataset.kept;
    scroller.style.removeProperty("--kept-extent");
  }
  return scroller;
}

const ScopeContext = createContext(PAGE);

/**
 * Names the scrollers inside it: a deck column, whose view keeps its own
 * position whatever the page around it does.
 */
export function ScrollerScope({ name, children }: { name: string; children: ReactNode }) {
  return <ScopeContext.Provider value={name}>{children}</ScopeContext.Provider>;
}

interface ScrollerState {
  /** The scrolling element, once mounted (what a virtualised list measures against). */
  element: HTMLDivElement | null;
  /** The name the router remembers its position under (`useElementScrollRestoration`). */
  id: string;
}

const ScrollerContext = createContext<ScrollerState>({ element: null, id: "" });

/** The scroller around this component. */
export function useScroller(): ScrollerState {
  return useContext(ScrollerContext);
}

/**
 * The one scrolling element of a page. Takes the props of a `div`; it fills
 * the height it is given (`h-full`) and scrolls vertically, never sideways:
 * what is wider than the page is cut, so a page cannot be pushed off its place.
 */
export function Scroller({
  name,
  view,
  className,
  children,
  ref,
  ...props
}: ComponentProps<"div"> & {
  /**
   * For a screen that scrolls two things side by side (a conversation list
   * next to the conversation): each but the page's own is named. A named
   * scroller keeps its place when the page changes, as the router carries it
   * over; the page's own starts at the top.
   */
  name?: string;
  /**
   * What it shows, when a control outside it chooses that without navigating
   * (a filter above a list): another view starts at the top.
   */
  view?: string;
}) {
  const scope = useContext(ScopeContext);
  const id = name ? `${scope}/${name}` : scope;
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const shown = useRef(view);
  useLayoutEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    element?.scrollTo({ top: 0 });
  }, [view, element]);
  return (
    <div
      {...props}
      ref={(node) => {
        setElement(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      data-scroll-restoration-id={id}
      // What is brought into view (a field, an error, the comments) stands under the bar that sticks to the top.
      // Over a phone's keyboard a field comes into view whole, with what sends it under it, and stays so when
      // a Japanese keyboard adds its row of suggestions (`scroll-pb`).
      // The deck's keyboard scrolling finds the view of a column by this.
      data-deck-scroll=""
      className={cn(
        "h-full overflow-x-hidden overflow-y-auto scroll-pt-(--sticky-head) [--sticky-head:0px] typing:scroll-pb-28",
        className,
      )}
    >
      <ScrollerContext.Provider value={{ element, id }}>{children}</ScrollerContext.Provider>
    </div>
  );
}

/**
 * The `ref` of a bar that sticks to the top of its scroller: the scroller has the bar's height as `--sticky-head`,
 * what sticks below it (the word for what arrived) starts there, and what is scrolled to comes to rest there
 * (`scroll-pt`). 0 in a scroller without one. Toasts hang under it.
 */
export function useStickyHead() {
  return useCallback((bar: HTMLElement | null) => {
    const scroller = bar?.closest<HTMLElement>("[data-scroll-restoration-id]");
    if (!bar || !scroller) return;
    const measure = () => scroller.style.setProperty("--sticky-head", `${bar.offsetHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    const release = takesRoom(bar, "sticks");
    return () => {
      release();
      observer.disconnect();
      scroller.style.removeProperty("--sticky-head");
    };
  }, []);
}

/**
 * After a tab is chosen, the view it shows starts at its top. A tab list in
 * the header that sticks to the top of the page (the notes tabs, a deck
 * column's) brings the page back to where that header stops sticking. A tab
 * list that scrolls with the page is in view when it is tapped, and so is the
 * start of its view, and a sticky side panel's tabs (a choice in a form) do
 * not switch the page: nothing moves for those.
 */
export function revealTabbedView(list: HTMLElement): void {
  const scroller = list.closest<HTMLElement>("[data-scroll-restoration-id]");
  if (!scroller) return;
  let header: HTMLElement | null = null;
  for (let node: HTMLElement | null = list; node && node !== scroller; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.position === "sticky" && Number.parseFloat(style.top) === 0) header = node;
  }
  if (!header) return;
  // Where it sits in the page when not stuck: measured with sticking off, within the same frame.
  const position = header.style.position;
  header.style.position = "static";
  const natural =
    header.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
  header.style.position = position;
  const top = Math.max(0, Math.round(natural));
  if (scroller.scrollTop > top) scroller.scrollTo({ top });
}

/**
 * Brings `item` into view in the rail it sits in, moving the rail alone: to the middle of a row that scrolls
 * sideways, and in a column (the staff console's, on a wide screen) only as far as it is out of view.
 * `scrollIntoView` would move every scrolling element above the item too, and push the page itself sideways.
 */
function showInRail(rail: HTMLElement, item: Element): void {
  const box = item.getBoundingClientRect();
  const frame = rail.getBoundingClientRect();
  rail.scrollLeft += box.left - frame.left - (frame.width - box.width) / 2;
  if (box.top < frame.top) rail.scrollTop -= frame.top - box.top;
  else if (box.bottom > frame.bottom) rail.scrollTop += box.bottom - frame.bottom;
}

/**
 * Keeps the open item of `rail` (the one `selector` finds) in view: when another one opens, and
 * when it gets its size only later, with the page (hidden while it loads), its words or the font.
 */
export function useOpenInRail(
  rail: RefObject<HTMLElement | null>,
  selector: string,
  open: string | undefined,
): void {
  // Again whenever another one opens.
  useLayoutEffect(() => {
    const row = rail.current;
    const item = row?.querySelector(selector);
    if (!row || !item) return;
    showInRail(row, item);
    const observer = new ResizeObserver(() => showInRail(row, item));
    observer.observe(item);
    return () => observer.disconnect();
  }, [rail, selector, open]);
}

/**
 * Says on `rail` itself towards which edges it has more to scroll to (`data-more-left`,
 * `data-more-right`), for the fade of those edges (`rail-fade` in `look.css`). `content` changes when its items do.
 */
export function useRailEdges(rail: RefObject<HTMLElement | null>, content: string): void {
  // Again whenever other items are in it.
  useLayoutEffect(() => {
    const element = rail.current;
    if (!element) return;
    const tell = () => {
      const beyond = element.scrollWidth - element.clientWidth;
      // Written from right to left, a rail is at 0 at its right end and counts down from there.
      const rightToLeft = getComputedStyle(element).direction === "rtl";
      const left = rightToLeft ? element.scrollLeft + beyond : element.scrollLeft;
      element.toggleAttribute("data-more-left", left > 1);
      element.toggleAttribute("data-more-right", left < beyond - 1);
    };
    tell();
    element.addEventListener("scroll", tell, { passive: true });
    const observer = new ResizeObserver(tell);
    observer.observe(element);
    for (const item of element.children) observer.observe(item);
    return () => {
      element.removeEventListener("scroll", tell);
      observer.disconnect();
    };
  }, [rail, content]);
}
