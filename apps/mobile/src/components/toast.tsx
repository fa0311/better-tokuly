import { type ReactNode, useEffect, useId, useRef } from "react";
import {
  AccessibilityInfo,
  AppState,
  type HostInstance,
  Platform,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import { FullWindowOverlay } from "react-native-screens";
import { Toaster as SonnerToaster } from "sonner-native";
import { create } from "zustand";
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
/** Between it and the toasts under it. */
const URGENT_GAP = 8;

/**
 * What has to be pressed now if at all (a ringing call, a running SOS): the toasts of the app's own
 * window stand under it for as long as it is there and `on` (its screen is in front).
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

/** Where toasts are drawn: once, in the root layout, clear of the status bar. */
export function Toaster() {
  const covered = useWindowOver();
  useEffect(() => {
    readLeast();
    const back = AppState.addEventListener("change", (state) => state === "active" && readLeast());
    return () => back.remove();
  }, []);
  return covered ? null : <Toasts />;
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
  return inFront ? <Toasts inSheet={inSheet} /> : null;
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
 * Swiped up, a toast goes. Over a sheet too they stand at the top of the screen, above the sheet;
 * what is urgent lies behind that one and cannot be pressed anyway.
 */
function Toasts({ inSheet = false }: { inSheet?: boolean }) {
  const { colors, dark } = useTheme();
  const { height } = useWindowDimensions();
  const urgent = useUrgentEnd();
  return (
    <ToastArea inSheet={inSheet}>
      <SonnerToaster
        position="top-center"
        theme={dark ? "dark" : "light"}
        ToasterOverlayWrapper={Platform.OS === "ios" ? Above : undefined}
        swipeToDismissDirection="up"
        visibleToasts={3}
        // Side by side three of them reach down onto a tall sheet: there they lie behind each other,
        // as on the web, and spread when tapped.
        enableStacking={inSheet}
        gap={inSheet ? 8 : undefined}
        duration={STAYS_MS}
        offset={!inSheet && urgent > 0 ? urgent + URGENT_GAP : undefined}
        // The toasts are laid out over this box, which has no height of its own: Android leaves
        // what lies outside its parent out of the accessibility tree. Touches pass through it.
        positionerStyle={{ height }}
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
