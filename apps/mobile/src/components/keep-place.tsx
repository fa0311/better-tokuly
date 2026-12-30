import { type Drawn, Place, type Scrolled } from "@tokuly/core/keep-place";
import {
  Component,
  type ContextType,
  createContext,
  type ReactNode,
  type RefObject,
  useMemo,
} from "react";
import type { ScrollViewInstance } from "react-native";

/** A scrolling view, as `Place` moves it. */
const scrolledBy = (scroller: RefObject<ScrollViewInstance | null>): Scrolled => {
  const content = () => scroller.current?.getInnerViewRef();
  const window = () => scroller.current?.getNativeScrollRef()?.getBoundingClientRect();
  return {
    frame: () => (content() ? window() : undefined),
    contents: () => [content() as unknown as Drawn],
    scrollBy: (distance) => {
      const at = (window()?.top ?? 0) - (content()?.getBoundingClientRect().top ?? 0);
      const back = () => scroller.current?.scrollTo({ y: at + distance, animated: false });
      back();
      // React Native runs a frame's commands before it lays its views out (`MountItemDispatcher`): a page
      // that got longer could not be scrolled past its old end yet.
      if (distance > 0) requestAnimationFrame(back);
    },
  };
};

const PageScroller = createContext<Place | null>(null);

/** Around what scrolls a page, for the lists in it that change by themselves (`KeepsPlace`). */
export function PagePlace({
  scroller,
  children,
}: {
  scroller: RefObject<ScrollViewInstance | null>;
  children: ReactNode;
}) {
  const place = useMemo(() => new Place(scrolledBy(scroller)), [scroller]);
  return <PageScroller value={place}>{children}</PageScroller>;
}

/**
 * Around a part of a page that changes by itself while it is read (comments that go, or get other words): what
 * is on screen stays where it is when the part above it gets longer or shorter. React
 * Native's own (`maintainVisibleContentPosition`) only looks at what stands directly in the scrolling view, and
 * `FlashList`'s at whole rows: inside a long one this holds it. Measured before and after each drawing of it, which a class alone is told of.
 */
export class KeepsPlace extends Component<{ children: ReactNode }> {
  static override contextType = PageScroller;

  private get place(): Place | null {
    return this.context as ContextType<typeof PageScroller>;
  }

  /** The next change is what the reader asked for, and shows where it comes. */
  letGo = () => this.place?.letGo();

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
