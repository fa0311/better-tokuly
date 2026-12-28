import { enqueue, type Loudness, loudness, REVEALS_WAITING } from "@tokuly/core/quest";
import type { Reveal } from "@tokuly/core/quest/live";
import { useReducedMotion } from "react-native-reanimated";
import { create } from "zustand";

/**
 * How lively a celebration is: the web's usual level (the app has no ドパガキ度 to choose), and
 * words alone when the device asks for reduced motion.
 */
export const useLoudness = (): Loudness => loudness(useReducedMotion() ? 0 : 1);

export interface Shown {
  id: number;
  reveal: Reveal;
  loud: Exclude<Loudness, "toast">;
}

/** Reveals waiting their turn; the first one is on screen. */
export const useReveals = create<{ queue: Shown[] }>(() => ({ queue: [] }));
let nextId = 0;

/**
 * Shows a card for a moment and says how it went: `"toast"` means that nothing is drawn, and the
 * caller says it in a toast instead. Each card waits until the one before it has gone.
 */
export function reveal(item: Reveal, loud: Loudness): Loudness {
  if (loud !== "toast")
    useReveals.setState(({ queue }) => ({
      queue: enqueue(queue, { id: ++nextId, reveal: item, loud }, REVEALS_WAITING),
    }));
  return loud;
}

export const dismiss = (id: number) =>
  useReveals.setState(({ queue }) => ({ queue: queue.filter((item) => item.id !== id) }));

/** Drops everything waiting (the account left). */
export const clearReveals = () => useReveals.setState({ queue: [] });
