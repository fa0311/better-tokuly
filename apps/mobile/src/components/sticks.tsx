import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Animated, type HostInstance, type ScrollViewInstance, View } from "react-native";
import { createStore, type StoreApi, useStore } from "zustand";

/** Between the top edge of what scrolls and what sticks there. */
const UNDER_TOP = 8;

type Part = RefObject<HostInstance | null>;
interface Stuck {
  what: ReactNode;
  line: Part;
  within?: Part;
}
interface Around {
  scroller: RefObject<ScrollViewInstance | null>;
  stuck: StoreApi<{ now?: Stuck }>;
  /** Looks again where the line stands. */
  look: { again?: () => void };
}
const Around = createContext<Around | null>(null);

/** Where `line` stands in what scrolls, and how far that is scrolled. */
function standsAt(scroller: ScrollViewInstance | null, line: HostInstance | null) {
  const content = scroller?.getInnerViewRef()?.getBoundingClientRect();
  const window = scroller?.getNativeScrollRef()?.getBoundingClientRect();
  if (!content || !window || !line) return;
  const place = line.getBoundingClientRect();
  return {
    content,
    window,
    place,
    line: place.top - content.top,
    offset: window.top - content.top,
  };
}

/**
 * For what scrolls, so that a line in it can stick (`Sticks`): put `over` around the scrolling view, and call `look`
 * when that is laid out or what is in it gets longer or shorter.
 */
export function useSticks(scroller: RefObject<ScrollViewInstance | null>) {
  const [around] = useState<Around>(() => ({ scroller, stuck: createStore(() => ({})), look: {} }));
  return {
    look: () => around.look.again?.(),
    over: (scrolling: ReactNode) => (
      <Around value={around}>
        {scrolling}
        <Over around={around} />
      </Around>
    ),
  };
}

/**
 * A line in what scrolls (`FlashList`, `ScrollView`, `KeyboardAwareScrollView` of the app), as `position: sticky` is
 * on the web: what is in it stands in it, and stays in view under the top edge once the line is scrolled past, as far
 * as `within` goes. The line keeps its height with nothing in it, so nothing moves as that comes and goes.
 *
 * What is in it is drawn over the scrolling view and not in it: under the edge it stands still then, with nothing to
 * follow the scrolling, which would tremble. It gets none of the contexts around the line.
 */
export function Sticks({
  line,
  within,
  className,
  children,
}: {
  line: Part;
  within?: Part;
  className: string;
  children: ReactNode;
}) {
  const around = useContext(Around);
  useLayoutEffect(() => {
    if (!around || !children) return;
    const now = { what: children, line, within };
    around.stuck.setState({ now });
    return () => {
      if (around.stuck.getState().now === now) around.stuck.setState({ now: undefined });
    };
  }, [around, children, line, within]);
  return (
    <View ref={line} collapsable={false} className={className}>
      {around ? null : children}
    </View>
  );
}

/** Scrolls back to `line` where it is scrolled past, by just that much. */
export function useBackTo(line: Part): () => void {
  const scroller = useContext(Around)?.scroller;
  return () => {
    const at = standsAt(scroller?.current ?? null, line.current);
    if (at && at.offset > at.line - UNDER_TOP)
      scroller?.current?.scrollTo({ y: Math.max(0, at.line - UNDER_TOP), animated: false });
  };
}

function Over({ around }: { around: Around }) {
  const stuck = useStore(around.stuck, ({ now }) => now);
  return stuck ? <OverTop around={around} {...stuck} /> : null;
}

interface Place {
  /** The scrolling view, over which this is, and the line's sides in it. */
  window: { top: number; left: number; width: number; height: number };
  side: { left: number; width: number; height: number };
  line: number;
  end: number;
  offset: number;
}

function OverTop({ around, what, line, within }: Stuck & { around: Around }) {
  const over = useRef<HostInstance>(null);
  const [place, setPlace] = useState<Place>();
  useLayoutEffect(() => {
    const look = () => {
      const at = standsAt(around.scroller.current, line.current);
      const from = over.current?.getBoundingClientRect();
      if (!at || !from) return;
      const { window, content } = at;
      const end = within?.current?.getBoundingClientRect().bottom;
      setPlace({
        window: {
          top: window.top - from.top,
          left: window.left - from.left,
          width: window.width,
          height: window.height,
        },
        side: {
          left: at.place.left - window.left,
          width: at.place.width,
          height: at.place.height,
        },
        line: at.line,
        end: end === undefined ? Number.POSITIVE_INFINITY : end - content.top,
        offset: at.offset,
      });
    };
    look();
    around.look.again = look;
    return () => {
      around.look.again = undefined;
    };
  }, [around, line, within]);
  return (
    <View
      ref={over}
      collapsable={false}
      pointerEvents="box-none"
      className="absolute inset-0"
      onLayout={() => around.look.again?.()}
    >
      {place && (
        <Standing scroller={around.scroller} place={place}>
          {what}
        </Standing>
      )}
    </View>
  );
}

/**
 * Moved by React Native's own driver, which sets the view in the event of the scrolling itself. Reanimated lays the
 * view out again for each step, which a slow phone shows late, and once in a while after the next one.
 */
function Standing({
  scroller,
  place: { window, side, line, end, offset },
  children,
}: {
  scroller: Around["scroller"];
  place: Place;
  children: ReactNode;
}) {
  const [scrolled] = useState(() => new Animated.Value(offset));
  useLayoutEffect(() => {
    const following = Animated.attachNativeEvent(
      scroller.current?.getNativeScrollRef() ?? null,
      "onScroll",
      [{ nativeEvent: { contentOffset: { y: scrolled } } }],
      undefined,
    );
    return () => following.detach();
  }, [scroller, scrolled]);
  const translateY = useMemo(() => {
    // Scrolled so far, the line is at the edge; so far, the end of `within` comes to what stands there.
    const past = line - UNDER_TOP;
    const over = end - side.height - UNDER_TOP;
    const ends = Number.isFinite(over) && over > past;
    return scrolled.interpolate({
      inputRange: [past - 1, past, ...(ends ? [over, over + 1] : [])],
      outputRange: [UNDER_TOP + 1, UNDER_TOP, ...(ends ? [UNDER_TOP, UNDER_TOP - 1] : [])],
      extrapolateRight: Number.isFinite(over) ? "extend" : "clamp",
    });
  }, [scrolled, line, end, side.height]);
  return (
    <View pointerEvents="box-none" className="absolute overflow-hidden" style={window}>
      <Animated.View
        pointerEvents="box-none"
        style={[{ position: "absolute" }, side, { transform: [{ translateY }] }]}
      >
        {children}
      </Animated.View>
    </View>
  );
}
