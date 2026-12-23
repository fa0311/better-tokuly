import { SOS_COUNTDOWN_SECONDS } from "@tokuly/core/map";
import { create } from "zustand";

/** An SOS that waits to go out: `left` seconds to go, `null` when none waits. */
export const useCountdown = create<{ left: number | null; message: string }>(() => ({
  left: null,
  message: "",
}));

export const startCountdown = () =>
  useCountdown.setState({ left: SOS_COUNTDOWN_SECONDS, message: "" });

/** Nothing waits to go out any more: sent, taken back, or its account left. */
export const endCountdown = () => useCountdown.setState({ left: null, message: "" });
