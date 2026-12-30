import { useEffect, useId } from "react";
import { Platform } from "react-native";
import { create } from "zustand";

/**
 * The windows open over the app's own, the one in front last. Android draws a sheet and a full-screen modal in windows
 * of their own, above everything of the app's: what is over every page (the toasts, what is urgent) is drawn in the
 * one in front, and goes on in the one behind it when that closes. iOS has a window for it above all of these.
 * `full`: those that fill the screen as a page does, on both: a sheet leaves what is under it in view.
 */
const useWindows = create<{ open: string[]; full: string[] }>(() => ({ open: [], full: [] }));

/** Whether a sheet or a full-screen modal is open over the app's own window (Android). */
export const useWindowOver = () => useWindows(({ open }) => open.length > 0);
export const windowOver = () => useWindows.getState().open.length > 0;

/** The window in front; nothing while it is the app's own. */
export const useFrontWindow = () => useWindows(({ open }) => open.at(-1));

/** The window that fills the screen, whatever sheet is open over it; nothing while a page of the app's does. */
export const useFullWindow = () => useWindows(({ full }) => full.at(-1));

/** For what is drawn in a window of its own, for as long as that is open: the window's name. `full`: it fills the screen. */
export function useOwnWindow(full: boolean): string {
  const id = useId();
  useEffect(() => {
    useWindows.setState(({ open, full: filling }) => ({
      open: Platform.OS === "android" ? [...open, id] : open,
      full: full ? [...filling, id] : filling,
    }));
    const others = (windows: string[]) => windows.filter((other) => other !== id);
    return () =>
      useWindows.setState(({ open, full: filling }) => ({
        open: others(open),
        full: others(filling),
      }));
  }, [id, full]);
  return id;
}
