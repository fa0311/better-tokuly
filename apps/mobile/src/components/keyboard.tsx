import { cssInterop } from "nativewind";
import {
  type ComponentProps,
  type ComponentRef,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  codegenNativeCommands,
  findNodeHandle,
  type HostInstance,
  type LayoutChangeEvent,
  type ScrollViewInstance,
  TextInput,
  View,
  type ViewProps,
} from "react-native";
import {
  KeyboardAvoidingView as AvoidingView,
  KeyboardAwareScrollView as AwareScrollView,
  KeyboardController,
  KeyboardControllerNative,
  KeyboardEvents,
  useKeyboardContext,
  useKeyboardHandler,
  useKeyboardState,
  useReanimatedKeyboardAnimation,
  useWindowDimensions,
} from "react-native-keyboard-controller";
import {
  type SharedValue,
  scrollTo,
  useAnimatedRef,
  useScrollOffset,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { PagePlace } from "#/components/keep-place";
import { type Part, Reveal, useReveal } from "#/components/reveal";
import { LEAST_ROOM, ROOM_UNDER, useKept } from "#/components/scroll-view";
import { typeOn } from "#/components/window-keyboard";

/**
 * The soft keyboard, for every screen, through react-native-keyboard-controller (its
 * `KeyboardProvider` is in the root layout). The library follows the keyboard frame by frame on
 * both platforms, Android edge to edge and the iOS interactive swipe-down included, and finds
 * where a view sits on the window itself: no screen measures its header or carries an offset
 * per platform, and none listens to `Keyboard` on its own. It holds in every window: the library knows
 * the app's and a `Modal`'s, and is told of a sheet's (`./window-keyboard`).
 */

cssInterop(AvoidingView, { className: "style" });
cssInterop(AwareScrollView, {
  className: "style",
  contentContainerClassName: "contentContainerStyle",
});

type AvoidingProps = Omit<
  ComponentProps<typeof AvoidingView>,
  "behavior" | "automaticOffset" | "keyboardVerticalOffset" | "contentContainerStyle"
> & { className?: string };

/**
 * A part of a screen that keeps its bottom above the keyboard: a composer at the foot of a list,
 * a form's last field. It pads by as much of it as the keyboard covers, wherever it sits. The library asks where
 * that is once, as the part is laid out; on Android its patch answers only when the screen itself stands under its header.
 *
 * What is in it is never of no height, whatever the keyboard leaves (`LEAST_ROOM`), and so what a form is sent with
 * is its `bar`, not one of its children: beside it they would be squeezed to nothing.
 */
export function KeyboardAvoidingView({
  bar,
  keepsFootOf,
  onLayout,
  children,
  ...props
}: AvoidingProps & {
  /** Stands under the rest, as tall as it is. */
  bar?: ReactNode;
  /**
   * A list in it that is read from its top: what stood at its foot stays there as the keyboard makes it
   * shorter and longer again. An `inverted` list does that by itself. Without a `scrollEventThrottle`: that leaves out
   * where a scroll ended, from where this one starts.
   */
  keepsFootOf?: RefObject<ScrollViewInstance | null>;
}) {
  const part = useRef<View>(null);
  const whole = useRef(0);
  const foot = useSharedValue(0);
  const owed = useSharedValue<Owed | null>(null);
  if (!keepsFootOf)
    return (
      <AvoidingView behavior="padding" automaticOffset onLayout={onLayout} {...props}>
        <Room pointerEvents={props.pointerEvents}>{children}</Room>
        {bar}
      </AvoidingView>
    );
  return (
    <FollowsKeyboard scroller={keepsFootOf} foot={foot} owed={owed}>
      <AvoidingView
        ref={part}
        behavior="padding"
        automaticOffset
        {...props}
        onLayout={(event: LayoutChangeEvent) => {
          onLayout?.(event);
          const { height } = event.nativeEvent.layout;
          whole.current = height;
          const tag = findNodeHandle(part.current);
          if (tag)
            KeyboardControllerNative.viewPositionInWindow(tag).then(
              ({ y }) => foot.set(y + height),
              () => {}, // It has just gone.
            );
        }}
      >
        <Room
          onLayout={({ nativeEvent }) => {
            const step = owed.get();
            // The room of an earlier moment of the keyboard: the one that is waited for still comes.
            if (!step || Math.abs(whole.current - step.covers - nativeEvent.layout.height) > 1)
              return;
            owed.set(null);
            keepsFootOf.current?.scrollTo({ y: step.to, animated: false });
          }}
        >
          {children}
        </Room>
      </AvoidingView>
    </FollowsKeyboard>
  );
}

/** What the keyboard leaves of a part of the screen, for what is in it. */
function Room(props: Pick<ViewProps, "pointerEvents" | "onLayout" | "children">) {
  return <View testID="keyboard-room" className="shrink grow" style={LEAST_ROOM} {...props} />;
}

/**
 * Where a list belongs once its part is shorter by what the keyboard `covers`. Until then the platform stops a list
 * that is near its end short of it, and a keyboard that grows in one step (the row of suggestions) says so only once.
 */
type Owed = { to: number; covers: number };

/**
 * Scrolls a list by what the keyboard covers of the part around it, which ends at `foot` of the window. It stands
 * around that part to hear of the keyboard first: the part gets longer at once when the keyboard gets shorter, and
 * the platform then moves a list that is at its end.
 */
function FollowsKeyboard({
  scroller,
  foot,
  owed,
  children,
}: {
  scroller: RefObject<ScrollViewInstance | null>;
  foot: SharedValue<number>;
  owed: SharedValue<Owed | null>;
  children: ReactNode;
}) {
  const { height: window } = useWindowDimensions();
  const list = useAnimatedRef<ScrollViewInstance>();
  const offset = useScrollOffset(list);
  useEffect(() => {
    if (scroller.current) list(scroller.current);
  }, [scroller, list]);
  /** How much of the part the keyboard covers. */
  const covered = useSharedValue(0);
  /** Where the list would stand without a keyboard, while one moves. */
  const start = useSharedValue<number | null>(null);
  const follow = (height: number) => {
    "worklet";
    const covers = Math.max(0, foot.get() - (window - height));
    if (covers === 0 && covered.get() === 0) return;
    const from = start.get() ?? offset.get() - covered.get();
    start.set(from);
    covered.set(covers);
    const to = Math.max(0, from + covers);
    owed.set({ to, covers });
    scrollTo(list, 0, to, false);
  };
  const stand = (height: number) => {
    "worklet";
    follow(height);
    start.set(null);
  };
  useKeyboardHandler(
    {
      onSync: (event) => {
        "worklet";
        stand(event.height);
      },
      onStart: () => {
        "worklet";
        start.set(offset.get() - covered.get());
      },
      onMove: (event) => {
        "worklet";
        follow(event.height);
      },
      onInteractive: (event) => {
        "worklet";
        follow(event.height);
      },
      onEnd: (event) => {
        "worklet";
        stand(event.height);
      },
    },
    [foot, window],
  );
  return children;
}

const typed = codegenNativeCommands<{ focus(input: HostInstance): void }>({
  supportedCommands: ["focus"],
});

/**
 * Brings the keyboard back to the field that has the focus. One whose keyboard was put away keeps
 * the focus, and its `focus()`, which React Native skips for the focused field, then does nothing.
 */
export const focusAgain = (input: HostInstance) => typed.focus(input);

/**
 * The field of the page that React Native is told of once its keyboard is back. One for the whole app, not one per
 * window: what was over the page is unmounted by then, and a keyboard that never comes back must leave nothing behind.
 */
let handingBack: { field: HostInstance; stop: () => void } | undefined;

/**
 * For what opens in a window over the page: the page's window gives the focus back to the field that had it, and the
 * keyboard would come up with it, also one that was put away before. Typed in until now, it comes back for more: the
 * page has its room for the keyboard then, also between two windows, when the keyboard itself is on its way back.
 * React Native is told so once it has: it knows one field with the focus, which was the last one typed in over there,
 * and without it no tap beside the field and no `Keyboard.dismiss()` would put the keyboard away again. Not sooner: the
 * touch that closes the other window may end after it, and one on nothing takes the focus from the field that has it.
 */
export function useKeyboardStaysAway(covered: boolean) {
  const room = useKeyboardContext().reanimated.height;
  useLayoutEffect(() => {
    if (!covered) return;
    const focused = TextInput.State.currentlyFocusedInput();
    // Covered again before the keyboard was back, as by the sheet that a choice of a menu opens: the field is still
    // the one typed in, whatever room the page has, and React Native may know of none.
    const waiting = handingBack?.field;
    const again = waiting !== undefined && (!focused || focused === waiting);
    handingBack?.stop();
    if (room.get() === 0 && !again) return focused?.blur();
    const field = focused ?? waiting;
    if (!field) return;
    return () => {
      handingBack?.stop();
      const back = KeyboardEvents.addListener("keyboardDidShow", ({ target }) => {
        const gone = !field.isConnected;
        if (!gone && target !== findNodeHandle(field)) return;
        handingBack?.stop();
        if (!gone) field.focus();
      });
      const stop = () => {
        back.remove();
        handingBack = undefined;
      };
      handingBack = { field, stop };
    };
  }, [covered, room]);
}

/** While somebody types: what brings them back to it later, the field and its keyboard. */
export function typingNow(): (() => void) | undefined {
  const input = TextInput.State.currentlyFocusedInput();
  return input && KeyboardController.isVisible() ? () => typeOn(input) : undefined;
}

/**
 * The field that has the focus, as it stands in its window now, and where the keyboard begins there. Asked of the
 * platform: React does not know where a sheet stands, which the platform moves.
 */
export async function typedInNow(): Promise<{ top: number; bottom: number } | undefined> {
  try {
    const tag = findNodeHandle(TextInput.State.currentlyFocusedInput());
    if (!tag) return;
    const { y, height } = await KeyboardControllerNative.viewPositionInWindow(tag);
    return { top: y, bottom: y + height };
  } catch {
    // It has just gone.
    return;
  }
}

/** The height of the keyboard that is up now (0: none is). */
export const keyboardNow = () =>
  KeyboardController.isVisible() ? KeyboardController.state().height : 0;

type AwareProps = ComponentProps<typeof AwareScrollView> & {
  className?: string;
  contentContainerClassName?: string;
};

/**
 * A scrolling form: the field being typed in is scrolled above the keyboard, with room under it,
 * and the first field that is wrong into view (`Reveal`). The library only follows the caret, which
 * in a tall field stands far above its lower edge and what is said under it: whenever the keyboard has
 * come, has got taller or has gone to another field, the whole field is brought into view.
 */
export function KeyboardAwareScrollView(props: Omit<AwareProps, "ref">) {
  const scroller = useRef<ComponentRef<typeof AwareScrollView>>(null);
  const { height } = useWindowDimensions();
  const floor = height - useKeyboardHeight();
  const reveal = useReveal(scroller, floor);
  const keep = useKept(scroller, floor);
  const last = useRef<Part>(null);
  const now = useRef({ reveal, keep });
  useEffect(() => {
    now.current = { reveal, keep };
  });
  // At the very end: until then the library scrolls with the keyboard, over whatever is asked here.
  const [again] = useState(() => () => {
    const typedIn = TextInput.State.currentlyFocusedInput();
    if (typedIn && last.current?.contains(typedIn)) now.current.reveal(last.current, true);
    else now.current.keep();
  });
  useKeyboardHandler(
    {
      onEnd: (event) => {
        "worklet";
        if (event.height > 0) scheduleOnRN(again);
      },
    },
    [again],
  );
  return (
    <Reveal
      value={(part) => {
        last.current = part;
        reveal(part);
      }}
    >
      <PagePlace scroller={scroller}>
        <AwareScrollView
          ref={scroller}
          bottomOffset={ROOM_UNDER}
          keyboardShouldPersistTaps="handled"
          {...props}
          style={[LEAST_ROOM, props.style]}
        />
      </PagePlace>
    </Reveal>
  );
}

/**
 * A scrolling form with a bar under it that rides on the keyboard (a composer's tools, a save
 * button). The library knows only the keyboard, so the bar would lie over the field being typed in:
 * the form keeps that field clear of both. `floating`: what lies over the form's foot.
 */
export function KeyboardFormWithBar({
  bar,
  floating,
  ...form
}: Omit<AwareProps, "ref" | "bottomOffset"> & { bar: ReactNode; floating?: ReactNode }) {
  const [barHeight, setBarHeight] = useState(0);
  return (
    <KeyboardAvoidingView
      className="flex-1"
      bar={<View onLayout={(event) => setBarHeight(event.nativeEvent.layout.height)}>{bar}</View>}
    >
      <KeyboardAwareScrollView {...form} bottomOffset={ROOM_UNDER + barHeight} />
      {floating}
    </KeyboardAvoidingView>
  );
}

/** Whether the soft keyboard is up. */
export function useKeyboardVisible(): boolean {
  return useKeyboardState((state) => state.isVisible);
}

/** How much of the window this is in the soft keyboard covers (0 while it is closed). */
function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);
  useKeyboardHandler(
    {
      onSync: (event) => {
        "worklet";
        scheduleOnRN(setHeight, event.height);
      },
      onStart: (event) => {
        "worklet";
        if (event.height > 0) scheduleOnRN(setHeight, event.height);
      },
      onEnd: (event) => {
        "worklet";
        scheduleOnRN(setHeight, event.height);
      },
    },
    [],
  );
  return height;
}

/** The same frame by frame while it moves, for the UI thread: how far up it is, as a negative number. */
export function useKeyboardFrame() {
  return useReanimatedKeyboardAnimation().height;
}
