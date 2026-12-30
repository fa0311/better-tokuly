import { type Drawn, Place, type Scrolled } from "@tokuly/core/keep-place";
import {
  Component,
  type ContextType,
  createContext,
  type ReactNode,
  type RefObject,
  useMemo,
} from "react";

/** What scrolls `element`: the sheet or column it is in, or the page. What only clips sideways says `auto` too. */
function scrollerOf(element: Element): Element | null {
  for (let around = element.parentElement; around; around = around.parentElement)
    if (
      around !== document.body &&
      around.scrollHeight > around.clientHeight &&
      /auto|scroll/.test(getComputedStyle(around).overflowY)
    )
      return around;
  return document.scrollingElement;
}

/** `element`, then what comes after it in what scrolls. What is fixed over the page is not of it. */
function* fromHere(element: Element, scroller: Element | null): Generator<Drawn> {
  yield element;
  for (let at = element; at.parentElement && at !== scroller; at = at.parentElement)
    for (let next = at.nextElementSibling; next; next = next.nextElementSibling)
      if (getComputedStyle(next).position !== "fixed") yield aloneIn(next);
}

/** An element as the only child of a content, so that it is held itself when it begins on the screen. */
const aloneIn = (element: Element): Drawn => ({
  isConnected: true,
  children: [element],
  getBoundingClientRect: () => element.getBoundingClientRect(),
});

const scrolledAround = (list: RefObject<Element | null>): Scrolled => {
  // Found before a change and kept over it: what gets short enough scrolls no more.
  let around: Element | null = null;
  return {
    frame: () => {
      around = list.current && scrollerOf(list.current);
      if (!around) return undefined;
      return around === document.scrollingElement
        ? { top: 0, bottom: window.innerHeight }
        : around.getBoundingClientRect();
    },
    contents: () => (list.current ? fromHere(list.current, around) : []),
    scrollBy: (distance) => around?.scrollBy({ top: distance, behavior: "instant" }),
  };
};

const PagePlaceContext = createContext<Place | null>(null);

/** The place of what is read in and after `list`, for the parts of it that change by themselves (`KeepsPlace`). */
export function usePlace(list: RefObject<Element | null>): Place {
  return useMemo(() => new Place(scrolledAround(list)), [list]);
}

/** Around everything that shares one place. */
export const PagePlace = PagePlaceContext.Provider;

/**
 * Around a part of a page that changes by itself while it is read (comments that go, or get other words):
 * what is on the screen stays where it is when the part above it gets longer or shorter. The browsers'
 * own scroll anchoring does it in Chrome; WebKit's holds some of these changes and lets others through.
 * Measured before and after each drawing of it, which a class alone is told of.
 */
export class KeepsPlace extends Component<{ children: ReactNode }> {
  static override contextType = PagePlaceContext;

  private get place(): Place | null {
    return this.context as ContextType<typeof PagePlaceContext>;
  }

  override getSnapshotBeforeUpdate(): null {
    this.place?.look();
    return null;
  }

  override componentDidUpdate(): void {
    this.place?.hold();
  }

  override render(): ReactNode {
    return this.props.children;
  }
}
