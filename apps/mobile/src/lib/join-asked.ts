import { takeJoin } from "@tokuly/core/spaces/joining";
import { useEffect, useEffectEvent } from "react";

/** Joins what this screen is about when the person came here by a card's 入る, as the web's does. */
export function useJoinAsked(id: string, ready: boolean, join: () => void): void {
  const run = useEffectEvent(join);
  useEffect(() => {
    if (ready && id && takeJoin(id)) run();
  }, [id, ready]);
}
