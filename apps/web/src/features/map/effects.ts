import type { common, social } from "@tokuly/api";
import { dopamineFactor } from "#/lib/appearance";
import { useMediaQuery } from "#/lib/media-query";
import { useHappenings } from "./happenings-store";
import { isReplaying } from "./replay-store";

/**
 * Things that happen on the map for a moment: a reaction flying to a pin, a
 * knock, a buzz, confetti for an arrival. Whoever learns of one (the realtime
 * sync, a button) emits it; the effects layer on the map plays it.
 */
export type MapEffect =
  | {
      kind: "reaction";
      reaction: social.MapReaction;
      direction: "incoming" | "outgoing";
      recap?: boolean;
    }
  | { kind: "knock"; from: common.UserSummary; count: number }
  | { kind: "buzz"; from: common.UserSummary }
  | { kind: "bump"; id: string; with: common.UserSummary; pairCount: number; placeName: string }
  /** Between two people of the map; an end without a place (`null`) is the map's edge. */
  | {
      kind: "flight";
      what: "gift" | "bump";
      from: string | null;
      to: string | null;
      /** In words too, if nothing else tells the viewer. */
      said?: { user: common.UserSummary; words: string };
    }
  /** The viewer walked where they had not been; a whole region is a feast. */
  | { kind: "newGround"; region: boolean }
  | { kind: "celebrate"; at?: { lat: number; lng: number } };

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

type Listener = (effect: MapEffect) => void;
const listeners = new Set<Listener>();

export function emitEffect(effect: MapEffect): void {
  for (const listener of listeners) listener(effect);
}

export function onEffect(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
