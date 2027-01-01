import type { geo } from "@tokuly/api";
import type { TurfSpot } from "@tokuly/core/footprints/turf";
import type { FlagSubject, Happening } from "@tokuly/core/happenings";
import {
  type MapPoint,
  type MapSubject,
  type MePart,
  mapSubject,
  type PostRef,
} from "@tokuly/core/map";
import type { Middle } from "@tokuly/core/meet";
import { create } from "zustand";

export interface LeftReel {
  entry?: string;
  paused: boolean;
}

/** What the sheet (phones) / side panel (wide screens) is showing. */
export type Panel =
  /** Everyone, or the ones a group chat's address named. */
  | { kind: "friends"; memberIds?: readonly string[] }
  | { kind: "friend"; userId: string }
  | { kind: "gathering"; id: string }
  /** One's own sheet, at the part of how one is seen that is asked for. */
  | { kind: "me"; part: MePart }
  | { kind: "sos" }
  /** `left`: where it was left, by the entry's activity; without it the first one not watched yet plays. */
  | { kind: "story"; userId: string; left?: LeftReel }
  /** A place, as the server showed it when it was opened. */
  | { kind: "place"; place: geo.Place }
  /** A point of the map somebody pressed, or a link led to. */
  | { kind: "point"; point: MapPoint; name?: string }
  /** A post where the map has it. */
  | { kind: "post"; thing: Happening; post: PostRef; point?: MapPoint }
  /** Something left at a place for friends: sealed, opened, or the viewer's own. */
  | { kind: "drop"; id: string }
  /** A trip that is over: the map draws its way while this is open, or something opened from it. */
  | { kind: "recap"; thing: Happening }
  /** The plan or event a flag on the map stands for. */
  /** `spot`: where the plan is that a link led to, and what stands for it. */
  | { kind: "flag"; flag: FlagSubject; spot?: { point: MapPoint; emoji: string } }
  /** The places around the middle of the friends who were picked, as they stood then. */
  | { kind: "meet"; middle: Middle }
  /** The numbers of the あしあと the map shows. */
  | { kind: "footprints" }
  /** Who knows a cell of everyone's あしあと. */
  | { kind: "turf"; spot: TurfSpot }
  /** The things at one pin or place of the happenings layer. */
  | { kind: "happenings"; ids: string[] };

/**
 * What of the map is covered. Within `top`: `tabs`, from the top down to the end of the search field
 * and the tabs, and a `piece`, which ends where it ends on every side but the left: the row of today, and each
 * card and chip of the status line.
 */
export type Side = "top" | "bottom" | "left" | "tabs" | "piece";

type Height = number | string;
/** The height the sheet of each panel was left at, for when it is come back to. */
const heights = new WeakMap<Panel, Height>();
export const heightOf = (panel: Panel | undefined) => panel && heights.get(panel);
export function leaveAt(panel: Panel | undefined, height: Height | null | undefined): void {
  if (panel && height != null) heights.set(panel, height);
}

interface Inset {
  side: Side;
  size: number;
  /** Of a piece: how far from the map's top edge it begins. */
  top: number;
  /** How far from the map's left edge it ends: what covers a whole side has no end. */
  right: number;
}
/** Of a piece of the top: where it begins, and where it ends at the right. */
type Piece = Pick<Inset, "top" | "right">;
const WHOLE: Piece = { top: 0, right: Number.POSITIVE_INFINITY };

interface MapUiStore {
  /** Panels opened on top of each other; "back" pops one. */
  stack: Panel[];
  /** What is being looked for, to open on top of the current panel (`OpenSubject`). */
  asked: MapSubject | null;
  /** Pixels of the map covered by floating chrome, per reporting element. */
  insets: Record<string, Inset>;
  /** Replaces whatever is open. */
  open(panel: Panel): void;
  /** Opens on top of the current panel, so "back" returns to it. */
  push(panel: Panel): void;
  /** In the place of the one on top: another part of the same sheet. */
  turn(panel: Panel): void;
  /** As `push`, for something the map's address would name. */
  ask(subject: MapSubject): void;
  back(): void;
  close(): void;
  setInset(id: string, side: Side, size: number | null, piece?: Piece): void;
}

export const useMapUi = create<MapUiStore>((set) => ({
  stack: [],
  asked: null,
  insets: {},
  open: (panel) => set({ stack: [panel] }),
  push: (panel) => set((state) => ({ stack: [...state.stack, panel] })),
  turn: (panel) =>
    set(({ stack }) => {
      leaveAt(panel, heightOf(stack.at(-1)));
      return { stack: [...stack.slice(0, -1), panel] };
    }),
  ask: (asked) => set({ asked }),
  back: () => set((state) => ({ stack: state.stack.slice(0, -1) })),
  close: () => set({ stack: [] }),
  setInset: (id, side, size, { top, right } = WHOLE) =>
    set((state) => {
      const current = state.insets[id];
      if (size === null) {
        if (!current) return state;
        const { [id]: _gone, ...insets } = state.insets;
        return { insets };
      }
      const same =
        current?.side === side &&
        Math.abs(current.size - size) < 2 &&
        Math.abs(current.top - top) < 2 &&
        (current.right === right || Math.abs(current.right - right) < 2);
      return same ? state : { insets: { ...state.insets, [id]: { side, size, top, right } } };
    }),
}));

/**
 * Opens what a link in a sheet names on this map over that sheet, which back then leads to. `false` for a link to
 * anything else: that is followed as everywhere.
 */
export function askedOfMap(path: string): boolean {
  const { pathname, searchParams } = new URL(path, window.location.origin);
  const subject = pathname === "/map" && mapSubject(Object.fromEntries(searchParams));
  if (subject) useMapUi.getState().ask(subject);
  return Boolean(subject);
}

/** The friend whose sheet is open, if any (their pin is highlighted). */
export function useFocusedUserId(): string | null {
  return useMapUi((state) => {
    const top = state.stack.at(-1);
    return top?.kind === "friend" || top?.kind === "story" ? top.userId : null;
  });
}
