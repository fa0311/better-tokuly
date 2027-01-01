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
  type ScrollViewInstance,
  TextInput,
  View,
  type ViewProps,
} from "react-native";
import {
  KeyboardAwareScrollView as AwareScrollView,
  KeyboardController,
  KeyboardControllerNative,
  KeyboardEvents,
  useFocusedInputHandler,
  useKeyboardContext,
  useKeyboardHandler,
  useKeyboardState,
  useReanimatedKeyboardAnimation,
  useWindowDimensions,
} from "react-native-keyboard-controller";
import Animated, {
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { PagePlace } from "#/components/keep-place";
import { KeepsFoot, type RoomProps } from "#/components/keeps-foot";
import { keyboardCovers } from "#/components/keyboard-covers";
import { PageEnd } from "#/components/page-end";
import { type Part, Reveal, useReveal } from "#/components/reveal";
import { LEAST_ROOM, ROOM_UNDER, useKept } from "#/components/scroll-view";
import { useFootBar } from "#/components/stands-on-top";
import { Stuck, useSticks } from "#/components/sticks";
import { typeOn } from "#/components/window-keyboard";

/**
 * The soft keyboard, for every screen, through react-native-keyboard-controller (its
 * `KeyboardProvider` is in the root layout). The library follows the keyboard frame by frame on
 * both platforms, Android edge to edge and the iOS interactive swipe-down included, and what keeps clear of it
 * finds where it sits on the window itself: no screen measures its header or carries an offset
 * per platform, and none listens to `Keyboard` on its own. It holds in every window: the library knows
 * the app's and a `Modal`'s, and is told of a sheet's (`./window-keyboard`).
 */

cssInterop(AwareScrollView, {
  className: "style",
  contentContainerClassName: "contentContainerStyle",
});

/**
 * A part of a screen that keeps its bottom above the keyboard: a composer at the foot of a list,
 * a form's last field. It pads by as much of it as the keyboard covers, wherever it sits. All of it happens on the UI
 * thread, as in a sheet: where the part stands is looked up there as the keyboard moves, so that a page whose
 * JavaScript is still busy has its bar over the keyboard too.
 *
 * What is in it is never of no height, whatever the keyboard leaves (`LEAST_ROOM`), and so what a form is sent with
 * is its `bar`, not one of its children: beside it they would be squeezed to nothing.
 */
export function KeyboardAvoidingView({
  bar,
  keepsFootOf,
  enabled = true,
  style,
  onLayout,
  children,
  ...props
}: ViewProps & {
  className?: string;
  /** Stands under the rest, as tall as it is. */
  bar?: ReactNode;
  /** `false`: the keyboard is for something else, and covers it. */
  enabled?: boolean;
  /**
   * A list in it that is read from its top: what stood at its foot stays there as the keyboard makes it
   * shorter and longer again. An `inverted` list does that by itself. Without a `scrollEventThrottle`: that leaves out
   * where a scroll ended, from where this one starts.
   */
  keepsFootOf?: RefObject<ScrollViewInstance | null>;
}) {
  const part = useAnimatedRef<View>();
  const { height: window } = useWindowDimensions();
  const keyboard = useKeyboardFrame();
  /** Set as the part is laid out anew: under a keyboard at rest nothing else says that it is looked up again. */
  const laidOut = useSharedValue<unknown>(null);
  const clear = useAnimatedStyle(() => {
    void laidOut.value;
    const up = enabled ? -keyboard.value : 0;
    return { paddingBottom: up > 0 ? (keyboardCovers(part, window, up)?.covers ?? 0) : 0 };
  }, [enabled, window]);
  const avoiding = (room?: RoomProps) => (
    <Animated.View
      ref={part}
      {...props}
      style={[style, clear]}
      onLayout={(event) => {
        laidOut.value = event.nativeEvent.layout;
        onLayout?.(event);
      }}
    >
      <Room pointerEvents={props.pointerEvents} {...room}>
        {children}
      </Room>
      {bar}
    </Animated.View>
  );
  return keepsFootOf ? (
    <KeepsFoot scroller={keepsFootOf} part={part}>
      {avoiding}
    </KeepsFoot>
  ) : (
    avoiding()
  );
}

/** What the keyboard leaves of a part of the screen, for what is in it. */
function Room(props: Pick<ViewProps, "pointerEvents" | "onLayout" | "children">) {
  return <View testID="keyboard-room" className="shrink grow" style={LEAST_ROOM} {...props} />;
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

/**
 * The library counts from the caret, which stands a little above the lower edge of its field. With that, a field of one
 * line has all of its room from the library's own scrolling, and no second one goes after it.
 */
const UNDER_CARET = ROOM_UNDER + 12;

type AwareProps = ComponentProps<typeof AwareScrollView> & {
  className?: string;
  contentContainerClassName?: string;
};

/**
 * A scrolling form: the field being typed in is scrolled above the keyboard, with room under it,
 * and the first field that is wrong into view (`Reveal`). The library only follows the caret, which
 * in a tall field stands far above its lower edge and what is said under it: whenever the keyboard has
 * come, has got taller or has gone to another field, the whole field is brought into view with the room under it.
 */
export function KeyboardAwareScrollView(props: Omit<AwareProps, "ref">) {
  const scroller = useRef<ComponentRef<typeof AwareScrollView>>(null);
  const { height } = useWindowDimensions();
  /** How much of the window the keyboard covers, as it was last heard of: asked for, and nothing is drawn by it. */
  const covers = useRef(0);
  const floor = () => height - covers.current;
  const reveal = useReveal(scroller, floor);
  const keep = useKept(scroller, floor);
  const sticks = useSticks(scroller);
  const last = useRef<Part>(null);
  const now = useRef({ reveal, keep });
  useEffect(() => {
    now.current = { reveal, keep };
  });
  const [said] = useState(() => (keyboard: number) => {
    covers.current = keyboard;
  });
  const [again] = useState(() => () => {
    const typedIn = TextInput.State.currentlyFocusedInput();
    const part = typedIn && last.current?.contains(typedIn) ? last.current : undefined;
    // With no room for all of the part, the field alone has the room there is.
    if (!part || !now.current.reveal(part, true)) now.current.keep(true);
  });
  // After the library's own scrolling, over which nothing asked here would hold: that goes with the keyboard to its
  // end, and to a field that takes the focus while the keyboard is up once its caret is known, before that end or after.
  const { selection } = useKeyboardContext();
  const awaitsCaret = useSharedValue(false);
  useKeyboardHandler(
    {
      onSync: (event) => {
        "worklet";
        scheduleOnRN(said, event.height);
      },
      onStart: (event) => {
        "worklet";
        if (event.height > 0) scheduleOnRN(said, event.height);
      },
      onEnd: (event) => {
        "worklet";
        scheduleOnRN(said, event.height);
        const caretOf = selection.get()?.target;
        awaitsCaret.set(event.height > 0 && event.target !== -1 && caretOf !== event.target);
        if (event.height > 0 && !awaitsCaret.get()) scheduleOnRN(again);
      },
    },
    [said, again],
  );
  useFocusedInputHandler(
    {
      onSelectionChange: () => {
        "worklet";
        if (!awaitsCaret.get()) return;
        awaitsCaret.set(false);
        scheduleOnRN(again);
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
        {sticks.around(
          <AwareScrollView
            ref={scroller}
            bottomOffset={UNDER_CARET}
            keyboardShouldPersistTaps="handled"
            {...props}
            style={[LEAST_ROOM, props.style]}
            onLayout={(event) => {
              props.onLayout?.(event);
              sticks.look();
            }}
            onContentSizeChange={(width, height) => {
              props.onContentSizeChange?.(width, height);
              sticks.look();
            }}
          >
            {props.children}
            <PageEnd />
            <Stuck />
          </AwareScrollView>,
        )}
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
  const footBar = useFootBar();
  return (
    <KeyboardAvoidingView
      className="flex-1"
      bar={
        <View
          onLayout={(event) => {
            setBarHeight(event.nativeEvent.layout.height);
            footBar(event);
          }}
        >
          {bar}
        </View>
      }
    >
      <KeyboardAwareScrollView {...form} bottomOffset={UNDER_CARET + barHeight} />
      {floating}
    </KeyboardAvoidingView>
  );
}

/** Whether the soft keyboard is up. */
export function useKeyboardVisible(): boolean {
  return useKeyboardState((state) => state.isVisible);
}

/** The soft keyboard frame by frame while it moves, for the UI thread: how far up it is, as a negative number. */
export function useKeyboardFrame() {
  return useReanimatedKeyboardAnimation().height;
}
