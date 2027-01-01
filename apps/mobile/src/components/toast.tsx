import {
  A_TOAST,
  A_WHOLE_TOAST,
  ALONE,
  cardPlace,
  cardWaits,
  clearOfField,
  companyNow,
  THREE_TOASTS,
  toastPlace,
  toastsOverCard,
} from "@tokuly/core/toast";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AccessibilityInfo, AppState, Platform, useWindowDimensions } from "react-native";
import { LayoutAnimationConfig, withTiming } from "react-native-reanimated";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { Toaster as SonnerToaster, type ToastAnimation } from "sonner-native";
import { create } from "zustand";
import { useScreenInsets } from "#/components/full-screen-modal";
import { keyboardNow, typedInNow } from "#/components/keyboard";
import { ABOVE_BOTTOM_BARS, UNDER } from "#/components/page-end";
import { useFloor } from "#/components/stands-on-bottom";
import { useScreenPlays, useTopEnd, useTopSide } from "#/components/stands-on-top";
import { ToastArea } from "#/components/toast-area";
import { Above, UrgentHost, useAboveBars, useBarEnd, useUrgentEnd } from "#/components/urgent";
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

/** How far down the toasts reach that stand one under the other, from where they hang (0: none shows). */
const useStanding = create<{ end: number }>(() => ({ end: 0 }));
const tellEnd = (end: number) => {
  useStanding.setState({ end });
  useCompany.setState((last) =>
    companyNow(last, { toasts: end > A_WHOLE_TOAST ? 2 : end > 0 ? 1 : 0 }),
  );
};

/** Who of the toasts and a celebration's card is there. */
const useCompany = create(() => ALONE);

/**
 * How far up from the bottom edge the things stand that the page in front has there; nothing where its toasts do not
 * stand at its foot. They do where it plays something, as they do everywhere on a phone's web: at the top they would
 * lie on what is watched. Under what is urgent they hang from the top there too.
 */
function useFoot(): number | undefined {
  const plays = useScreenPlays();
  const urgent = useUrgentEnd();
  const { height } = useWindowDimensions();
  const floor = useFloor();
  return plays && urgent === 0 ? Math.max(0, height - Math.min(height, floor)) : undefined;
}

/** Down to where the toasts reach on the screen in front once one more has come: three show at most. */
export function useToastEnd(): number {
  const start = Math.max(useTopEnd(), useUrgentEnd()) + UNDER;
  const standing = useStanding(({ end }) => Math.min(end, 2 * A_TOAST)) + A_TOAST;
  return useFoot() === undefined ? start + standing : start;
}

/** How far down a celebration's card may reach: to the bars of the page, or to what stands over them. */
function useCardEnd(): number {
  const { height } = useWindowDimensions();
  const inset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  return Math.min(height - inset - ABOVE_BOTTOM_BARS, useFloor());
}

/**
 * Where the card of a celebration stands on the page in front, under the toasts, while there is one (`on`). Nothing
 * while it waits for toasts that are spread out where it would be (`cardWaits`).
 */
export function useCardPlace(on: boolean): number | undefined {
  const from = usePageStart() + UNDER;
  const company = useCompany();
  const { height } = useWindowDimensions();
  const over = toastsOverCard(from, useCardEnd(), THREE_TOASTS, company.behind);
  const under = cardWaits(company, over) ? undefined : over.card;
  const foot = useFoot();
  const place =
    foot === undefined
      ? under
      : cardPlace(true, height, { sheet: foot, urgent: null, next: 0 }, company, from - UNDER)?.top;
  const up = on && place !== undefined;
  // Told before it is drawn: a toast of the same moment goes by it.
  useLayoutEffect(() => {
    if (!up) return;
    useCompany.setState((last) => companyNow(last, { card: true }));
    return () => useCompany.setState((last) => companyNow(last, { card: false }));
  }, [up]);
  return up ? place : undefined;
}

/**
 * Where toasts are drawn: once, in the root layout. On a page that plays something they stand at its foot, by the rule
 * of a phone's web (`useAtFoot`). Elsewhere they hang under what stands at the top of the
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
  const { bottom } = useScreenInsets();
  return shown ? (
    <InWindow sheet={sheet === undefined ? undefined : sheet + HANDLE + bottom} />
  ) : null;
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
  const fits = sheet === undefined || usual + UNDER + A_TOAST <= height - sheet;
  const atFoot = useAtFoot(sheet ?? 0);
  // Drawn above all windows there (`Above`).
  if (Platform.OS === "ios") return null;
  return (
    <>
      {inFront &&
        (onPage && atFoot ? (
          <Toasts sheet={sheet} foot={atFoot.from} spreads={atFoot.spread} />
        ) : (
          <Toasts
            sheet={sheet}
            under={fits ? usual : urgent || undefined}
            beside={onPage && fits ? side : undefined}
          />
        ))}
      <UrgentHost window={window} inSheet={sheet !== undefined} />
    </>
  );
}

/** What the toasts of a page hang under. */
const usePageStart = () => Math.max(useBarEnd(), useTopEnd(), useUrgentEnd());

/**
 * Where toasts stand at the foot of a page that plays something (`toastPlace`, as on a phone's web): over its bottom
 * bars and what floats there, or over the sheet, which reaches `sheet` up from the edge. Nothing where they hang from
 * the top: on every other page, and over a sheet so tall that they would lie on the page's own header.
 */
