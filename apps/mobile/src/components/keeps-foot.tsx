import { type ReactNode, type RefObject, useEffect } from "react";
import type { LayoutChangeEvent, ScrollViewInstance, View } from "react-native";
import { useKeyboardHandler, useWindowDimensions } from "react-native-keyboard-controller";
import {
  type AnimatedRef,
  type SharedValue,
  scrollTo,
  useAnimatedRef,
  useScrollOffset,
  useSharedValue,
} from "react-native-reanimated";
import { keyboardCovers } from "#/components/keyboard-covers";

/** Of what the keyboard leaves of a part of the screen. */
export type RoomProps = { onLayout(event: LayoutChangeEvent): void };

/**
 * What stands at the foot of the list `scroller` stays there while the keyboard makes `part` of the screen around it
 * shorter and longer. On Android the list itself does it (`./keeps-foot.android.tsx`).
 */
export function KeepsFoot({
  scroller,
  part,
  children,
}: {
  scroller: RefObject<ScrollViewInstance | null>;
  part: AnimatedRef<View>;
  children(room?: RoomProps): ReactNode;
}) {
  const owed = useSharedValue<Owed | null>(null);
  return (
    <FollowsKeyboard scroller={scroller} part={part} owed={owed}>
      {children({
        onLayout: ({ nativeEvent }) => {
          const step = owed.get();
          // The room of an earlier moment of the keyboard: the one that is waited for still comes.
          if (!step || Math.abs(step.left - nativeEvent.layout.height) > 1) return;
          owed.set(null);
          scroller.current?.scrollTo({ y: step.to, animated: false });
        },
      })}
    </FollowsKeyboard>
  );
}

/**
 * Where a list belongs once its part is as short as what the keyboard has `left` of it. Until then the platform stops a list
 * that is near its end short of it, and a keyboard that grows in one step (the row of suggestions) says so only once.
 */
type Owed = { to: number; left: number };

/**
 * Scrolls a list by what the keyboard covers of `part` around it. It stands
 * around that part to hear of the keyboard first: the part gets longer at once when the keyboard gets shorter, and
 * the platform then moves a list that is at its end.
 */
function FollowsKeyboard({
  scroller,
  part,
  owed,
  children,
}: {
  scroller: RefObject<ScrollViewInstance | null>;
  part: AnimatedRef<View>;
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
    const now = keyboardCovers(part, window, height);
    if (!now) return;
    const { covers, leaves } = now;
    if (covers === 0 && covered.get() === 0) return;
    const from = start.get() ?? offset.get() - covered.get();
    start.set(from);
    covered.set(covers);
    const to = Math.max(0, from + covers);
    owed.set({ to, left: leaves });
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
    [part, window],
  );
  return children;
}
