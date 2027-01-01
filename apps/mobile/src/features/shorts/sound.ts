import { create } from "zustand";
import { readKept, writeKept } from "#/platform/kept";

const KEPT = "shorts-muted";

/**
 * Sound on or off, for every short: the viewer's choice, kept on this device as the web keeps it per browser.
 * `read`: what was kept is known. Until then a short is silent, so that one who chose silence hears nothing.
 */
export const useShortsSound = create<{ muted: boolean; read: boolean }>(() => ({
  muted: false,
  read: false,
}));

void readKept(KEPT).then((kept) => {
  if (!useShortsSound.getState().read) useShortsSound.setState({ muted: kept === "1", read: true });
});

export function setShortsMuted(muted: boolean): void {
  useShortsSound.setState({ muted, read: true });
  writeKept(KEPT, muted ? "1" : "0");
}
