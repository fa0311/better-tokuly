import { type ComponentType, useEffect } from "react";
import { create } from "zustand";

/** The dialog of an SOS that waits to go out, or of one that failed and waits to be sent again. */
const useWaitingSos = create<{ Waiting: ComponentType | null }>(() => ({ Waiting: null }));

export const sosWaits = (Waiting: ComponentType | null) => useWaitingSos.setState({ Waiting });

/**
 * Where the countdown of an SOS stands. It is mounted on every page (`background.tsx`) and not with
 * the button: neither a link that opens something else on the map nor another page stops an SOS on
 * its way, or takes down one that failed. The dialog is handed over by the button, which has it
 * loaded: no page waits for it, and an SOS never waits for a download.
 */
export function SosHost() {
  const Waiting = useWaitingSos((state) => state.Waiting);
  // Its account left.
  useEffect(() => () => sosWaits(null), []);
  return Waiting ? <Waiting /> : null;
}
