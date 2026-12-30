import { Portal, PortalHost } from "@rn-primitives/portal";
import { type ReactNode, useContext, useEffect, useId, useRef, useState } from "react";
import { type HostInstance, Platform, StyleSheet, View, type ViewProps } from "react-native";
import { Pressable } from "react-native-gesture-handler";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";
import { create } from "zustand";
import { BAR } from "#/components/stands-on-top";
import { ToastArea } from "#/components/toast-area";
import { useFrontWindow } from "#/components/windows";
import { StageTheme, useTheme } from "#/lib/theme";

/** Between what hangs from the top and what it hangs under. */
export const UNDER = 8;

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
  const stage = useContext(StageTheme);
  const card = <Card id={id} window={front} {...props} />;
  if (Platform.OS === "ios") return <Above>{card}</Above>;
  if (front === undefined) return card;
  return (
    <Portal name={hostOf(id)} hostName={hostOf(front)}>
      <StageTheme.Provider value={stage}>{card}</StageTheme.Provider>
    </Portal>
  );
}

function Card({ id, window, ...view }: ViewProps & { id: string; window: string | undefined }) {
  const { colors } = useTheme();
  const bar = useBarEnd();
  const others = useUrgentEnd(window, id);
  const top = Math.max(bar, others) + UNDER;
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (height === 0) return;
    reaches(id, top + height, window);
    return () => isGone(id);
  }, [id, top, height, window]);
  return (
    // A tap beside its buttons is for nothing: neither for what lies under it.
    <Pressable
      accessible={false}
      onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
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
