import { Portal, PortalHost } from "@rn-primitives/portal";
import {
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  type HostInstance,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
  type ViewProps,
} from "react-native";
import { Pressable } from "react-native-gesture-handler";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";
import { create } from "zustand";
import { ABOVE_BOTTOM_BARS, UNDER, useAfloat } from "#/components/page-end";
import { useStandsOnBottom } from "#/components/stands-on-bottom";
import { BAR, useFootBarHeight, useFootKept, useLastingTopEnd } from "#/components/stands-on-top";
import { ToastArea } from "#/components/toast-area";
import { useFrontWindow, useFullWindow } from "#/components/windows";
import { StageTheme, useTheme } from "#/lib/theme";

/** How far down what is urgent reaches, by who says so, and in which window (none: the app's own). */
const useUrgent = create<{ ends: Record<string, { end: number; window?: string }> }>(() => ({
  ends: {},
}));
const reaches = (id: string, end: number, window?: string) =>
  useUrgent.setState(({ ends }) => ({ ends: { ...ends, [id]: { end, window } } }));
const isGone = (id: string) =>
  useUrgent.setState(({ ends: { [id]: _gone, ...ends } }) => ({ ends }));

/**
 * How far down `window` (the app's own unless said) what is urgent reaches (0: nothing is): toasts and a card over the
 * pages stand under it. `but`: whoever asks, without its own.
 */
export const useUrgentEnd = (window?: string, but?: string) =>
  useUrgent(({ ends }) =>
    Math.max(
      0,
      ...Object.entries(ends).map(([id, it]) => (it.window === window && id !== but ? it.end : 0)),
    ),
  );

/**
 * What has to be pressed now if at all (a running SOS), on the screen it belongs to: the toasts hang under it for as
 * long as it is there and `on` (its screen is in front).
 */
export function Urgent({ on = true, ...view }: ViewProps & { on?: boolean }) {
  const id = useId();
  const box = useRef<HostInstance>(null);
  const tell = () =>
    box.current?.measureInWindow((_x, y, _width, height) => {
      if (height > 0) reaches(id, y + height);
    });
  useEffect(() => {
    if (!on) return;
    tell();
    return () => isGone(id);
  }, [id, on]);
  return <View ref={box} {...view} onLayout={on ? tell : undefined} />;
}

/** Where a header ends, on a screen that has none too. */
export const useBarEnd = () => (useContext(SafeAreaInsetsContext)?.top ?? 0) + BAR;

/**
 * iOS's window above all others, without which VoiceOver would know only what is in it for as long as something is:
 * by default the window says that it is modal.
 */
export function Above({ children }: { children?: ReactNode }) {
  return (
    <FullWindowOverlay unstable_accessibilityContainerViewIsModal={false}>
      {children}
    </FullWindowOverlay>
  );
}

const hostOf = (window: string) => `urgent${window}`;

/**
 * A card that has to be answered wherever the person is (a call that rings): over every page, sheet and full-screen
 * modal, in the window in front. It lies where the bar of a page or a modal ends, in all of them, so that the way out
 * of what is open stays free and the card stands still when a window opens or closes under it. It moves nothing, and
 * the keyboard and the field that is typed in stay as they were. It is drawn again in another window, so what it
 * knows belongs to whoever draws this. Its buttons are `Pressable`s of the gesture library: React Native's own hear
 * nothing over a sheet (`ToastArea`).
 */
export function UrgentCard(props: Omit<ViewProps, "style">) {
  const id = useId();
  const front = useFrontWindow();
  const card = <Card id={id} window={front} {...props} />;
  if (Platform.OS === "ios") return <Above>{card}</Above>;
  return (
    <InWindow id={id} window={front}>
      {card}
    </InWindow>
  );
}

/** Draws it in `window` (none: where it is), in the colours it has here. */
function InWindow({
  id,
  window,
  children,
}: {
  id: string;
  window: string | undefined;
  children: ReactNode;
}) {
  const stage = useContext(StageTheme);
  if (window === undefined) return children;
  return (
    <Portal name={hostOf(id)} hostName={hostOf(window)}>
      <StageTheme.Provider value={stage}>{children}</StageTheme.Provider>
    </Portal>
  );
}

/** How high what stays over every page is, wherever it stands now (0: nothing does). */
const useStays = create<{ height: number }>(() => ({ height: 0 }));
const tellHeight = ({ nativeEvent }: LayoutChangeEvent) =>
  useStays.setState({ height: nativeEvent.layout.height });

/**
 * How much is taken right under the head of a page that keeps its foot by what stays there (the small player, with
 * what is free around it), for what begins there and cannot be scrolled out from under it. It stays when the call
 * ends, for as long as whoever asks is mounted: nothing moves then.
 */
export function useRoomUnderHead(): number {
  const height = useStays((stays) => stays.height);
  const room = height && UNDER + height;
  const [kept, setKept] = useState(room);
  if (room > kept) setKept(room);
  return Math.max(room, kept);
}

/**
 * What stays for as long as something goes on elsewhere (the small player of a call or a room): over every page above
 * its bottom bars and what the page has at its own foot (`useFootBar`), or under what stands at the top of one that
 * needs its foot itself (`useKeepsFoot`), and in the window that fills the screen, if one does, where that window's
 * bar ends. There the bottom is a player's or a tool's, and what comes under the bar (a toast, an `UrgentCard`) comes
 * under this. A sheet lies over it as over the page. Its buttons are those of the gesture library, as an `UrgentCard`'s.
 */
