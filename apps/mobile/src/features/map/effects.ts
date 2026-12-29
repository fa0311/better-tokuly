import { effectWords, type MapEffect } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { nameAsGiven } from "#/components/identity";
import { useLiveliness } from "#/features/settings/preferences";
import { say } from "#/lib/say";
import { useHappenings } from "./happenings/store";
import { useReplaying } from "./replay-store";

/**
 * What happens on the map for a moment (`@tokuly/core/map`): whoever learns of it (the realtime
 * sync, a button) emits it, and the effects layer plays it while the map is looked at.
 */
type Listener = (effect: MapEffect) => void;
const listeners = new Set<Listener>();

/** Answers whether a map that is looked at took it: what the person did elsewhere is then said there. */
export function emitEffect(effect: MapEffect): boolean {
  for (const listener of listeners) listener(effect);
  return listeners.size > 0;
}

export function onEffect(listener: Listener): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** What it is in words, for whom nothing moves too. */
export function sayEffect(effect: MapEffect): void {
  const words = effectWords(effect, (user) => nameAsGiven({ user }));
  if (words) say(MAP_ANSWERS, words.line, words.values);
}

/** How lively the map may move: 0 where the phone asks for less motion, on a calm map and while another day is played. */
export function useMotion(): number {
  const lively = useLiveliness();
  const calm = useHappenings((state) => state.calm);
  const replaying = useReplaying();
  return calm || replaying ? 0 : lively;
}
