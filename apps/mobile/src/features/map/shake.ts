import type { Shake } from "@tokuly/core/map";
import { useCallback } from "react";
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

/** Shakes what wears `style`; `undefined` stops it where it belongs. */
export function useShake() {
  const through = useSharedValue<Shake["through"]>([]);
  /** From 0 to 1, over all of `through`. */
  const part = useSharedValue(1);
  const style = useAnimatedStyle(() => {
    const at = part.value * (through.value.length - 1);
    const from = through.value[Math.floor(at)];
    const to = through.value[Math.ceil(at)];
    if (!from || !to) return { transform: [{ translateX: 0 }, { translateY: 0 }] };
    const between = at - Math.floor(at);
    return {
      transform: [
        { translateX: from.x + (to.x - from.x) * between },
        { translateY: from.y + (to.y - from.y) * between },
      ],
    };
  });
  const shake = useCallback(
    (how: Shake | undefined) => {
      cancelAnimation(part);
      through.value = how?.through ?? [];
      part.value = 0;
      if (how)
        part.value = withTiming(1, {
          duration: how.lastsMs,
          easing: Easing.inOut(Easing.ease),
        });
    },
    [part, through],
  );
  return { style, shake };
}
