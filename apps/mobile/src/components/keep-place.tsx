import {
  Component,
  type ContextType,
  createContext,
  type ReactNode,
  type RefObject,
  useMemo,
} from "react";
import type { ScrollViewInstance } from "react-native";

type Seen = ReturnType<
  NonNullable<ReturnType<ScrollViewInstance["getInnerViewRef"]>>["getBoundingClientRect"]
>;
/** A drawn view, as far as it is measured here. */
interface Drawn {
  isConnected: boolean;
  children: ArrayLike<unknown>;
  getBoundingClientRect(): Seen;
}

/** What scrolls a page, and what of it is held while what is above changes. */
class Place {
  private seen: { part: Drawn; top: number }[] | undefined;
  private free = false;

  constructor(private readonly scroller: RefObject<ScrollViewInstance | null>) {}

  /** The next change is what the reader asked for, and shows where it comes. */
  letGo = () => {
    this.free = true;
  };

  /** Before a change is drawn: the parts that begin on the screen, from the top. */
  look(): void {
    const content = this.scroller.current?.getInnerViewRef();
    const window = this.scroller.current?.getNativeScrollRef();
    if (this.seen || !content || !window) return;
    const { top, bottom } = window.getBoundingClientRect();
    const seen: { part: Drawn; top: number }[] = [];
    const within = (drawn: Drawn) => {
      for (const part of Array.from(drawn.children) as Drawn[]) {
        const place = part.getBoundingClientRect();
        if (place.bottom <= top || place.top >= bottom || place.height === 0) continue;
        if (place.top >= top) seen.push({ part, top: place.top });
        // Begun above the screen: a part of it may begin on it.
        else within(part);
      }
    };
    within(content as unknown as Drawn);
    this.seen = seen;
  }

  /** Once it is: the first of them that is still there goes back to where it was. */
  hold(): void {
    const { seen, free } = this;
    this.seen = undefined;
    this.free = false;
    const held = seen?.find(({ part }) => part.isConnected);
    const scroller = this.scroller.current;
    const content = scroller?.getInnerViewRef();
    const window = scroller?.getNativeScrollRef();
    if (free || !held || !scroller || !content || !window) return;
    const moved = held.part.getBoundingClientRect().top - held.top;
    if (Math.abs(moved) < 1) return;
    const at = window.getBoundingClientRect().top - content.getBoundingClientRect().top;
    const back = () => scroller.scrollTo({ y: at + moved, animated: false });
    back();
    // React Native runs a frame's commands before it lays its views out (`MountItemDispatcher`): a page
    // that got longer could not be scrolled past its old end yet.
    if (moved > 0) requestAnimationFrame(back);
  }
}

const PageScroller = createContext<Place | null>(null);

/** Around what scrolls a page, for the lists in it that change by themselves (`KeepsPlace`). */
export function PagePlace({
  scroller,
  children,
}: {
  scroller: RefObject<ScrollViewInstance | null>;
  children: ReactNode;
}) {
  const place = useMemo(() => new Place(scroller), [scroller]);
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
