import { Gesture } from "react-native-gesture-handler";
import { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

/** Finger travel that makes a press a swipe. */
const SLOP = 14;
/** How far a swipe sideways goes before letting go moves to the next person, and down before it closes. */
const SWIPE_REEL = 56;
const SWIPE_CLOSE = 90;
/** A flick this fast (points a second) counts from a shorter swipe. */
const FLICK = 500;
const BACK_MS = 200;

export type Swipe = "left" | "right" | "down";

/** The way a swipe started: from where the finger came down to where it became one. */
export function axisOf(down: { x: number; y: number }, now: { x: number; y: number }): "x" | "y" {
  "worklet";
  return Math.abs(now.x - down.x) > Math.abs(now.y - down.y) ? "x" : "y";
}

/** The way a swipe that was let go leads, or nothing: it was too short, or went up. */
export function swipeOf(
  axis: "x" | "y",
  travel: { x: number; y: number },
  speed: { x: number; y: number },
): Swipe | undefined {
  "worklet";
  const far = Math.abs(travel[axis]);
  const flicked = far > SLOP && Math.abs(speed[axis]) > FLICK;
  if (axis === "x")
    return far >= SWIPE_REEL || flicked ? (travel.x < 0 ? "left" : "right") : undefined;
  return travel.y > 0 && (far >= SWIPE_CLOSE || flicked) ? "down" : undefined;
}

/**
 * The stage of the story viewer under a finger that swipes, as on the web: it goes with the finger the way the swipe
 * started (sideways toward the next person, down and smaller to close) and comes back when it is let go.
 */
export function useStageSwipe(onSwipe: (direction: Swipe) => void) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const axis = useSharedValue<"x" | "y">("x");
  const down = useSharedValue({ x: 0, y: 0 });
  const swipe = Gesture.Pan()
    .minDistance(SLOP)
    .maxPointers(1)
    .onBegin(({ absoluteX, absoluteY }) => {
      down.value = { x: absoluteX, y: absoluteY };
    })
    // Android counts the travel from here on: it is nothing yet, and says no way.
    .onStart(({ absoluteX, absoluteY }) => {
      axis.value = axisOf(down.value, { x: absoluteX, y: absoluteY });
    })
    .onUpdate(({ translationX, translationY }) => {
      if (axis.value === "x") x.value = translationX;
      else y.value = Math.max(0, translationY);
    })
    .onEnd(({ translationX, translationY, velocityX, velocityY }) => {
      const direction = swipeOf(
        axis.value,
        { x: translationX, y: translationY },
        { x: velocityX, y: velocityY },
      );
      if (direction) scheduleOnRN(onSwipe, direction);
    })
    .onFinalize(() => {
      x.value = withTiming(0, { duration: BACK_MS });
      y.value = withTiming(0, { duration: BACK_MS });
    });
  const follows = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { scale: 1 - Math.min(y.value, 300) / 1500 },
    ],
  }));
  return { swipe, follows };
}