function useAtFoot(sheet = 0): { from: number; spread: boolean } | undefined {
  const foot = useFoot();
  const bars = useAboveBars();
  const { height } = useWindowDimensions();
  const controls = useTopEnd();
  const behind = useCompany((company) => company.behind);
  if (foot === undefined) return;
  const { side, offset, spread } = toastPlace(
    true,
    height,
    { sheet: Math.max(foot, sheet), urgent: null, top: 0 },
    behind,
    controls,
  );
  return side === "bottom" ? { from: Math.max(bars + UNDER, offset ?? 0), spread } : undefined;
}

function ToastsOfApp({ page }: { page?: string }) {
  const under = usePageStart();
  const floor = useFloor();
  const beside = useTopSide();
  const atFoot = useAtFoot();
  return atFoot ? (
    <Toasts foot={atFoot.from} spreads={atFoot.spread} screen={page} />
  ) : (
    <Toasts under={under} floor={floor} beside={beside} screen={page} />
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

/** What a sheet has above its content: its handle. Under it the system's bar is, which no content is in. */
const HANDLE = 48;

type ToastId = string | number;
/** What the toasts hang under where that is not the usual, and how far down there is room. */
interface Place {
  /** From the edge they are at, as `end`. */
  under?: number;
  end: number;
  /** They are at the bottom edge, and open upwards. */
  up: boolean;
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
 * in, the form that scrolls and the keyboard that goes move no toast. `up`: from the bottom edge, where the keyboard is.
 */
function usePlace(start: number, height: number, up: boolean) {
  const [place, setPlace] = useState<Place & { seen: boolean }>({ end: height, seen: true, up });
  const stands = useRef<Place>(place);
  stands.current = { under: place.under, end: place.end, up: place.up };
  /** The window goes, and not the toasts. */
  const goes = useRef(false);
  useLayoutEffect(() => {
    goes.current = false;
    return () => {
      goes.current = true;
    };
  }, []);
  const now = useRef({ start, height, up });
  now.current = { start, height, up };
  const [came] = useState(() => {
    let there = 0;
    const find = async () => {
      handedOn.clear();
      setPlace((last) => ({ ...last, seen: false }));
      const field = await typedInNow();
      const { start, height, up } = now.current;
      const keyboard = keyboardNow();
      const { from, end } = up
        ? clearOfField(
            Math.max(start, keyboard),
            height,
            field && { top: height - field.bottom, bottom: height - field.top },
          )
        : clearOfField(start, height - keyboard, field);
      setPlace({ under: from > start ? from : undefined, end, seen: true, up });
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
  // Another page has them at the other edge, which no field was asked about.
  return place.up === up ? { ...place, came } : { under: undefined, end: height, seen: true, came };
}

/**
 * Swiped to the edge it is at, a toast goes. Several stand one under the other from the start, as on a phone's web: a finger
 * cannot rest on them to open a stack, and each may have a button. Over a sheet or a card so tall that three
 * of them would lie on it, and while a celebration's card is up on a page too short for it under three
 * (`useCardPlace`), they stand behind each other instead, and spread when they are pulled down. Each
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
  foot,
  spreads = true,
  screen,
}: {
  /** How far up from the bottom of this window the sheet on it reaches. */
  sheet?: number;
  /** How far down the window they hang; the status bar's end unless said. */
  under?: number;
  /** Where what stands on the bottom of the window begins. */
  floor?: number;
  /** How wide a column of controls on the right is, which they keep off. */
  beside?: number;
  /** At the foot of a page that plays something: how far up from the bottom edge they stand. */
  foot?: number;
  /** There, whether there is room for several one over the other. */
  spreads?: boolean;
  /** The screen they are over; a sheet or a modal is one by itself, with a list of its own. */
  screen?: string;
}) {
  const { colors, dark } = useTheme();
  const { height } = useWindowDimensions();
  const statusBar = useContext(SafeAreaInsetsContext)?.top ?? 0;
  const up = foot !== undefined;
  const start = foot ?? under ?? statusBar;
  const place = usePlace(start, height, up);
  const from = Math.max(start, place.under ?? 0);
  const cardEnd = useCardEnd();
  const behind = useCompany((company) => company.behind);
  const end =
    place.under === undefined && sheet !== undefined ? height - sheet : Math.min(height, floor);
  const past = place.under === undefined ? 0 : UNDER;
  // A celebration waits while a sheet is open: only the toasts of a page have its card under them.
  const spread = up
    ? spreads && place.end - from - past >= THREE_TOASTS
    : Math.min(end, place.end) - from - UNDER >= THREE_TOASTS &&
      (sheet !== undefined ||
        !behind ||
        toastsOverCard(start + UNDER, cardEnd, THREE_TOASTS, behind).both);
  return (
    <ToastArea inSheet={sheet !== undefined}>
      <Came.Provider value={place.came}>
        {/* One that goes on in another window neither goes in the one nor comes in the other. */}
        <LayoutAnimationConfig skipEntering skipExiting>
          <SonnerToaster
            ToastWrapper={Coming}
            position={up ? "bottom-center" : "top-center"}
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
            offset={up ? from + past : from > 0 ? from + UNDER : undefined}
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
