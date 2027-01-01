import { isCustomEmoji } from "@tokuly/core/engagement";
import { burstTop, type Confetti } from "@tokuly/core/map";
import { useRef, useState } from "react";
import { Text } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

/** What one frame moves the clock on by, at most. */
const FRAME_AT_MOST_MS = 50;
/** How long what is in the air takes to make way for a toast: as long as one takes to come. */
export const MAKES_WAY_MS = 250;

const bursts = Easing.bezierFn(0.22, 1, 0.36, 1);

export interface Point {
  x: number;
  y: number;
}
/**
 * One clock for all that is in the air together. It counts the frames that are drawn, each for so
 * much at most: two pins that part keep a busy phone's screen still for a moment, and by the wall's
 * clock the flight would be over unseen.
 */
export function useClock(whole: number, onEnd: () => void): SharedValue<number> {
  const clock = useSharedValue(0);
  const end = useRef(onEnd);
  const [ended] = useState(() => () => end.current());
  useFrameCallback(({ timeSincePreviousFrame }) => {
    if (clock.value >= whole) return;
    clock.value += Math.min(timeSincePreviousFrame ?? 0, FRAME_AT_MOST_MS);
    if (clock.value >= whole) scheduleOnRN(ended);
  });
  return clock;
}

/** Down to where toasts have reached. One that goes gives no room back: what is in the air does not turn round for it. */
export function useReached(clear: number): number {
  const [reached, setReached] = useState(clear);
  if (clear > reached) setReached(clear);
  return reached;
}

/** Glyphs that fly out of one place, fall and are gone: on the map, and out of a reaction. */
export function Burst({
  what,
  at,
  clear,
  onEnd,
}: {
  what: Confetti;
  at: Point;
  /** Down to where the toasts reach now: what comes while it is in the air it makes way for. */
  clear: number;
  onEnd: () => void;
}) {
  const reached = useReached(clear);
  const clock = useClock(what.lastsMs, onEnd);
  return what.glyphs.map((glyph, index) => (
    <Shard key={index} {...{ what, glyph, at, clock }} clear={reached} />
  ));
}

/** One piece of confetti: out from the middle, then down, and gone. */
function Shard({
  what,
  glyph,
  at,
  clear,
  clock,
}: {
  what: Confetti;
  glyph: string;
  at: Point;
  /** Down to where the toasts reach: it stays under it. */
  clear: number;
  clock: SharedValue<number>;
}) {
  const { size, reach, lastsMs } = what;
  const [way] = useState(() => {
    const angle = Math.random() * 2 * Math.PI;
    const far = reach[0] + Math.random() * (reach[1] - reach[0]);
    return { x: Math.cos(angle) * far, y: Math.sin(angle) * far, spin: Math.random() * 720 };
  });
  const box = size * 1.5;
  const top = burstTop(what, at, way.y, clear);
  const height = useDerivedValue(() => withTiming(top, { duration: MAKES_WAY_MS }), [top]);
  const style = useAnimatedStyle(() => {
    const t = bursts(Math.min(1, clock.value / lastsMs));
    const out = Math.min(1, t / 0.6);
    const falling = Math.max(0, (t - 0.6) / 0.4);
    return {
      opacity: 1 - falling,
      transform: [
        { translateX: at.x - box / 2 + way.x * (out + 0.1 * falling) },
        { translateY: at.y - box / 2 + (height.value - at.y) * out + 100 * falling },
        { scale: 0.3 + 0.9 * out - 0.4 * falling },
        { rotate: `${way.spin * t}deg` },
      ],
    };
  });
  return (
    <Animated.View
      className="absolute items-center justify-center"
      style={[{ width: box, height: box }, style]}
    >
      <Glyph size={size}>{glyph}</Glyph>
    </Animated.View>
  );
}

export const Glyph = ({ size, children }: { size: number; children: string }) => (
  <Text allowFontScaling={false} style={{ fontSize: size, lineHeight: size * 1.3 }}>
    {children}
  </Text>
);

/** What an emoji just given bursts into, as on the web; nothing where nothing moves (`factor` 0, `useLiveliness`). */
export function reactionBurst(emoji: string, factor: number): Confetti | undefined {
  if (factor <= 0) return;
  const glyph = isCustomEmoji(emoji) ? "✨" : emoji;
  return {
    glyphs: Array.from({ length: Math.round(5 + 5 * factor) }, () => glyph),
    size: 20,
    reach: [30, 50 + 30 * factor],
    lastsMs: 700 + 250 * factor,
  };
}
