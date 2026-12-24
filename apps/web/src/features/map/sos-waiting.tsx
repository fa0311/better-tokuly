import { type ComponentType, useEffect } from "react";
import { create } from "zustand";

/**
 * An SOS that waits to go out, or one that failed and waits to be sent again: its dialog. The
 * button hands it over, so it is there without loading anything, and no other page carries it.
 */
const useWaitingSos = create<{ dialog: ComponentType | null }>(() => ({ dialog: null }));

export const setWaitingSos = (dialog: ComponentType | null) => useWaitingSos.setState({ dialog });

/**
 * Where that dialog is drawn. It is mounted on every page (`background.tsx`) and not with the
 * button: neither a link that opens something else on the map nor another page stops an SOS on its
 * way, or takes down one that failed.
 */
export function WaitingSos() {
  const Dialog = useWaitingSos((state) => state.dialog);
  // Its account left.
  useEffect(() => () => setWaitingSos(null), []);
  return Dialog && <Dialog />;
}
