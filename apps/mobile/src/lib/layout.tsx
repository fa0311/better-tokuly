import { createContext, type ReactNode, useContext } from "react";
import { Dimensions, useWindowDimensions, View } from "react-native";
import { type Fold, useFold } from "#/platform/fold";

/**
 * How wide the app's window is, in Android's own width classes, and how much of it a component has:
 * the one place that reads them (`lint/no-window-width.grit`). They follow the window, never the
 * device or its screen: a folded foldable, a Flip's cover screen and one half of a split screen are
 * `compact`, an unfolded one `medium` or, on its side, `expanded`.
 */
export type WidthClass = "compact" | "medium" | "expanded";

const MEDIUM_FROM = 600;
const EXPANDED_FROM = 840;

export const widthClassOf = (width: number): WidthClass =>
  width < MEDIUM_FROM ? "compact" : width < EXPANDED_FROM ? "medium" : "expanded";

/** Whether a screen is a phone's, either way it is held: its short side is `compact`. */
export const isPhone = (screen: { width: number; height: number }) =>
  widthClassOf(Math.min(screen.width, screen.height)) === "compact";

/**
 * Whether the app is on a phone's screen now (a foldable has two). Only for what is the screen's own,
 * the way it may be turned: half of a large one is a small window, and not a phone.
 */
export function useOnPhone(): boolean {
  useWindowDimensions(); // Drawn anew when the window moves to the other screen.
  return isPhone(Dimensions.get("screen"));
}

/** The width of the column, pane or sheet a component is in; none: the window's. */
const RoomWidth = createContext<number | null>(null);

export interface Layout {
  /** The window's class: whether something stands beside something else goes by it. */
  widthClass: WidthClass;
  /** How wide the caller may be: its column's, its pane's or its sheet's, else the window's. */
  width: number;
  /** The fold while it parts the window in two (half open, or a hinge over the screen). */
  fold: Fold | null;
}

export function useLayout(): Layout {
  const window = useWindowDimensions();
  const room = useContext(RoomWidth);
  const fold = useFold();
  return { widthClass: widthClassOf(window.width), width: room ?? window.width, fold };
}

/** Says how wide what is inside may be (a pane, a sheet; `null`: the window): `useLayout().width` in there. */
export const Room = ({ width, children }: { width: number | null; children: ReactNode }) => (
  <RoomWidth.Provider value={width}>{children}</RoomWidth.Provider>
);

/** The window, or the side of an upright fold where something that must not lie across it goes. */
export interface Side {
  left: number;
  width: number;
}

/** The larger side of a fold that runs from top to bottom, the left one of two alike; else all of it. */
export function sideOf(width: number, fold: Fold | null): Side {
  if (fold?.runs !== "down") return { left: 0, width };
  const after = width - fold.end;
  return after > fold.start ? { left: fold.end, width: after } : { left: 0, width: fold.start };
}

/** Two panes side by side: how wide each is, and what a hinge takes between them. */
export interface Panes {
  first: number;
  gap: number;
  second: number;
}

/** The narrowest pane: the smallest phone the app is laid out for. */
const LEAST_PANE = 320;

/**
 * Whether a list stands beside what it opens: on an `expanded` window, the list as wide as the web's;
 * and, whatever the window's class, on both sides of a fold that parts it. `null`: one at a time.
 */
export function panesOf(width: number, fold: Fold | null): Panes | null {
  if (fold?.runs === "down") {
    const second = width - fold.end;
    if (fold.start >= LEAST_PANE && second >= LEAST_PANE)
      return { first: fold.start, gap: fold.end - fold.start, second };
  }
  if (widthClassOf(width) !== "expanded") return null;
  const first = width < 1024 ? 336 : 384;
  return { first, gap: 0, second: width - first };
}

/** The panes of the window: only for a page that has all of it (`own`). */
export function usePanes(): Panes | null {
  return panesOf(useWindowDimensions().width, useFold());
}

/**
 * The widest a page's column gets, the web's `PageWidth` under the same names: `narrow` for what is
 * read, `medium` and `wide` for a page that fills the room with columns of its own, `full` for a
 * stage (a player, a camera). Each keeps to one side of a fold that parts the window. A page that
 * has the whole window and minds the fold itself is `own`.
 */
