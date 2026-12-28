import type { HereKind, HereSpot } from "@tokuly/core/here";
import { create } from "zustand";

/** What the form for "I'm here" opens with. */
export interface HereContext {
  /** What it was opened for: chosen already, and changed like any other choice. */
  kind: HereKind;
  /** The place or point it was opened at; where the device is without one. */
  spot?: HereSpot;
}

interface HereStore {
  open: boolean;
  context: HereContext;
}

export const useHere = create<HereStore>(() => ({ open: false, context: { kind: "checkIn" } }));

/** Opens the one form for what is left at a place: a check-in, a note, a drop, or several at once. */
export function openHere(context: HereContext): void {
  useHere.setState({ open: true, context });
}

export function closeHere(): void {
  useHere.setState({ open: false });
}
