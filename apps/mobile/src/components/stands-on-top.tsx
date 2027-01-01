import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useRef,
} from "react";
import {
  type HostInstance,
  type LayoutChangeEvent,
  Platform,
  type ScrollViewInstance,
  View,
  type ViewProps,
} from "react-native";
import { create } from "zustand";
import { ScreenInsets } from "#/components/full-screen-modal";
import { ABOVE_BOTTOM_BARS } from "#/components/page-end";
import { ScrollViewContext } from "#/components/scroll-view";

/**
 * What stands at the top of the screen in front: its header and, under it, the tabs, the search field
 * and the chips that do not scroll away. The toasts hang under all of it (`Toaster`), so that they lie
 * on none of it, on every screen, without the screen's doing: the navigators put each screen in
 * a `ScreenTop` (`screen-top.tsx`), and those controls tell it where they stand.
 */

/** A header's height, also kept free where a screen draws its own or lays its controls over a picture. */
export const BAR = Platform.OS === "ios" ? 44 : 56;

export interface Part {
  top: number;
  bottom: number;
  /** It runs down a side of the screen, this wide, and leaves the rest free. */
  side?: number;
  /** It comes and goes (`BelowPlayer`): what has one place for as long as the page is open does not go by it. */
  comes?: boolean;
}

/** Down to where each screen in front has controls, and how wide a column of them is on its right. */
export const useTops = create<{ tops: Record<string, Top> }>(() => ({
  tops: {},
}));
interface Top {
  end: number;
  /** The same without what comes and goes there. */
  lasting: number;
  side: number;
  /** Where what the screen has at its foot begins at the left, if it needs that itself (`useKeepsFoot`). */
  foot?: number;
  /** How high the bar is that it has at its foot, over the tab bar (`useFootBar`); 0 without one. */
  bar: number;
  /** It plays something (`usePlays`). */
  plays: boolean;
}
export const useTopEnd = () => useTops(({ tops }) => Math.max(0, ...each(tops, "end")));
/** Down to where the screen in front has what is there for as long as it is open. */
export const useLastingTopEnd = () => useTops(({ tops }) => Math.max(0, ...each(tops, "lasting")));
export const useTopSide = () => useTops(({ tops }) => Math.max(0, ...each(tops, "side")));
export const useFootBarHeight = () => useTops(({ tops }) => Math.max(0, ...each(tops, "bar")));
/** How far from the left the screen in front begins that needs its foot itself; nothing where it does not. */
export const useFootKept = () =>
  useTops(({ tops }) => Object.values(tops).find(({ foot }) => foot !== undefined)?.foot);
/** Whether the screen in front plays something: toasts stand at its foot (`Toaster`). */
export const useScreenPlays = () =>
  useTops(({ tops }) => Object.values(tops).some(({ plays }) => plays));
const each = (tops: Record<string, Top>, key: "end" | "lasting" | "side" | "bar") =>
  Object.values(tops).map((top) => top[key]);

type Ref = RefObject<HostInstance | null>;
export interface Frame {
  /** `scrolled`: how far what it is in has scrolled, which its place in the layout leaves out. */
  parts: Map<Ref, { beside: boolean; comes: boolean; scrolled?: RefObject<number> }>;
  /** Each line whose word sticks to the top of what it scrolls in (`useSticksToTop`): there, `under` its edge. */
  sticking: Map<Ref, { scroller: RefObject<ScrollViewInstance | null>; under: number }>;
  /** What needs the foot of the screen itself. */
  feet: Set<Ref>;
  /** How high each bar is that stands at its foot. */
  bars: Map<string, number>;
  /** What plays on it. */
  players: Set<string>;
  measure(): void;
}
export const InFrame = createContext<Frame | null>(null);

/** What is in a window of its own (a sheet, a full-screen modal) stands on no screen. */
export const OnNoScreen = ({ children }: { children: ReactNode }) => (
  <InFrame.Provider value={null}>{children}</InFrame.Provider>
);

/**
 * In what a list begins with (`list.tsx`) and in a page that scrolls as a whole (`Page`), which stand at the top while
 * nothing is scrolled: whether it is the one that is seen, and how far it has scrolled. `form`: its fields ask for
 * something, and say nothing of what is shown.
 */
export const ListHead = createContext<
  { seen: boolean; scrolled: RefObject<number>; form?: boolean } | undefined
>(undefined);

/**
 * A header of the navigator is over the screen, as its options say. Not read off the header's height: Android
 * tells 0 while a screen slides in, and what goes by that moves once the height comes.
 */
export const UnderHeader = createContext(false);

/** The page has no header, or one without a title: its own title is what a header would say (`Page`, `Heading`). */
export const TitlesItself = createContext(false);

