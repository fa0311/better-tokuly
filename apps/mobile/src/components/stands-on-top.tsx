import { useIsFocused } from "expo-router";
import { HeaderHeightContext } from "expo-router/react-navigation";
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { type HostInstance, Platform, ScrollView, View, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { create } from "zustand";

/**
 * What stands at the top of the screen in front: its header and, under it, the tabs, the search field
 * and the chips that do not scroll away. The toasts hang under all of it (`Toaster`), so that they lie
 * on none of it, on every screen, without the screen's doing: the navigators put each screen in
 * a `ScreenTop`, and those controls tell it where they stand.
 */

/** A header's height, also kept free where a screen draws its own or lays its controls over a picture. */
export const BAR = Platform.OS === "ios" ? 44 : 56;

/** Less than this between two of them holds no toast. */
const A_TOAST = 80;

interface Part {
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

/** Down to where each screen in front has controls, and how wide a column of them is on its right. */
const useTops = create<{ tops: Record<string, { end: number; side: number }> }>(() => ({
  tops: {},
}));
export const useTopEnd = () => useTops(({ tops }) => Math.max(0, ...each(tops, "end")));
export const useTopSide = () => useTops(({ tops }) => Math.max(0, ...each(tops, "side")));
const each = (tops: Record<string, { end: number; side: number }>, key: "end" | "side") =>
  Object.values(tops).map((top) => top[key]);

type Ref = RefObject<HostInstance | null>;
interface Frame {
  parts: Map<Ref, { beside: boolean }>;
  measure(): void;
}
const InFrame = createContext<Frame | null>(null);

/** What is in a window of its own (a sheet, a full-screen modal) stands on no screen. */
export const OnNoScreen = ({ children }: { children: ReactNode }) => (
  <InFrame.Provider value={null}>{children}</InFrame.Provider>
);

/** One screen of a navigator, its native header included. */
export function ScreenTop({ children }: { children: ReactNode }) {
  const id = useId();
  const box = useRef<HostInstance>(null);
  const focused = useIsFocused();
  const header = useContext(HeaderHeightContext) ?? 0;
  const { top } = useSafeAreaInsets();
  const width = useRef(0);
  const now = useRef({ focused, header, start: 0 });
  now.current = { focused, header, start: Math.max(header, top + BAR) };
  const [frame] = useState<Frame>(() => {
    const held: Frame["parts"] = new Map();
    const measure = () => {
      const { focused, header, start } = now.current;
      const around = box.current;
      if (!around || !focused) return;
      const parts: Part[] = [];
      // Within the screen, not in the window: where it stands once a screen that slides in has.
      for (const [ref, { beside }] of held)
        ref.current?.measureLayout(around, (x, y, _width, height) => {
          if (height > 0)
            parts.push({
              top: header + y,
              bottom: header + y + height,
              side: beside ? width.current - x : undefined,
            });
        });
      const end = endOf(start, parts);
      const side = Math.max(0, ...parts.map((part) => part.side ?? 0));
      const before = useTops.getState().tops[id];
      if (before?.end !== end || before.side !== side)
        useTops.setState(({ tops }) => ({ tops: { ...tops, [id]: { end, side } } }));
    };
    return { parts: held, measure };
  });
  useEffect(() => {
    if (!focused) return;
    frame.measure();
    return () => useTops.setState(({ tops: { [id]: _gone, ...tops } }) => ({ tops }));
  }, [id, frame, focused, header, top]);
  return (
    <InFrame.Provider value={frame}>
      <View
        ref={box}
        collapsable={false}
        style={{ flex: 1 }}
        onLayout={({ nativeEvent }) => {
          width.current = nativeEvent.layout.width;
          frame.measure();
        }}
      >
        {children}
      </View>
    </InFrame.Provider>
  );
}

/**
 * For a control that may stand at the top of a screen: give what comes back to the `onLayout` of the
 * view in `ref`. In what scrolls it stands nowhere: it can be scrolled out from under a toast.
 */
export function useStandsOnTop(ref: Ref, beside = false): () => void {
  const frame = useContext(InFrame);
  const scrolls = useContext(ScrollView.Context) !== null;
  const stands = scrolls ? null : frame;
  useEffect(() => {
    if (!stands) return;
    stands.parts.set(ref, { beside });
    stands.measure();
    return () => {
      stands.parts.delete(ref);
      stands.measure();
    };
  }, [stands, ref, beside]);
  return () => stands?.measure();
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
  const onLayout = useStandsOnTop(ref, beside);
  return <View ref={ref} collapsable={false} {...view} onLayout={onLayout} />;
}
