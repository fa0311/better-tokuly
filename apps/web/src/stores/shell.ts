import { useEffect } from "react";
import { create } from "zustand";

/** What pages ask of the frame around them. */
const useShell = create<{ tabBarHidden: number; venues: string[] }>(() => ({
  tabBarHidden: 0,
  venues: [],
}));

/**
 * Takes the phone tab bar away while the calling component is on screen: for
 * a page that needs the whole height (a conversation with its composer at
 * the bottom, a full-screen player). The rail of wide screens stays.
 *
 *   useHideTabBar();            // for as long as this screen is mounted
 *   useHideTabBar(playing);     // only while something is true
 */
export function useHideTabBar(hidden = true): void {
  useEffect(() => {
    if (!hidden) return;
    useShell.setState((state) => ({ tabBarHidden: state.tabBarHidden + 1 }));
    return () => useShell.setState((state) => ({ tabBarHidden: state.tabBarHidden - 1 }));
  }, [hidden]);
}

/** Whether some page on screen asked for the tab bar to be gone. */
export function useTabBarHidden(): boolean {
  return useShell((state) => state.tabBarHidden > 0);
}

/** Says that this screen has the voice bar of the room `id`: the small player is not needed over it. */
export function useShowsVenue(id: string): void {
  useEffect(() => {
    useShell.setState(({ venues }) => ({ venues: [...venues, id] }));
    return () =>
      useShell.setState(({ venues }) => ({ venues: venues.toSpliced(venues.indexOf(id), 1) }));
  }, [id]);
}

/** Whether a screen that is up has the voice bar of the room `id` (`useShowsVenue`). */
export const useVenueShown = (id: string | undefined): boolean =>
  useShell(({ venues }) => id !== undefined && venues.includes(id));
