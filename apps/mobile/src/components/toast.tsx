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
} from "react-native";
import { LayoutAnimationConfig, withTiming } from "react-native-reanimated";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { Toaster as SonnerToaster, type ToastAnimation } from "sonner-native";
import { create } from "zustand";
import { keyboardNow, typedInNow } from "#/components/keyboard";
import { useTopEnd, useTopSide } from "#/components/stands-on-top";
import { ToastArea } from "#/components/toast-area";
import { Above, UNDER, UrgentHost, useBarEnd, useUrgentEnd } from "#/components/urgent";
import { useFrontWindow, useFullWindow, useOwnWindow, useWindowOver } from "#/components/windows";
import { sticker, useTheme } from "#/lib/theme";

/**
 * A short message that comes and goes by itself: something was done, or failed (the web's
 * `sonner`, through `sonner-native`, under the same calls). `toast(message)` informs,
 * `toast.success` confirms what the person did, `toast.error` says what went wrong
 * (`errorMessage(error)`). A toast never asks anything: a question is a `confirm()`.
 */
export { toast } from "sonner-native";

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
 * (`stands-on-top.tsx`) and what is urgent (`Urgent`); in a full-screen modal its bar. In a sheet's window they hang
 * where they do on what the sheet is over, so that one stands still when a sheet opens or closes under it; only over
 * a sheet too tall for that they hang from the status bar. Where that would have them on the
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

/** What is over everything in a window of its own (`Sheet`, `FullScreenModal`): its toasts while it is the one in front, and what is urgent; `sheet`: how tall the sheet in it is. */
export function WindowToaster({ shown, sheet }: { shown: boolean; sheet?: number }) {
  return shown ? <InWindow sheet={sheet} /> : null;
}

function InWindow({ sheet }: { sheet?: number }) {
  const window = useOwnWindow(sheet === undefined);
  const inFront = useFrontWindow() === window;
  const bar = useBarEnd();
  const page = usePageStart();
  const side = useTopSide();
  const full = useFullWindow();
  const onPage = full === undefined;
  const over = useUrgentEnd(full);
  const urgent = useUrgentEnd(window);
  const { height } = useWindowDimensions();
  const usual = Math.max(onPage ? page : bar, over, urgent);
  const fits = sheet === undefined || usual + UNDER + A_TOAST <= height - sheet - HANDLE;
  // Drawn above all windows there (`Above`).
  if (Platform.OS === "ios") return null;
  return (
    <>
      {inFront && (
        <Toasts
          sheet={sheet}
          under={fits ? usual : urgent || undefined}
          beside={onPage && fits ? side : undefined}
        />
      )}
      <UrgentHost window={window} inSheet={sheet !== undefined} />
    </>
  );
}

/** What the toasts of a page hang under. */
const usePageStart = () => Math.max(useBarEnd(), useTopEnd(), useUrgentEnd());

function ToastsOfApp({ page }: { page?: string }) {
  const floor = useBottoms(({ tops }) => Math.min(...Object.values(tops)));
  return <Toasts under={usePageStart()} floor={floor} beside={useTopSide()} screen={page} />;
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

type ToastId = string | number;
/** What the toasts hang under where that is not the usual, and how far down there is room. */
interface Place {
  under?: number;
  end: number;
}

/** Hears that a toast has come, and answers what to do when it has gone. */
const Came = createContext<(id: ToastId) => () => void>(() => () => {});

function Coming({ toastId, children }: { toastId: ToastId; children: ReactNode }) {
  const came = useContext(Came);
  useLayoutEffect(() => came(toastId), [came, toastId]);
  return children;
}

/** Where those stood whose window closed under them, or had one open over it: in the next they stand there too. */
const handedOn = new Map<ToastId, Place>();

/**
 * Where the toasts hang that would hang from `start`, and what they have under them: clear of the field that is
 * typed in (`clearOfField`). Asked once, as the first of them comes and before it is seen: the field that is typed
 * in, the form that scrolls and the keyboard that goes move no toast.
 */
function usePlace(start: number, height: number) {
  const [place, setPlace] = useState<Place & { seen: boolean }>({ end: height, seen: true });
  const stands = useRef<Place>(place);
  stands.current = { under: place.under, end: place.end };
  /** The window goes, and not the toasts. */
  const goes = useRef(false);
  useLayoutEffect(() => {
    goes.current = false;
    return () => {
      goes.current = true;
    };
  }, []);
  const now = useRef({ start, height });
  now.current = { start, height };
  const [came] = useState(() => {
    let there = 0;
    const find = async () => {
      handedOn.clear();
      setPlace((last) => ({ ...last, seen: false }));
      const field = await typedInNow();
      const { start, height } = now.current;
      const floor = height - keyboardNow();
      const { from, end } = clearOfField(start, floor, field);
      setPlace({ under: from > start ? from : undefined, end, seen: true });
    };
    return (id: ToastId) => {
      there += 1;
      const stood = handedOn.get(id);
      handedOn.delete(id);
      if (there === 1) {
        if (stood) setPlace({ ...stood, seen: true });
        else void find();
      }
      return () => {
        there -= 1;
        if (goes.current) handedOn.set(id, stands.current);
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
        {/* One that goes on in another window neither goes in the one nor comes in the other. */}
        <LayoutAnimationConfig skipEntering skipExiting>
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
        </LayoutAnimationConfig>
      </Came.Provider>
    </ToastArea>
  );
}
