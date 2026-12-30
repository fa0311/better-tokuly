import { A_TOAST, clearOfField } from "@tokuly/core/toast";
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  AccessibilityInfo,
  AppState,
  type HostInstance,
  Platform,
  useWindowDimensions,
  View,
  type ViewProps,
} from "react-native";
import { withTiming } from "react-native-reanimated";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { FullWindowOverlay } from "react-native-screens";
import { Toaster as SonnerToaster, type ToastAnimation } from "sonner-native";
import { create } from "zustand";
import { keyboardNow, typedInNow } from "#/components/keyboard";
import { BAR, useTopEnd, useTopSide } from "#/components/stands-on-top";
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

/** Where what stands on the bottom of the app's own window begins, by who says so. */
const useBottoms = create<{ tops: Record<string, number> }>(() => ({ tops: {} }));

/**
 * For a card that stands on the bottom of a screen (the map's), `on` while its screen is in front: where it
 * leaves no room for several toasts they lie behind each other. Give what comes back to the `onLayout` of
 * the view in `ref`.
 */
export function useStandsOnBottom(ref: RefObject<HostInstance | null>, on: boolean): () => void {
  const id = useId();
  const tell = () =>
    ref.current?.measureInWindow((_x, y, _width, height) => {
      if (height > 0) useBottoms.setState(({ tops }) => ({ tops: { ...tops, [id]: y } }));
    });
  useEffect(() => {
    if (!on) return;
    tell();
    return () => useBottoms.setState(({ tops: { [id]: _gone, ...tops } }) => ({ tops }));
  }, [id, on]);
  return () => on && tell();
}

/** How far down the window what is urgent reaches (0: nothing is): a card over the pages stands under it. */
export const useUrgentEnd = () => useUrgent(({ ends }) => Math.max(0, ...Object.values(ends)));

/** Whether a sheet or a full-screen modal is open over the app's own window (Android). */
export const useWindowOver = () => useWindows(({ open }) => open.length > 0);
export const windowOver = () => useWindows.getState().open.length > 0;

/** How far down the toasts reach that stand one under the other, from where they hang (0: none shows). */
const useStanding = create<{ end: number }>(() => ({ end: 0 }));
const tellEnd = (end: number) => useStanding.setState({ end });

/** Down to where the toasts reach on the screen in front once one more has come: three show at most. */
export const useToastEnd = () =>
  Math.max(useTopEnd(), useUrgentEnd()) +
  UNDER +
  useStanding(({ end }) => Math.min(end, 2 * A_TOAST)) +
  A_TOAST;

/**
 * Where toasts are drawn: once, in the root layout. They hang under what stands at the top of the
 * window in front, whatever that is, and lie on none of it: a screen's header and the controls under it
 * (`stands-on-top.tsx`) and what is urgent (`Urgent`); in a full-screen modal its bar; in a sheet's
 * window, where the sheet stands on the bottom, nothing but the status bar. Where that would have them on the
 * field somebody types in, they hang under the field (`usePlace`). `screen`: the one in front.
 */
export function Toaster({ screen }: { screen?: string }) {
  const covered = useWindowOver();
  useEffect(() => {
    readLeast();
    const back = AppState.addEventListener("change", (state) => state === "active" && readLeast());
    return () => back.remove();
  }, []);
  return covered ? null : <ToastsOfApp page={screen} />;
}

/** The toasts of a window of its own (`Sheet`, `FullScreenModal`), while it is the one in front; `sheet`: how tall the sheet in it is. */
export function WindowToaster({ shown, sheet }: { shown: boolean; sheet?: number }) {
  return Platform.OS === "android" && shown ? <InWindow sheet={sheet} /> : null;
}

function InWindow({ sheet }: { sheet?: number }) {
  const id = useId();
  useEffect(() => {
    useWindows.setState(({ open }) => ({ open: [...open, id] }));
    return () =>
      useWindows.setState(({ open }) => ({ open: open.filter((other) => other !== id) }));
  }, [id]);
  const inFront = useWindows(({ open }) => open.at(-1) === id);
  const bar = useBarEnd();
  return inFront ? <Toasts sheet={sheet} under={sheet === undefined ? bar : undefined} /> : null;
}

/** Where a header ends, on a screen that has none too. */
const useBarEnd = () => (useContext(SafeAreaInsetsContext)?.top ?? 0) + BAR;

