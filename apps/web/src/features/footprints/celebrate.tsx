import { screenCovered, watchCover } from "@tokuly/core/attention";
import { Suspense, useEffect, useRef, useState } from "react";
import { onDemand } from "#/components/on-demand";
import { dopamineFactor } from "#/lib/appearance";

const listeners = new Set<(glyphs: string[]) => void>();

/**
 * Rains glyphs down the whole screen: for a level-up, a region entered for
 * the first time, a recap worth showing off. How much falls follows the
 * ドパガキ度; with motion off nothing does (the toast or card that goes with
 * it says the same thing in words).
 */
export function celebrate(glyphs: string[]): void {
  for (const listener of listeners) listener(glyphs);
}

export interface Piece {
  id: number;
  glyph: string;
  left: number;
  delay: number;
  drift: number;
  spin: number;
  size: number;
}

export interface Shower {
  id: number;
  seconds: number;
  pieces: Piece[];
}

const Falling = onDemand(() => import("./falling").then((module) => module.Falling));

/**
 * Where `celebrate()` draws. Mounted once for the signed-in app. It falls down the page: under what covers that whole
 * (a photo or a film that fills the screen, a call) nothing is seen of it, as in the app.
 */
export function CelebrationLayer() {
  const [shower, setShower] = useState<Shower | null>(null);
  const count = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const listener = (glyphs: string[]) => {
      const factor = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : dopamineFactor();
      if (factor <= 0 || glyphs.length === 0 || screenCovered()) return;
      const amount = Math.round(14 + 16 * factor);
      const seconds = 1.6 + 0.6 * factor;
      setShower({
        id: ++count.current,
        seconds,
        pieces: Array.from({ length: amount }, (_, index) => ({
          id: index,
          glyph: glyphs[index % glyphs.length]!,
          left: Math.random() * 100,
          delay: Math.random() * 0.5,
          drift: (Math.random() - 0.5) * 120,
          spin: (Math.random() - 0.5) * 540,
          size: 1.2 + Math.random() * 1.4,
        })),
      });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setShower(null), (seconds + 0.6) * 1000);
    };
    listeners.add(listener);
    const unwatch = watchCover(() => screenCovered() && setShower(null));
    return () => {
      listeners.delete(listener);
      unwatch();
      clearTimeout(timer.current);
    };
  }, []);

  if (!shower) return null;
  return (
    <Suspense fallback={null}>
      <Falling key={shower.id} shower={shower} />
    </Suspense>
  );
}
