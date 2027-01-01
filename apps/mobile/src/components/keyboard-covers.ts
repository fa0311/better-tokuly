import type { View } from "react-native";
import { type AnimatedRef, measure } from "react-native-reanimated";

/**
 * How much of a part of the screen a keyboard of this height `covers` in a window of that height, and how much of it
 * that `leaves`; `null`: the part is not there. For the UI thread, which finds where the part stands by itself: JavaScript may be busy for
 * seconds while a page opens, and the keyboard does not wait for it.
 */
export function keyboardCovers(part: AnimatedRef<View>, window: number, keyboard: number) {
  "worklet";
  const at = measure(part);
  if (!at) return null;
  const covers = Math.max(0, at.pageY + at.height - (window - keyboard));
  return { covers, leaves: at.height - covers };
}