export type PageWidth = "narrow" | "medium" | "wide" | "full" | "own";

const WIDEST: Record<Exclude<PageWidth, "own">, number> = {
  narrow: 672,
  medium: 1024,
  wide: 1152,
  full: Number.POSITIVE_INFINITY,
};

/**
 * The column of a page, in the middle of the window. Every screen is in one, its navigator puts it
 * there (`width` of `ScreenEntry` and `TabEntry`), so no screen caps its own width. Its limits are the
 * layout engine's, not a measured width: a resize settles with the window, in one step. The views
 * are the same in every form, so what is inside stays as it is. A column in another one is on its
 * side of the fold already.
 */
export function Column({ width, children }: { width: PageWidth; children: ReactNode }) {
  const layout = useLayout();
  const inside = useContext(RoomWidth) !== null;
  const side = sideOf(layout.width, width === "own" || inside ? null : layout.fold);
  const parted = side.width < layout.width;
  const widest = width === "own" ? Number.POSITIVE_INFINITY : WIDEST[width];
  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          flex: 1,
          width: parted ? side.width : "100%",
          marginLeft: side.left,
          maxWidth: Number.isFinite(widest) ? widest : undefined,
          alignSelf: parted ? "flex-start" : "center",
        }}
      >
        <Room width={Math.min(side.width, widest)}>{children}</Room>
      </View>
    </View>
  );
}

/** Material's widest bottom sheet, which `ModalBottomSheet` puts in the middle of a wider window. */
const WIDEST_SHEET = 640;

/** A sheet's place in the window (`sheetPlace`), and the window's width, which its host has. */
export function useSheetPlace() {
  const { width } = useWindowDimensions();
  return { window: width, ...sheetPlace(width, useFold()) };
}

/** How wide a sheet is, and where in it its content goes: beside an upright fold, never across it. */
export function sheetPlace(window: number, fold: Fold | null) {
  const sheet = Math.min(window, WIDEST_SHEET);
  const side = sideOf(window, fold);
  const edge = (window - sheet) / 2;
  const left = Math.max(0, side.left - edge);
  return { sheet, left, width: Math.min(sheet, side.left + side.width - edge) - left };
}

/**
 * The sheet's grip, over its content, and a little air under the status bar: a sheet that touches the bar
 * is given the bar's height on top by the platform, and lies over it.
 */
const GRIP = 48 + 8;

/**
 * How tall a sheet's content gets between the status bar (`top`) and the keyboard: under a fold,
 * never over it. What a small window has not the height for would lie under the keyboard.
 */
export function sheetHeight(window: number, top: number, keyboard: number, fold: Fold | null) {
  "worklet";
  const left = window - keyboard;
  const most = Math.min(left * 0.85, left - top - GRIP);
  if (fold?.runs !== "across" || keyboard > 0) return most;
  return Math.min(most, window - fold.end - GRIP);
}

/**
 * How tall a video of the page's `width` is, `top` below the window's upper edge: 16:9, at most half of
 * the window, so that what belongs to it is seen beneath it; to the fold while one lies across.
 */
export function stageHeight(width: number, window: number, fold: Fold | null, top: number) {
  if (fold?.runs === "across" && fold.start > top) return fold.start - top;
  return Math.min((width * 9) / 16, window / 2);
}

/**
 * The widest an upright clip (3:4) gets, as a style: never taller than 70 % of the window, so that it is
 * seen whole on a wide one. Every phone's page is narrower than that.
 */
export function useUprightClip() {
  return { maxWidth: useWindowDimensions().height * 0.7 * 0.75 };
}

/** What an upright clip (3:4) leaves under it, as wide as the window and in its middle. */
export function useUnderUprightClip(): number {
  const { width, height } = useWindowDimensions();
  return Math.max(0, (height - (width * 4) / 3) / 2);
}

/** How many tiles stand side by side: a phone's number, and more as soon as each stays `tile` wide. */
export const tilesAcross = (width: number, { phone, tile }: { phone: number; tile: number }) =>
  Math.max(phone, Math.floor(width / tile));
