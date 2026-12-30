import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
} from "react";
import { type HostInstance, Platform, ScrollView, View, type ViewProps } from "react-native";
import { create } from "zustand";

/**
 * What stands at the top of the screen in front: its header and, under it, the tabs, the search field
 * and the chips that do not scroll away. The toasts hang under all of it (`Toaster`), so that they lie
 * on none of it, on every screen, without the screen's doing: the navigators put each screen in
 * a `ScreenTop` (`screen-top.tsx`), and those controls tell it where they stand.
 */

/** A header's height, also kept free where a screen draws its own or lays its controls over a picture. */
export const BAR = Platform.OS === "ios" ? 44 : 56;

/** Less than this between two of them holds no toast. */
export const A_TOAST = 80;

export interface Part {
  top: number;
  bottom: number;
  /** It runs down a side of the screen, this wide, and leaves the rest free. */
  side?: number;
}

/** How far down reaches what stands under each other from `start`, with no room for a toast between. */
export function endOf(start: number, parts: readonly Part[]): number {
  let end = start;
  for (const part of [...parts].sort((a, b) => a.top - b.top))
    if (part.side === undefined && part.top < end + A_TOAST) end = Math.max(end, part.bottom);
  return end;
}

/** What a toast with a button takes, with the edges of two that wait behind it and what is left free over it. */
const A_WHOLE_TOAST = 128;

/**
 * Where toasts hang that would hang from `start`: under the field that is typed in, where it leaves them no
 * room above it. One that fills all there is down to `floor`, where the keyboard begins, has them on it.
 */
export function clearOfField(start: number, floor: number, field: Part | undefined): number {
  if (!field || field.bottom <= start || field.top - start >= A_WHOLE_TOAST) return start;
  return floor - field.bottom >= A_TOAST ? field.bottom : start;
}

/** Down to where each screen in front has controls, and how wide a column of them is on its right. */
export const useTops = create<{ tops: Record<string, { end: number; side: number }> }>(() => ({
  tops: {},
}));
export const useTopEnd = () => useTops(({ tops }) => Math.max(0, ...each(tops, "end")));
export const useTopSide = () => useTops(({ tops }) => Math.max(0, ...each(tops, "side")));
const each = (tops: Record<string, { end: number; side: number }>, key: "end" | "side") =>
  Object.values(tops).map((top) => top[key]);

type Ref = RefObject<HostInstance | null>;
export interface Frame {
  /** `scrolled`: how far what it is in has scrolled, which its place in the layout leaves out. */
  parts: Map<Ref, { beside: boolean; scrolled?: RefObject<number> }>;
  measure(): void;
}
export const InFrame = createContext<Frame | null>(null);

/** What is in a window of its own (a sheet, a full-screen modal) stands on no screen. */
export const OnNoScreen = ({ children }: { children: ReactNode }) => (
  <InFrame.Provider value={null}>{children}</InFrame.Provider>
);

/**
 * In what a list begins with (`list.tsx`), which scrolls and stands at the top while the list is at its start:
 * whether the list is the one that is seen, and how far it has scrolled.
 */
export const ListHead = createContext<{ seen: boolean; scrolled: RefObject<number> } | undefined>(
  undefined,
);

/** The page has no header, or one without a title: its own title is what a header would say (`Page`, `Heading`). */
export const TitlesItself = createContext(false);

/**
 * For a control that may stand at the top of a screen: give what comes back to the `onLayout` of the
 * view in `ref`. In what scrolls it stands nowhere: it can be scrolled out from under a toast. Only what a
 * list begins with stands there as well (`ListHead`), for as much of it as is in view (`useStandsStill`).
 * `as` a page's title it does stand there where no header has it (`TitlesItself`), and nowhere else; as a
 * form's field only in what a list begins with, where it says what the list shows.
 */
export function useStandsOnTop(
  ref: Ref,
  {
    beside = false,
    as = "control",
  }: { beside?: boolean; as?: "control" | "field" | "title" | "nothing" } = {},
): () => void {
  const frame = useContext(InFrame);
  const scrolls = useContext(ScrollView.Context) !== null;
  const leads = useContext(ListHead);
  const titles = useContext(TitlesItself);
  const there = {
    control: leads?.seen ?? !scrolls,
    field: leads?.seen ?? false,
    title: titles,
    nothing: false,
  }[as];
  const stands = there ? frame : null;
  const scrolled = leads?.scrolled;
  useEffect(() => {
    if (!stands) return;
    stands.parts.set(ref, { beside, scrolled });
    stands.measure();
    return () => {
      stands.parts.delete(ref);
      stands.measure();
    };
  }, [stands, ref, beside, scrolled]);
  return () => stands?.measure();
}

/** For what scrolls and begins with controls: call it each time it has come to a stand. */
export function useStandsStill(): () => void {
  const frame = useContext(InFrame);
  return () => frame?.measure();
}

/**
 * Around other controls that stand at the top of a screen. `beside`: they run down its right side, and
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
