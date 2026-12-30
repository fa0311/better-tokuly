import { useEffect, useId } from "react";
import { create } from "zustand";

/**
 * The windows open over the app's own, the one in front last. Android draws a sheet and a full-screen modal in windows
 * of their own, above everything of the app's: what is over every page (the toasts, what is urgent) is drawn in the
 * one in front, and goes on in the one behind it when that closes. iOS has a window for it above all of these.
 */
const useWindows = create<{ open: { id: string; sheet: boolean }[] }>(() => ({ open: [] }));

/** Whether a sheet or a full-screen modal is open over the app's own window (Android). */
export const useWindowOver = () => useWindows(({ open }) => open.length > 0);
export const windowOver = () => useWindows.getState().open.length > 0;

/** The window in front; nothing while it is the app's own. */
export const useFrontWindow = () => useWindows(({ open }) => open.at(-1)?.id);

/** Whether what the sheets in front are over is a full-screen modal, and not a page. */
export const useOverModal = () => useWindows(({ open }) => open.some(({ sheet }) => !sheet));

/** For what is drawn in a window of its own (`sheet`: a sheet's), for as long as that is open: the window's name. */
export function useOwnWindow(sheet: boolean): string {
  const id = useId();
  useEffect(() => {
    useWindows.setState(({ open }) => ({ open: [...open, { id, sheet }] }));
    return () =>
      useWindows.setState(({ open }) => ({ open: open.filter((other) => other.id !== id) }));
  }, [id, sheet]);
  return id;
}
