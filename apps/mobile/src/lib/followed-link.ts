import { NavigationRouteContext } from "expo-router/react-navigation";
import { useContext, useLayoutEffect, useRef } from "react";

/**
 * A link that was followed shows its page: what lies open over that page closes. Where links are opened
 * (`features/navigation/tabs-under.ts`) says when one is followed and which screens are in front once it
 * has led there; every `Sheet` hears it here. A sheet of a screen that is not in front then is only put
 * away, and comes back with it (`useScreenInFront`).
 */
const open = new Set<(inFront: ReadonlySet<string>) => void>();
/** What was open as the link was followed: what its page opens for it stays. */
let before: typeof open = new Set();

export function linkFollowed(): void {
  before = new Set(open);
}

/** `inFront`: the keys of the routes in front, from the root down to the page. */
export function linkArrived(inFront: ReadonlySet<string>): void {
  const over = [...before];
  before = new Set();
  // The one opened last first, as the person would close them.
  for (const leave of over.reverse()) if (open.has(leave)) leave(inFront);
}

/** While `on`, a link that leads to the screen this is in (any link, where it is in none) calls `close`. */
export function useClosedByLink(on: boolean, close: () => void): void {
  const route = useContext(NavigationRouteContext)?.key;
  const now = useRef(close);
  now.current = close;
  useLayoutEffect(() => {
    if (!on) return;
    const leave = (inFront: ReadonlySet<string>) => {
      if (route === undefined || inFront.has(route)) now.current();
    };
    open.add(leave);
    return () => {
      open.delete(leave);
    };
  }, [on, route]);
}
