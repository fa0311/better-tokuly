/**
 * What the controls and the stage say to each other. The web's controls hold the stage itself;
 * the phone app's reach it in a web view, by messages (`page.ts`).
 */

/** What a finger or the pointer does on the stage. */
export type CutoutTool = "move" | "erase" | "restore" | "wand";

/**
 * What the picture is framed in: `stamp` is the square of a stamp, handed back as shown (moved,
 * zoomed); `picture` is the whole picture at its working size, where zooming only helps the brush.
 */
export type CutoutFrame = "stamp" | "picture";

/** Longest edge of the picture while it is edited (and the most the server's cut-out takes). */
export const WORK_LIMIT = 1024;

/** The brush, in pixels of the frame. */
export const BRUSH = { min: 8, max: 140, start: 44 } as const;
/** How far a colour may be from the background's to be cut with it, of 255. */
export const TOLERANCE = { min: 4, max: 120, start: 36 } as const;
/** One press of the zoom buttons. */
export const ZOOM_STEP = 1.25;

/** What the controls show of the stage. */
export interface CutoutState {
  /** The frame's size, in pixels. */
  width: number;
  height: number;
  canUndo: boolean;
  canRedo: boolean;
}

/** What the controls set; the stage follows every change. */
export interface CutoutSettings {
  tool: CutoutTool;
  brush: number;
  tolerance: number;
  /** The white sticker outline. */
  outline: boolean;
}

/** A picture in a message: its bytes in base64. */
export interface EncodedPicture {
  type: string;
  base64: string;
}

/** What the app asks of the page, and what each call answers. */
export interface CutoutCalls {
  load(input: {
    picture: EncodedPicture;
    frame: CutoutFrame;
    settings: CutoutSettings;
    /** The checkerboard behind what is transparent, as CSS colours. */
    checker: { light: string; dark: string };
  }): void;
  set(settings: CutoutSettings): void;
  undo(): void;
  redo(): void;
  reset(): void;
  fit(): void;
  zoom(factor: number): void;
  /** The working picture as a JPEG, for the server's cut-out. */
  jpeg(): EncodedPicture;
  /** Cuts away what the server's mask says is background; false when that is nothing. */
  cutSubject(mask: EncodedPicture): boolean;
  /** Cuts away the colour of the corners; false when that is nothing. */
  cutColour(): boolean;
  /** The cut-out as a PNG, or null when nothing of the picture is left. */
  export(): EncodedPicture | null;
}

/** App → page, through `window.cutout(call)`. */
export type CutoutCall = {
  [Name in keyof CutoutCalls]: { id: number; name: Name; input: Parameters<CutoutCalls[Name]>[0] };
}[keyof CutoutCalls];

/** Page → app. */
export type CutoutMessage =
  | { type: "ready" }
  | { type: "state"; state: CutoutState }
  | { type: "answer"; id: number; value: unknown }
  | { type: "failed"; id: number };
