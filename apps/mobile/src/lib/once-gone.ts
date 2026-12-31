import { notifyManager } from "@tanstack/react-query";
import { NavigationContext } from "expo-router/react-navigation";
import { useContext, useState } from "react";

/**
 * Runs once the lists under a page are drawn without what was just deleted. The cache tells them of it in a task of
 * its own: gone back in the same one, the page under would come with the row, and lose it before the person's eyes.
 */
export function onceGone(run: () => void): void {
  // Behind the news to the lists, and then behind the drawing of it.
  notifyManager.schedule(() => void setTimeout(run, 0));
}

/**
 * The page of one thing that can be deleted from it. `shown` is the thing as the cache has it (`now`), and after
 * `leave`, called as it is deleted, as it was: the page goes as it stood, and is not empty for the moment it waits
 * for the lists under it. Under another page the answer moves nothing, and this one says that the thing is gone.
 */
export function useLeavesOnceGone<T>(now: T | undefined): {
  shown: T | undefined;
  leaving: boolean;
  leave(go: () => void): void;
} {
  const navigation = useContext(NavigationContext);
  const [held, setHeld] = useState<T>();
  const inFront = () => navigation?.isFocused() ?? true;
  return {
    shown: held ?? now,
    leaving: held !== undefined,
    leave: (go) => {
      if (!inFront()) return;
      setHeld(() => now);
      onceGone(() => {
        if (inFront()) go();
        else setHeld(undefined);
      });
    },
  };
}
