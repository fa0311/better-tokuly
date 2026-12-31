import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import {
  findNodeHandle,
  type LayoutChangeEvent,
  type ScrollViewInstance,
  type View,
} from "react-native";
import {
  KeyboardControllerNative,
  useKeyboardHandler,
  useWindowDimensions,
} from "react-native-keyboard-controller";
import {
  type SharedValue,
  scrollTo,
  useAnimatedRef,
  useScrollOffset,
  useSharedValue,
} from "react-native-reanimated";

/** Of the part of a screen that the keyboard makes shorter. */
export type PartProps = {
  ref: RefObject<View | null>;
  onLayout(event: LayoutChangeEvent): void;
};
/** Of what is left of that part above the keyboard. */
export type RoomProps = { onLayout(event: LayoutChangeEvent): void };

/**
 * What stands at the foot of the list `scroller` stays there while the keyboard makes the part of the screen around it
 * shorter and longer. On Android the list itself does it (`./keeps-foot.android.tsx`).
 */
export function KeepsFoot({
  scroller,
  children,
}: {
  scroller: RefObject<ScrollViewInstance | null>;
  children(part?: PartProps, room?: RoomProps): ReactNode;
}) {
  const part = useRef<View>(null);
  const whole = useRef(0);
  const foot = useSharedValue(0);
  const owed = useSharedValue<Owed | null>(null);
  return (
    <FollowsKeyboard scroller={scroller} foot={foot} owed={owed}>
      {children(
        {
          ref: part,
          onLayout: ({ nativeEvent }) => {
            const { height } = nativeEvent.layout;
            whole.current = height;
            const tag = findNodeHandle(part.current);
            if (tag)
              KeyboardControllerNative.viewPositionInWindow(tag).then(
                ({ y }) => foot.set(y + height),
                () => {}, // It has just gone.
              );
          },
        },
        {
          onLayout: ({ nativeEvent }) => {
            const step = owed.get();
            // The room of an earlier moment of the keyboard: the one that is waited for still comes.
            if (!step || Math.abs(whole.current - step.covers - nativeEvent.layout.height) > 1)
              return;
            owed.set(null);
            scroller.current?.scrollTo({ y: step.to, animated: false });
          },
        },
      )}
    </FollowsKeyboard>
  );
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
