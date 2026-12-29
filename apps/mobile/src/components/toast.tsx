import { type ReactNode, useContext, useEffect, useId, useRef } from "react";
import {
  AccessibilityInfo,
  AppState,
  type HostInstance,
  Platform,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";
import { Toaster as SonnerToaster } from "sonner-native";
import { create } from "zustand";
import { A_TOAST, BAR, useTopEnd, useTopSide } from "#/components/stands-on-top";
import { ToastArea } from "#/components/toast-area";
import { sticker, useTheme } from "#/lib/theme";

/**
 * A short message that comes and goes by itself: something was done, or failed (the web's
 * `sonner`, through `sonner-native`, under the same calls). `toast(message)` informs,
 * `toast.success` confirms what the person did, `toast.error` says what went wrong
 * (`errorMessage(error)`). A toast never asks anything: a question is a `confirm()`.
 */
export { toast } from "sonner-native";

/**
 * The windows open over the app's own, the one in front last. Android draws a sheet and a
 * full-screen modal in windows of their own, above everything of the app's: the toasts are drawn
 * in the one in front, and go on in the one behind it when that closes. iOS has a window for them
 * above all of these.
 */
const useWindows = create<{ open: string[] }>(() => ({ open: [] }));

/** How long a toast stays when nobody says otherwise. */
const STAYS_MS = 4000;
/**
 * The least time the person asked the device to leave something up that waits for a press: Android's
 * "Time to take action", in its accessibility settings. 0 where nothing is asked, and on iOS, which has
 * no such setting.
 */
const useLeast = create<{ ms: number }>(() => ({ ms: 0 }));
const readLeast = () =>
  void AccessibilityInfo.getRecommendedTimeoutMillis(0).then((ms) => useLeast.setState({ ms }));

/** How long a toast with a button stays: no shorter than the device is asked for. */
export const staysFor = (ms = STAYS_MS) => Math.max(ms, useLeast.getState().ms);

/** How far down the window what is urgent reaches, by who says so. */
const useUrgent = create<{ ends: Record<string, number> }>(() => ({ ends: {} }));
/** Between the toasts and what they hang under. */
const UNDER = 8;

/**
 * What has to be pressed now if at all (a ringing call, a running SOS), over whatever screen: the toasts
 * of the app's own window hang under it for as long as it is there and `on` (its screen is in front).
 */
export function Urgent({ on = true, ...view }: ViewProps & { on?: boolean }) {
  const id = useId();
  const box = useRef<HostInstance>(null);
  const tell = () =>
    box.current?.measureInWindow((_x, y, _width, height) => {
      if (height > 0) useUrgent.setState(({ ends }) => ({ ends: { ...ends, [id]: y + height } }));
    });
  useEffect(() => {
    if (!on) return;
    tell();
    return () =>
      useUrgent.setState(({ ends: { [id]: _gone, ...ends } }) => ({
        ends,
      }));
  }, [id, on]);
  return <View ref={box} {...view} onLayout={on ? tell : undefined} />;
}

/** How far down the window what is urgent reaches (0: nothing is): a card over the pages stands under it. */
export const useUrgentEnd = () => useUrgent(({ ends }) => Math.max(0, ...Object.values(ends)));

/** Whether a sheet or a full-screen modal is open over the app's own window (Android). */
export const useWindowOver = () => useWindows(({ open }) => open.length > 0);
export const windowOver = () => useWindows.getState().open.length > 0;

/** Down to where a toast reaches on the screen in front. */
export const useToastEnd = () => Math.max(useTopEnd(), useUrgentEnd()) + UNDER + A_TOAST;

/**
 * Where toasts are drawn: once, in the root layout. They hang under what stands at the top of the
 * window in front, whatever that is, and lie on none of it: a screen's header and the controls under it
 * (`stands-on-top.tsx`) and what is urgent (`Urgent`); in a full-screen modal its bar; in a sheet's
 * window, where the sheet stands on the bottom, nothing but the status bar.
 */
export function Toaster() {
  const covered = useWindowOver();
  useEffect(() => {
    readLeast();
    const back = AppState.addEventListener("change", (state) => state === "active" && readLeast());
    return () => back.remove();
  }, []);
  return covered ? null : <ToastsOfApp />;
}

/** The toasts of a window of its own (`Sheet`, `FullScreenModal`), while it is the one in front. */
export function WindowToaster({ shown, inSheet = true }: { shown: boolean; inSheet?: boolean }) {
  return Platform.OS === "android" && shown ? <InWindow inSheet={inSheet} /> : null;
}

function InWindow({ inSheet }: { inSheet: boolean }) {
  const id = useId();
  useEffect(() => {
    useWindows.setState(({ open }) => ({ open: [...open, id] }));
    return () =>
      useWindows.setState(({ open }) => ({ open: open.filter((other) => other !== id) }));
  }, [id]);
  const inFront = useWindows(({ open }) => open.at(-1) === id);
  const bar = useBarEnd();
  return inFront ? <Toasts inSheet={inSheet} under={inSheet ? undefined : bar} /> : null;
}

/** Where a header ends, on a screen that has none too. */
const useBarEnd = () => (useContext(SafeAreaInsetsContext)?.top ?? 0) + BAR;

function ToastsOfApp() {
  const bar = useBarEnd();
  const screen = useTopEnd();
  const urgent = useUrgentEnd();
  return <Toasts under={Math.max(bar, screen, urgent)} beside={useTopSide()} />;
}

/**
 * iOS's window above all others, without which VoiceOver would know only the toast for as long as
 * one shows: by default the window says that it is modal.
 */
function Above({ children }: { children?: ReactNode }) {
  return (
    <FullWindowOverlay unstable_accessibilityContainerViewIsModal={false}>
      {children}
    </FullWindowOverlay>
  );
}

/**
 * Swiped up, a toast goes. Several lie behind each other, as on the web, and spread when pulled down:
 * side by side three of them reach down over half a page, or onto a tall sheet. A tap is for what lies
 * under them (`ToastArea`).
 */
function Toasts({
  inSheet = false,
  under,
  beside = 0,
}: {
  inSheet?: boolean;
  /** How far down the window they hang; the status bar's end unless said. */
  under?: number;
  /** How wide a column of controls on the right is, which they keep off. */
  beside?: number;
}) {
  const { colors, dark } = useTheme();
  const { height } = useWindowDimensions();
  return (
    <ToastArea inSheet={inSheet}>
      <SonnerToaster
        position="top-center"
        theme={dark ? "dark" : "light"}
        ToasterOverlayWrapper={Platform.OS === "ios" ? Above : undefined}
        swipeToDismissDirection="up"
        visibleToasts={3}
        enableStacking
        gap={8}
        duration={STAYS_MS}
        offset={under === undefined ? undefined : under + UNDER}
        // The toasts are laid out over this box, which has no height of its own: Android leaves
        // what lies outside its parent out of the accessibility tree. Touches pass through it.
        positionerStyle={{ height, width: "auto", left: 0, right: beside }}
        toastOptions={{
          style: {
            ...sticker(colors, "sm"),
            borderRadius: 16,
            backgroundColor: colors.surface,
          },
          titleStyle: { color: colors.ink, fontWeight: "800", fontSize: 15 },
          descriptionStyle: { color: colors["ink-soft"], fontSize: 13 },
        }}
      />
    </ToastArea>
  );
}
