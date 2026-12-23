import { SOS_COUNTDOWN_SECONDS } from "@tokuly/core/map";
import { create } from "zustand";

/** An SOS that waits to go out: `left` seconds to go, `null` when none waits. */
export const useCountdown = create<{ left: number | null; message: string }>(() => ({
  left: null,
  message: "",
}));

export const startCountdown = () =>
  useCountdown.setState({ left: SOS_COUNTDOWN_SECONDS, message: "" });

/**
 * Fewer seconds to go. An SOS that was taken back stays taken back: a second that ends, or the app
 * going away, in the moment before the screen has drawn the cancel does not start it again.
 */
export const countTo = (left: number) =>
  useCountdown.setState((now) => (now.left === null ? now : { left }));

/** Nothing waits to go out any more: sent, taken back, or its account left. */
export const endCountdown = () => useCountdown.setState({ left: null, message: "" });
