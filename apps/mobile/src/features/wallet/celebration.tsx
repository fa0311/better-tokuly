import type { Confetti } from "@tokuly/core/map";
import { coinsRolling } from "@tokuly/core/wallet";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Burst } from "#/features/engagement/burst";
import { useHaptics, useLiveliness } from "#/features/settings/preferences";

const SPARKLES = ["✨", "🎉", "💜", "⭐"];

/** As many coins as on the web, and sparks between them where motion is at its liveliest. */
function coins(factor: number): Confetti {
  const sparks = factor > 1 ? Math.round(14 * (factor - 1)) + 2 : 0;
  const reach = 70 + 70 * factor;
  return {
    glyphs: [
      ...Array.from({ length: Math.round(10 * factor) }, () => "🪙"),
      ...Array.from({ length: sparks }, (_, index) => SPARKLES[index % SPARKLES.length] ?? "✨"),
    ],
    size: 22,
    reach: [reach * 0.45, reach],
    lastsMs: 600 + 500 * factor,
  };
}

/**
 * Coins flying out of a reward, as on the web: `burst` stands in the box they fly out of, `fire()` is called when the
 * reward lands. Where nothing moves (`useLiveliness`) nothing flies, and the reward reads as one without it.
 */
export function useCoinBurst() {
  const lively = useLiveliness();
  const vibrate = useHaptics();
  const [{ of, what }, setFlight] = useState<{ of: number; what?: Confetti }>({ of: 0 });
  const fire = () => {
    if (lively <= 0) return;
    setFlight((last) => ({ of: last.of + 1, what: coins(lively) }));
    if (lively >= 1) vibrate(lively > 1 ? "medium" : "light");
  };
  const burst = what && (
    <View
      testID="coin-burst"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="absolute top-1/2 left-1/2 z-10 size-0"
    >
      <Burst
        key={of}
        what={what}
        at={{ x: 0, y: 0 }}
        clear={Number.NEGATIVE_INFINITY}
        onEnd={() => setFlight({ of })}
      />
    </View>
  );
  return { fire, burst };
}

/** An amount of coins that rolls to its new value, so that a gain is felt; where nothing moves it is simply there. */
export function useCountUp(target: bigint | undefined): bigint | undefined {
  const duration = 650 * useLiveliness();
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    if (target === undefined || from === undefined || from === target || duration <= 0) {
      current.current = target;
      setShown(target);
      return;
    }
    const started = Date.now();
    let frame = requestAnimationFrame(function step() {
      const progress = Math.min(1, (Date.now() - started) / duration);
      const value = coinsRolling(from, target, progress);
      current.current = value;
      setShown(value);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  // The state follows an effect later: until it does, the first balance shows as it is.
  return target === undefined ? undefined : (shown ?? target);
}