/**
 * For a control that may stand at the top of a screen: give what comes back to the `onLayout` of the
 * view in `ref`. In what scrolls it stands nowhere: it can be scrolled out from under a toast. Only what a
 * list or a page begins with stands there as well (`ListHead`), for as much of it as is in view (`useStandsStill`).
 * `as` a page's title it does stand there where no header has it (`TitlesItself`), and nowhere else; as a
 * form's field only in what a list begins with, where it says what the list shows.
 */
export function useStandsOnTop(
  ref: Ref,
  {
    beside = false,
    comes = false,
    as = "control",
  }: { beside?: boolean; comes?: boolean; as?: "control" | "field" | "title" | "nothing" } = {},
): () => void {
  const frame = useContext(InFrame);
  const scrolls = useContext(ScrollViewContext) !== null;
  const leads = useContext(ListHead);
  const titles = useContext(TitlesItself);
  const there = {
    control: leads?.seen ?? !scrolls,
    field: leads ? leads.seen && !leads.form : false,
    title: titles,
    nothing: false,
  }[as];
  const stands = there ? frame : null;
  const scrolled = leads?.scrolled;
  useEffect(() => {
    if (!stands) return;
    stands.parts.set(ref, { beside, comes, scrolled });
    stands.measure();
    return () => {
      stands.parts.delete(ref);
      stands.measure();
    };
  }, [stands, ref, beside, comes, scrolled]);
  return () => stands?.measure();
}

/**
 * For a line in what scrolls, whose word stays in view under the top edge once it is scrolled past (`Sticks`): the
 * toasts hang under that place for as long as the line is there, stuck by then or not, as on the web. So they lie on
 * none of it, and none moves as the word comes or the page is scrolled. `on`: the page is the one that is seen.
 */
export function useSticksToTop(
  line: Ref,
  scroller: RefObject<ScrollViewInstance | null> | undefined,
  under: number,
  on: boolean,
): void {
  const frame = useContext(InFrame);
  useEffect(() => {
    if (!frame || !scroller || !on) return;
    frame.sticking.set(line, { scroller, under });
    frame.measure();
    return () => {
      frame.sticking.delete(line);
      frame.measure();
    };
  }, [frame, line, scroller, under, on]);
}

/**
 * For a screen whose foot is in use up to the edge (a talk's newest messages and its field, the answer to a story):
 * what stays over every page (`StaysOver`) hangs under what stands at its top instead. Give what comes back to the
 * `onLayout` of the view in `ref`, which is as wide as the screen.
 */
export function useKeepsFoot(ref: Ref): () => void {
  const frame = useContext(InFrame);
  useEffect(() => {
    if (!frame) return;
    frame.feet.add(ref);
    frame.measure();
    return () => {
      frame.feet.delete(ref);
      frame.measure();
    };
  }, [frame, ref]);
  return () => frame?.measure();
}

/**
 * For the bar at the foot of a page that is read from its top (the field of a thread): what stays over every page
 * (`StaysOver`) stands on it. Give what comes back to the bar's `onLayout`, and leave room under the end of
 * what scrolls over it (`STAYS_CLEAR`), so that its last line can be scrolled clear.
 */
export function useFootBar(): (event: LayoutChangeEvent) => void {
  const id = useId();
  const frame = useContext(InFrame);
  // A page that has no tab bar under it has its own where that would be.
  const over = useContext(ScreenInsets) === null ? ABOVE_BOTTOM_BARS : 0;
  useEffect(() => {
    if (!frame) return;
    return () => {
      frame.bars.delete(id);
      frame.measure();
    };
  }, [frame, id]);
  return ({ nativeEvent }) => {
    frame?.bars.set(id, Math.max(0, nativeEvent.layout.height - over));
    frame?.measure();
  };
}

/**
 * For a player that a page is about: what it shows begins at the top, where toasts hang on other pages. The kit's stages
 * say so (`VideoStage`, the `FeedStage` of shorts); a screen does for the time it is read, when it has no stage yet.
 */
export function usePlays(): void {
  const id = useId();
  const frame = useContext(InFrame);
  useEffect(() => {
    if (!frame) return;
    frame.players.add(id);
    frame.measure();
    return () => {
      frame.players.delete(id);
      frame.measure();
    };
  }, [frame, id]);
}

/** The room under the end of what scrolls over a bar at the foot (`useFootBar`), always there: nothing moves. */
export const STAYS_CLEAR = 80;

/** For what scrolls and begins with controls: call it each time it has come to a stand, or is laid out anew. */
export function useStandsStill(): () => void {
  const frame = useContext(InFrame);
  return () => frame?.measure();
}

/**
 * Around other controls that stand at the top of a screen, as the card of the one thing a page is about, with what
 * can be done with it. `beside`: they run down its right side, and
 * the toasts keep to the left of them.
 */
export function StandsOnTop({
  beside,
  ...view
}: Omit<ViewProps, "onLayout"> & { beside?: boolean }) {
  const ref = useRef<HostInstance>(null);
  const onLayout = useStandsOnTop(ref, { beside });
  return <View ref={ref} collapsable={false} {...view} onLayout={onLayout} />;
}
