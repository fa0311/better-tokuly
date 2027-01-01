import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { Animated, type HostInstance, type ScrollViewInstance, View } from "react-native";
import { createStore, type StoreApi, useStore } from "zustand";
import { useStandsOnTop, useSticksToTop } from "#/components/stands-on-top";
import { useIsCurrentPage } from "#/components/tabs";

/** Between the top edge of what scrolls and what sticks there. */
const UNDER_TOP = 8;

type Part = RefObject<HostInstance | null>;
interface Sticking {
  what: ReactNode;
  line: Part;
  within?: Part;
}
interface Around {
  scroller: RefObject<ScrollViewInstance | null>;
  stuck: StoreApi<{ now?: Sticking }>;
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
    place,
    line: place.top - content.top,
    offset: window.top - content.top,
  };
}

/**
 * For what scrolls, so that a line in it can stick (`Sticks`): put `around` around the scrolling view and `Stuck` at
 * the end of what is in it, and call `look` when that is laid out or gets longer or shorter.
 */
export function useSticks(scroller: RefObject<ScrollViewInstance | null>) {
  const [around] = useState<Around>(() => ({ scroller, stuck: createStore(() => ({})), look: {} }));
  return {
    look: () => around.look.again?.(),
    around: (scrolling: ReactNode) => <Around value={around}>{scrolling}</Around>,
  };
}

/**
 * A line in what scrolls (`FlashList`, `ScrollView`, `KeyboardAwareScrollView` of the app), as `position: sticky` is
 * on the web: what is in it stands in it, and stays in view under the top edge once the line is scrolled past, as far
 * as `within` goes. The line keeps its height with nothing in it, so nothing moves as that comes and goes.
 *
 * What is in it is drawn at the end of the scrolling view (`Stuck`), over what comes after the line; a finger that
 * begins to drag on it scrolls. It gets none of the contexts around the line.
 *
 * The toasts keep off both its places: under the top edge, and in the line where a list begins with that.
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
  useSticksToTop(line, around?.scroller, UNDER_TOP, useIsCurrentPage());
  const onLayout = useStandsOnTop(line);
  useLayoutEffect(() => {
    if (!around || !children) return;
    const now = { what: children, line, within };
    around.stuck.setState({ now });
    return () => {
      if (around.stuck.getState().now === now) around.stuck.setState({ now: undefined });
    };
  }, [around, children, line, within]);
  return (
    <View ref={line} collapsable={false} className={className} onLayout={onLayout}>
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

/** What sticks now, as the last thing in the scrolling view: over everything else in it. */
export function Stuck() {
  const around = useContext(Around);
  return around && <StuckIn around={around} />;
}

function StuckIn({ around }: { around: Around }) {
  const now = useStore(around.stuck, (stuck) => stuck.now);
  return now ? <OnLine around={around} {...now} /> : null;
}

interface Place {
  side: { top: number; left: number; width: number; height: number };
  end: number;
  offset: number;
}

function OnLine({ around, what, line, within }: Sticking & { around: Around }) {
  const [place, setPlace] = useState<Place>();
  useLayoutEffect(() => {
    const look = () => {
      const at = standsAt(around.scroller.current, line.current);
      if (!at) return;
      const { content, place, offset } = at;
      const end = within?.current?.getBoundingClientRect().bottom;
      setPlace({
        side: {
          top: at.line,
          left: place.left - content.left,
          width: place.width,
          height: place.height,
        },
        end: end === undefined ? Number.POSITIVE_INFINITY : end - content.top,
        offset,
      });
    };
    look();
    around.look.again = look;
    return () => {
      around.look.again = undefined;
    };
  }, [around, line, within]);
  return (
    place && (
      <Standing scroller={around.scroller} place={place}>
        {what}
      </Standing>
    )
  );
}

/**
 * Moved by React Native's own driver, as its sticky headers are: it sets the view in the event of the scrolling
 * itself. Reanimated lays the view out again for each step, which a slow phone shows late, and once in a while after
 * the next one.
 */
function Standing({
  scroller,
  place: { side, end, offset },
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
    // Scrolled so far, the line is at the edge; from there on what is in it goes along, to the end of `within`.
    const past = side.top - UNDER_TOP;
    const room = Math.max(0, end - side.height - side.top);
    const far = Number.isFinite(room) ? room : 1;
    return scrolled.interpolate({
      inputRange: [past, past + far],
      outputRange: [0, far],
      extrapolateLeft: "clamp",
      extrapolateRight: Number.isFinite(room) ? "clamp" : "extend",
    });
  }, [scrolled, side.top, side.height, end]);
  return (
    <Animated.View
      pointerEvents="box-none"
      style={[{ position: "absolute" }, side, { transform: [{ translateY }] }]}
    >
      {children}
    </Animated.View>
  );
}
