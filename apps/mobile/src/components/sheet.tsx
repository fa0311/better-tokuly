import type { BottomSheetMethods } from "@expo/ui/community/bottom-sheet";
import { Portal, PortalHost } from "@rn-primitives/portal";
import {
  createContext,
  forwardRef,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { create } from "zustand";
import { discardsUnsent } from "#/components/confirm";
import { useKeyboardFrame, useKeyboardStaysAway } from "#/components/keyboard";
import { NativeSheet } from "#/components/native-sheet";
import { InTallSheet } from "#/components/reveal";
import { SheetSearches, SheetTexts, type TypedTexts } from "#/components/sheet-text";
import { OnNoScreen } from "#/components/stands-on-top";
import { WindowToaster } from "#/components/toast";
import { OwnKeyboard } from "#/components/window-keyboard";
import { useClosedByLink } from "#/lib/followed-link";
import { sheetHeight, useLayout } from "#/lib/layout";
import { useScreenInFront } from "#/lib/screen-in-front";
import { StageTheme, useTheme } from "#/lib/theme";
import { useAttention } from "#/lib/use-attention";

/** Where every `Sheet` is drawn: once, in the root layout, inside the app's providers. */
export const SheetHost = PortalHost;

const ModalHostName = createContext<string | undefined>(undefined);

/** The modal screens' hosts, the one presented last at the end. */
const useModalHosts = create<{ names: string[] }>(() => ({ names: [] }));

/**
 * The host of the modal screen on top (undefined: `SheetHost`), for a sheet opened from outside
 * any screen's tree (`confirm()`), which must still show over the modal it was asked from.
 */
export function currentSheetHost(): string | undefined {
  return useModalHosts.getState().names.at(-1);
}

/** Whether the host a sheet was opened over is still there: a modal that is left takes what it draws along. */
export function useHostStands(host: string | undefined): boolean {
  return useModalHosts(({ names }) => host === undefined || names.includes(host));
}

/**
 * `currentSheetHost()` as it was when `open` became true, for what is presented from no screen and stays (a call's
 * screen): it has a host of its own, which is no place for itself. Should the one it was in go, it goes to the next.
 */
export function useHostUnder(open: boolean): string | undefined {
  const names = useModalHosts((state) => state.names);
  const [host, setHost] = useState(open ? names.at(-1) : undefined);
  const [was, setWas] = useState(open);
  if (was !== open) {
    setWas(open);
    setHost(open ? names.at(-1) : undefined);
  } else if (host !== undefined && !names.includes(host)) setHost(names.at(-1));
  return host;
}

/** Draws the sheets inside it at the host given (`currentSheetHost()`). */
export const SheetHostScope = ModalHostName.Provider;

/**
 * Where the sheets of a screen presented as a modal are drawn: inside it. iOS
 * presents a sheet from the view controller it is drawn in, and one drawn at
 * `SheetHost`, under the modal, takes the modal down to show itself (#1191).
 */
export function ModalSheetHost({
  children,
  focused = true,
}: {
  children: ReactNode;
  /** The modal is the screen in front: `confirm()` asks over it (a screen pushed over it takes them). */
  focused?: boolean;
}) {
  const name = `modal${useId()}`;
  useEffect(() => {
    if (!focused) return;
    useModalHosts.setState(({ names }) => ({ names: [...names, name] }));
    return () =>
      useModalHosts.setState(({ names }) => ({ names: names.filter((other) => other !== name) }));
  }, [name, focused]);
  return (
    <ModalHostName.Provider value={name}>
      {children}
      <PortalHost name={name} />
    </ModalHostName.Provider>
  );
}

/**
 * A sheet rising from the bottom, drawn by the platform (Jetpack Compose's
 * `ModalBottomSheet`, SwiftUI's sheet) through `@expo/ui`: it can be dragged
 * down, closes on the back button and a tap outside, and fits its content
 * up to most of the space above the keyboard (a `ScrollView` inside scrolls
 * the rest). `onClose` is called when the person closes it, not when
 * `visible` turns false. `onDismiss` runs after the platform finishes closing.
 *
 * Closed by the person with words typed in it that were not sent, it asks before they are lost,
 * and comes back with them on a no (`TextField` and `TextInput` of `./sheet-text` tell it). What
 * the screen closes itself (a cancel button, a save that went through) closes without a question.
 *
 * A search in it (`SearchField`) is empty at every opening: one is over once its sheet has closed.
 *
 * It is up only while its screen is in front: a link that opens another screen over it puts it
 * away, and it is back, as it was, when that screen is. A link that leads to the screen it is over, or
 * any link where it is of no screen (what the layouts hold: the create sheets, `confirm()`), closes it
 * as the person would (`#/lib/followed-link`): the page that was asked for shows.
 *
 * It is drawn at `SheetHost` (in a modal, at its `ModalSheetHost`), not where
 * it is written: a sheet opened from a list row would otherwise sit inside
 * that list's `ScrollView`, which takes the first tap while the keyboard is
 * open to close it (#975). It still
 * belongs to the component that wrote it: a row that unmounts (recycled,
 * scrolled out of a list's window) takes its sheet along. The colours of the
 * place it was opened from come along.
 *
 * Nothing of it exists until it opens, and it goes once it has closed: a
 * timeline's rows each hold sheets, and the host would otherwise draw all of
 * them again whenever one row changes (#1006).
 */
export type SheetRef = Pick<BottomSheetMethods, "close">;

interface SheetProps {
  visible: boolean;
  onClose(): void;
  /** False while the person may not close it (an answer is on its way): no drag, back or tap outside. */
  dismissible?: boolean;
  onDismiss?(): void;
  testID?: string;
  /**
   * The share of the window the content is tall, whatever is in it: for a list, which scrolls in the room its
   * parts leave. Less where the keyboard leaves less, so that what stands at its foot is above the keyboard. It
   * goes from edge to edge.
   */
  height?: number;
  children: ReactNode;
}

export const Sheet = forwardRef<SheetRef, SheetProps>(function Sheet(props, ref) {
  const [mounted, setMounted] = useState(props.visible);
  if (props.visible && !mounted) setMounted(true);
  if (!mounted) return null;
  return <OpenSheet {...props} ref={ref} onClosed={() => setMounted(false)} />;
});

const OpenSheet = forwardRef<SheetRef, SheetProps & { onClosed(): void }>(
  function OpenSheet(props, ref) {
    const name = useId();
    const stage = useContext(StageTheme);
    const host = useContext(ModalHostName);
    const inFront = useScreenInFront();
    // Out here: the portal it is drawn through is in no screen.
    const leave = useRef(() => {});
    useKeyboardStaysAway(props.visible);
    useClosedByLink(props.visible && (props.dismissible ?? true), () => leave.current());
    // The host draws every sheet in one list, and keys none of them: this key keeps each sheet
    // itself (and what is typed in it) when one before it goes, as a row leaving a list does.
    return (
      <Portal name={`sheet${name}`} hostName={host}>
        <StageTheme.Provider key={name} value={stage}>
          <OwnKeyboard>
            <SheetBody {...props} ref={ref} inFront={inFront} leave={leave} />
          </OwnKeyboard>
        </StageTheme.Provider>
      </Portal>
    );
  },
);

/** How a followed link closes it (`OpenSheet` hears the link, the body knows of the words). */
type Leave = RefObject<() => void>;

const SheetBody = forwardRef<
  SheetRef,
  SheetProps & { inFront: boolean; leave: Leave; onClosed(): void }
>(function SheetBody(
  {
    visible,
    inFront,
    leave,
    onClose,
    onDismiss,
    onClosed,
    dismissible = true,
    testID,
    height: share,
    children,
  },
  ref,
) {
  const theme = useTheme();
  const { height } = useWindowDimensions();
  const { fold } = useLayout();
  const top = useContext(SafeAreaInsetsContext)?.top ?? 0;
  const keyboard = useKeyboardFrame();
  // Frame by frame, as the platform lifts the sheet over the keyboard: told of the end alone, a tall
  // one would fall to its new height first and be lifted after.
  const room = useAnimatedStyle(
    () => ({ maxHeight: sheetHeight(height, top, -keyboard.value, fold) }),
    [height, top, fold],
  );
  // Nothing until it is measured: a toast that is there already stays where it is.
  const [tall, setTall] = useState(0);
  const [typed] = useState<TypedTexts>(() => new Map());
  const [searches] = useState(() => new Map<string, () => void>());
  /** Closed over words not sent: the question is on screen instead. */
  const [asking, setAsking] = useState(false);
  const shown = visible && inFront && !asking;
  useAttention(visible && inFront);
  const now = useRef({ visible, shown, onClose, onDismiss, onClosed });
  now.current = { visible, shown, onClose, onDismiss, onClosed };
  /** The platform's sheet is away but this one is not closed: it comes back. */
  const aside = useRef(!shown);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const finish = () => {
    aside.current = false;
    try {
      now.current.onDismiss?.();
    } finally {
      for (const empty of searches.values()) empty();
      now.current.onClosed();
    }
  };
  const onFinish = useRef(finish);
  onFinish.current = finish;
  useEffect(() => {
    if (shown) aside.current = false;
    // Closed by its owner while it was away: the platform has nothing more to say.
    else if (!visible && aside.current) onFinish.current();
  }, [shown, visible]);

  const ask = async () => {
    setAsking(true);
    const discard = await discardsUnsent();
    if (!alive.current) return;
    setAsking(false);
    if (!discard || !now.current.visible) return;
    for (const putBack of [...typed.values()]) putBack();
    now.current.onClose();
  };

  leave.current = () => {
    if (typed.size === 0) onClose();
    else if (!asking) void ask();
  };

  return (
    <NativeSheet
      ref={ref}
      shown={shown}
      dismissible={dismissible}
      color={theme.colors.surface}
      onClose={() => {
        if (!now.current.visible) return;
        if (!now.current.shown) aside.current = true;
        else if (typed.size > 0) {
          aside.current = true;
          void ask();
        } else now.current.onClose();
      }}
      onDismiss={() => {
        if (!aside.current) finish();
      }}
    >
      <Animated.View style={room}>
        <View
          testID={testID}
          onLayout={({ nativeEvent }) => setTall(nativeEvent.layout.height)}
          className="shrink bg-surface px-2 pb-3"
          style={theme.variables}
        >
          <OnNoScreen>
            <SheetTexts.Provider value={typed}>
              <SheetSearches.Provider value={searches}>
                {share === undefined ? (
                  children
                ) : (
                  <View
                    className="-mx-2"
                    style={{ height: Math.round(height * share), flexShrink: 1 }}
                  >
                    <InTallSheet value={true}>{children}</InTallSheet>
                  </View>
                )}
              </SheetSearches.Provider>
            </SheetTexts.Provider>
          </OnNoScreen>
          <WindowToaster shown={shown} sheet={tall} />
        </View>
      </Animated.View>
    </NativeSheet>
  );
});