function ToastsOfApp({ page }: { page?: string }) {
  const bar = useBarEnd();
  const screen = useTopEnd();
  const urgent = useUrgentEnd();
  const floor = useBottoms(({ tops }) => Math.min(...Object.values(tops)));
  return (
    <Toasts
      under={Math.max(bar, screen, urgent)}
      floor={floor}
      beside={useTopSide()}
      screen={page}
    />
  );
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
 * They come and go where they stand, as on the web: `sonner-native` slides them in from the top and out to it, which
 * is across the header they hang under, and what is urgent.
 */
const IN_PLACE: ToastAnimation = {
  enter: () => {
    "worklet";
    return { initialValues: { opacity: 0 }, animations: { opacity: withTiming(1) } };
  },
  exit: () => {
    "worklet";
    return { initialValues: { opacity: 1 }, animations: { opacity: withTiming(0) } };
  },
};

/** Room for the three toasts that show at once, each with its button, and what is between them. */
const THREE_TOASTS = 3 * 112;
/** What a sheet has above its content: its handle. */
const HANDLE = 48;

/** Hears that a toast has come, and answers what to do when it has gone. */
const Came = createContext<() => () => void>(() => () => {});

function Coming({ children }: { children: ReactNode }) {
  const came = useContext(Came);
  useLayoutEffect(() => came(), [came]);
  return children;
}

/**
 * Where the toasts hang that would hang from `start`, and what they have under them: clear of the field that is
 * typed in (`clearOfField`). Asked once, as the first of them comes and before it is seen: the field that is typed
 * in, the form that scrolls and the keyboard that goes move no toast.
 */
function usePlace(start: number, height: number) {
  const [place, setPlace] = useState<{ under?: number; end: number; seen: boolean }>({
    end: height,
    seen: true,
  });
  const now = useRef({ start, height });
  now.current = { start, height };
  const [came] = useState(() => {
    let there = 0;
    const find = async () => {
      setPlace((last) => ({ ...last, seen: false }));
      const field = await typedInNow();
      const { start, height } = now.current;
      const floor = height - keyboardNow();
      const { from, end } = clearOfField(start, floor, field);
      setPlace({ under: from > start ? from : undefined, end, seen: true });
    };
    return () => {
      there += 1;
      if (there === 1) void find();
      return () => {
        there -= 1;
      };
    };
  });
  return { ...place, came };
}

/**
 * Swiped up, a toast goes. Several stand one under the other from the start, as on a phone's web: a finger
 * cannot rest on them to open a stack, and each may have a button. Over a sheet or a card so tall that three
 * of them would lie on it they stand behind each other instead, and spread when they are pulled down. Each
 * keeps its place for as long as it shows (the patch of `sonner-native`, as of the web's `sonner`): one that
 * comes takes the first free room, and nothing moves under a finger. The one a finger is on is there until it
 * is up, also as one too many; behind each other, a new one goes behind it until then. The time of all of them stands still meanwhile. A stack that was pulled down closes with the screen it was pulled down on. A tap
 * is for what lies under them (`ToastArea`).
 */
function Toasts({
  sheet,
  under,
  floor = Number.POSITIVE_INFINITY,
  beside = 0,
  screen,
}: {
  /** How tall the sheet is that stands on the bottom of this window. */
  sheet?: number;
  /** How far down the window they hang; the status bar's end unless said. */
  under?: number;
  /** Where what stands on the bottom of the window begins. */
  floor?: number;
  /** How wide a column of controls on the right is, which they keep off. */
  beside?: number;
  /** The screen they are over; a sheet or a modal is one by itself, with a list of its own. */
  screen?: string;
}) {
  const { colors, dark } = useTheme();
  const { height } = useWindowDimensions();
  const statusBar = useContext(SafeAreaInsetsContext)?.top ?? 0;
  const start = under ?? statusBar;
  const place = usePlace(start, height);
  const from = Math.max(start, place.under ?? 0);
  const end =
    place.under === undefined && sheet !== undefined
      ? height - sheet - HANDLE
      : Math.min(height, floor);
  const spread = Math.min(end, place.end) - from - UNDER >= THREE_TOASTS;
  return (
    <ToastArea inSheet={sheet !== undefined}>
      <Came.Provider value={place.came}>
        <SonnerToaster
          ToastWrapper={Coming}
          position="top-center"
          theme={dark ? "dark" : "light"}
          ToasterOverlayWrapper={Platform.OS === "ios" ? Above : undefined}
          swipeToDismissDirection="up"
          visibleToasts={3}
          enableStacking={!spread}
          onEnd={tellEnd}
          screen={screen}
          gap={8}
          animation={IN_PLACE}
          duration={STAYS_MS}
          offset={from > 0 ? from + UNDER : undefined}
          // The toasts are laid out over this box, which has no height of its own: Android leaves
          // what lies outside its parent out of the accessibility tree. Touches pass through it.
          positionerStyle={{
            height,
            width: "auto",
            left: 0,
            right: beside,
            opacity: place.seen ? 1 : 0,
          }}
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
      </Came.Provider>
    </ToastArea>
  );
}
