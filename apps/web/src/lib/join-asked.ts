import { takeJoin } from "@tokuly/core/spaces/joining";
import { useEffect, useEffectEvent } from "react";

/**
 * Joins what this page is about when the person came here by a card's 入る (`askToJoin`): the
 * press was there, the joining is this page's own. `ready` once the page knows it can be joined.
 */
export function useJoinAsked(id: string, ready: boolean, join: () => void): void {
  const run = useEffectEvent(join);
  useEffect(() => {
    if (ready && id && takeJoin(id)) run();
  }, [id, ready]);
}
