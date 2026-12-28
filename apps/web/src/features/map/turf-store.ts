import type { TurfSpot } from "@tokuly/core/footprints/turf";
import { create } from "zustand";

export type { TurfSpot };

/**
 * Whether the viewer has turf on (`GetTurf`): the ground they and their friends uncovered, under
 * the pins. It starts off with every page: it is something to look at, not a way the map is.
 * Whether it is on the map right now is `useMapState`'s to say.
 */
export const useTurf = create<{ on: boolean }>(() => ({ on: false }));

export const setTurf = (on: boolean): void => useTurf.setState({ on });