export function StaysOver(view: Omit<ViewProps, "style">) {
  const id = useId();
  const window = useFullWindow();
  const left = useFootKept();
  const topEnd = useLastingTopEnd();
  useEffect(() => () => useStays.setState({ height: 0 }), []);
  if (window === undefined && left !== undefined)
    return <UnderBar id={id} from={topEnd} left={left} {...view} />;
  if (window === undefined) return <AboveBars {...view} />;
  if (Platform.OS === "ios")
    return (
      <Above>
        <UnderBar id={id} {...view} />
      </Above>
    );
  return (
    <InWindow id={id} window={window}>
      <UnderBar id={id} window={window} {...view} />
    </InWindow>
  );
}

/** The cards that wait, the one that came first before the others. */
const useWaiting = create<{ ids: readonly string[] }>(() => ({ ids: [] }));

/** Where what floats over the foot of the page in front stands: over its bottom bars, and the one it has itself. */
export function useAboveBars(): number {
  const { bottom } = useSafeAreaInsets();
  const bar = useFootBarHeight();
  return bottom + ABOVE_BOTTOM_BARS + (bar && bar + UNDER);
}

/**
 * A card that waits for an answer and is in no hurry (a new version of the app, the offer of push): over the foot of every page, where no
 * title and no way back is, above the small player and what the page has there. The page can be scrolled out from under
 * it (`PageEnd`). On a page that needs its foot itself (`useKeepsFoot`) it waits out of sight until the person is on
 * another; the keyboard, a sheet and what fills the screen lie over it. One at a time: the next waits for its answer.
 */
export function WaitsAtFoot(view: Omit<ViewProps, "style">) {
  const id = useId();
  const box = useRef<HostInstance>(null);
  const first = useWaiting(({ ids }) => ids[0] === id);
  useLayoutEffect(() => {
    useWaiting.setState(({ ids }) => ({ ids: [...ids, id] }));
    return () => useWaiting.setState(({ ids }) => ({ ids: ids.filter((other) => other !== id) }));
  }, [id]);
  const keptFoot = useFootKept() !== undefined;
  const shown = first && !keptFoot;
  const tell = useStandsOnBottom(box, shown);
  const above = useAboveBars();
  const player = useAfloat((afloat) => afloat.player);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (!shown) return;
    useAfloat.setState({ card: height });
    return () => useAfloat.setState({ card: 0 });
  }, [shown, height]);
  return (
    <View
      {...view}
      ref={box}
      onLayout={({ nativeEvent }) => {
        // Out of sight it has no height, and is as high as it was once it is back.
        if (nativeEvent.layout.height > 0) setHeight(nativeEvent.layout.height);
        tell();
      }}
      style={[
        styles.waits,
        { bottom: above + (player && player + UNDER) },
        !shown && { display: "none" },
      ]}
    />
  );
}

function AboveBars(view: ViewProps) {
  const box = useRef<HostInstance>(null);
  const tell = useStandsOnBottom(box, true);
  const bottom = useAboveBars();
  useEffect(() => () => useAfloat.setState({ player: 0 }), []);
  return (
    <View
      {...view}
      ref={box}
      onLayout={(event) => {
        tellHeight(event);
        useAfloat.setState({ player: event.nativeEvent.layout.height });
        tell();
      }}
      style={[styles.stays, { bottom }]}
    />
  );
}

function UnderBar({
  id,
  window,
  from = 0,
  left = 0,
  ...view
}: ViewProps & {
  id: string;
  window?: string;
  /** Down to where the page has controls, and where it begins at the left. */
  from?: number;
  left?: number;
}) {
  const top = Math.max(useBarEnd(), from) + UNDER;
  const { onLayout } = useReach(id, top, window);
  return (
    <View
      {...view}
      onLayout={(event) => {
        tellHeight(event);
        onLayout(event);
      }}
      style={[styles.stays, { top, left: left + styles.stays.left }]}
    />
  );
}

/** Says how far down it reaches that begins at `top` of `window`, for as long as it is there. */
function useReach(id: string, top: number, window: string | undefined) {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (height === 0) return;
    reaches(id, top + height, window);
    return () => isGone(id);
  }, [id, top, height, window]);
  return {
    onLayout: ({ nativeEvent }: LayoutChangeEvent) => setHeight(nativeEvent.layout.height),
  };
}

function Card({ id, window, ...view }: ViewProps & { id: string; window: string | undefined }) {
  const { colors } = useTheme();
  const bar = useBarEnd();
  const others = useUrgentEnd(window, id);
  const top = Math.max(bar, others) + UNDER;
  const { onLayout } = useReach(id, top, window);
  return (
    // A tap beside its buttons is for nothing: neither for what lies under it.
    <Pressable
      accessible={false}
      onLayout={onLayout}
      style={[styles.card, { top, backgroundColor: colors.surface }]}
    >
      <View {...view} />
    </Pressable>
  );
}

/** Where a window of its own draws what is urgent while it is the one in front (`WindowToaster`). */
export function UrgentHost({ window, inSheet }: { window: string; inSheet: boolean }) {
  return (
    <ToastArea inSheet={inSheet}>
      <PortalHost name={hostOf(window)} />
    </ToastArea>
  );
}

const styles = StyleSheet.create({
  stays: {
    position: "absolute",
    left: 12,
    maxWidth: "90%",
    zIndex: 40,
    elevation: 8,
  },
  waits: {
    position: "absolute",
    left: 12,
    right: 12,
    alignItems: "center",
  },
  card: {
    position: "absolute",
    left: 12,
    right: 12,
    zIndex: 60,
    elevation: 12,
    borderRadius: 28,
    padding: 12,
  },
});
