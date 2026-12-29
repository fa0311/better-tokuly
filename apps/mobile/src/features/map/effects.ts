import { effectHub } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { nameAsGiven } from "#/components/identity";
import { useLiveliness } from "#/features/settings/preferences";
import { say } from "#/lib/say";
import { useHappenings } from "./happenings/store";
import { useReplaying } from "./replay-store";

/** What happens on the map for a moment (`effectHub` of `@tokuly/core/map`). */
export const { emitEffect, onEffect, sayEffect } = effectHub(
  (user) => nameAsGiven({ user }),
  (line, values) => say(MAP_ANSWERS, line, values),
);

/** How lively the map may move: 0 where the phone asks for less motion, on a calm map and while another day is played. */
export function useMotion(): number {
  const lively = useLiveliness();
  const calm = useHappenings((state) => state.calm);
  const replaying = useReplaying();
  return calm || replaying ? 0 : lively;
}
