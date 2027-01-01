import { joinAnswered } from "@tokuly/core/spaces/joining";
import { useEffect, useEffectEvent } from "react";

/**
 * Joins what this screen is about when the person came here by a card's 入る (`askToJoin`): the
 * press was there, the joining is this screen's own. `can` is whether they can be let in, and `undefined`
 * for as long as this screen does not know: the press waits for that. A "no" is the answer too, so what
 * opens later lets nobody in who pressed before.
 */
export function useJoinAsked(id: string, can: boolean | undefined, join?: () => void): void {
  const run = useEffectEvent(() => join?.());
  useEffect(() => {
    if (id && can !== undefined && joinAnswered(id, can)) run();
  }, [id, can]);
}
