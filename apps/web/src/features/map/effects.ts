import type { MapEffect } from "@tokuly/core/map";
import { dopamineFactor } from "#/lib/appearance";
import { useMediaQuery } from "#/lib/media-query";
import { useHappenings } from "./happenings-store";
import { isReplaying } from "./replay-store";

/** How lively script-driven motion may be: the ドパガキ度 factor; 0 when the device asks for reduced motion, the map is calm, or it shows another day than now. */
export function motionFactor(): number {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  return useHappenings.getState().calm || isReplaying() ? 0 : dopamineFactor();
}

/** `motionFactor` for what draws by it: again when the device's setting or the calm switch changes. */
export function useMotion(): number {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const calm = useHappenings((state) => state.calm);
  return reduced || calm ? 0 : dopamineFactor();
}

/**
 * What happens on the map for a moment (`@tokuly/core/map`): whoever learns of it (the realtime
 * sync, a button) emits it, and the effects layer on the map plays it.
 */
type Listener = (effect: MapEffect) => void;
const listeners = new Set<Listener>();

export function emitEffect(effect: MapEffect): void {
  for (const listener of listeners) listener(effect);
}

export function onEffect(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
