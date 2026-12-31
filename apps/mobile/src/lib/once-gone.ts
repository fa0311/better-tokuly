import { notifyManager } from "@tanstack/react-query";
import { NavigationContext } from "expo-router/react-navigation";
import { useContext, useEffect, useEffectEvent, useState } from "react";

/**
 * The page of one thing that can be deleted from it. `shown` is the thing as the cache has it (`now`), and after
 * `leave`, called once the cache is without it, as it was: the page goes as it stood, and is not empty while it waits
 * for the pages under it.
 *
 * Those are told by the cache in a task of its own. Gone back before they are drawn, they would come with the row
 * and lose it before the person's eyes. So the leaving is a state set right behind that news, and its effect goes:
 * React runs it when what was to be drawn before is drawn, however long that takes. Nobody waits for a certain row to
 * be out of a list: one that shows it for good (what a search found) would hold the page.
 *
 * Under another page the answer moves nothing, and this one says that the thing is gone.
 */
export function useLeavesOnceGone<T>(now: T | undefined): {
  shown: T | undefined;
  leaving: boolean;
  leave(go: () => void): void;
} {
  const navigation = useContext(NavigationContext);
  const [held, setHeld] = useState<T>();
  const [told, setTold] = useState<() => void>();
  const inFront = () => navigation?.isFocused() ?? true;
  const drawn = useEffectEvent((go: () => void) => {
    setTold(undefined);
    if (inFront()) go();
    else setHeld(undefined);
  });
  useEffect(() => {
    if (told) drawn(told);
  }, [told]);
  return {
    shown: held ?? now,
    leaving: held !== undefined,
    leave: (go) => {
      if (!inFront()) return;
      setHeld(() => now);
      notifyManager.schedule(() => setTold(() => go));
    },
  };
}
