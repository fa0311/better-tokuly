import {
  addOutline,
  applyMask,
  contentBounds,
  cornerSeeds,
  type FrameSize,
  fitPlacement,
  fitWithin,
  floodErase,
  fullMask,
  History,
  keepSubject,
  type Placement,
  type Point,
  paintMask,
  type Rect,
  STAMP_SIZE,
  toPicture,
  zoomPlacement,
} from "./ops.js";
import {
  BRUSH,
  type CutoutFrame,
  type CutoutSettings,
  type CutoutState,
  TOLERANCE,
  WORK_LIMIT,
} from "./protocol.js";

/** Thickness of the white sticker outline, in pixels of the exported picture. */
const OUTLINE = 10;
/** Room left around the subject of a stamp when it is fitted to the frame (the outline needs some). */
const FIT_MARGIN = 30;
const HISTORY_STEPS = 20;

/** The picture being cut out, once it is loaded. */
interface Work {
  /** The picture, scaled to the working size. Never changes. */
  source: ImageData;
  /** What is kept (255) and cut away (0). */
  mask: Uint8Array;
  history: History<Uint8Array>;
  /** The mask before the last cut by colour, while its tolerance can still be adjusted. */
  colourBase: Uint8Array | null;
  /** The cut-out picture at working size. */
  cut: HTMLCanvasElement;
  cutContext: CanvasRenderingContext2D;
  cutPixels: ImageData;
  /** Where the picture sits in the frame. */
  placement: Placement;
  /** Scale at which the whole picture fits the frame: the reference for zoom limits. */
  baseScale: number;
  /** The frame's size: the stamp's square, or the picture's own working size. */
  size: FrameSize;
}

interface Gesture {
  kind: "pan" | "stroke" | "tap" | "pinch" | "idle";
  last: Point;
  /** Fingers apart, for a pinch. */
  spread: number;
  /** The mask before the stroke, to take it back if the stroke turns into a pinch. */
  before: Uint8Array | null;
}

export interface CutoutStageOptions {
  frame: CutoutFrame;
  settings?: CutoutSettings;
  /** The frame's size and what can be undone, whenever either changes. */
  onState?(state: CutoutState): void;
  /** Where the pointer is on the frame (null once it left), for drawing the brush around it. */
  onCursor?(point: Point | null): void;
}

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("no canvas");
  return context;
}

function canvasOf({ width, height }: FrameSize): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function decode(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Formats the bitmap decoder refuses (some SVGs) may still load as an <img>.
    const image = new Image();
    const url = URL.createObjectURL(file);
    try {
      image.src = url;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function encode(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("the canvas gave no picture"))),
      type,
      0.92,
    ),
  );
}

/**
 * The cut-out on a canvas: it draws the picture without what was cut away, follows fingers, the
 * pointer and the wheel (drag, pinch, brush, tap), keeps the steps for undo, and gives the result.
 * The controls around it are each app's own; they set `settings` and call the methods.
 */
export class CutoutStage {
  private work: Work | null = null;
  private settings: CutoutSettings;
  private readonly pointers = new Map<number, Point>();
  private gesture: Gesture | null = null;
  private frameRequest = 0;
  private disposed = false;
  private readonly listening = new AbortController();
  private readonly context: CanvasRenderingContext2D;
  /** Room left around the subject when it is fitted to the frame. */
  private readonly margin: number;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly options: CutoutStageOptions,
  ) {
    this.context = context2d(canvas);
    this.margin = options.frame === "stamp" ? FIT_MARGIN : 0;
    this.settings = options.settings ?? {
      tool: "move",
      brush: BRUSH.start,
      tolerance: TOLERANCE.start,
      outline: options.frame === "stamp",
    };
    const { signal } = this.listening;
    canvas.addEventListener("pointerdown", this.onPointerDown, { signal });
    canvas.addEventListener("pointermove", this.onPointerMove, { signal });
    canvas.addEventListener("pointerup", this.onPointerUp, { signal });
    canvas.addEventListener("pointercancel", this.onPointerUp, { signal });
    canvas.addEventListener(
      "pointerleave",
      () => this.pointers.size === 0 && this.options.onCursor?.(null),
      { signal },
    );
    // Not passive: the page behind must not scroll.
    canvas.addEventListener("wheel", this.onWheel, { signal, passive: false });
  }

  /** Opens `file` for cutting. Rejects when it is no picture this engine can draw. */
  async load(file: Blob): Promise<void> {
    const picture = await decode(file);
    if (this.disposed) return;
    const working = fitWithin(picture.width, picture.height, WORK_LIMIT);
    const cut = canvasOf(working);
    const cutContext = context2d(cut);
    cutContext.imageSmoothingQuality = "high";
    cutContext.drawImage(picture, 0, 0, working.width, working.height);
    const mask = fullMask(working.width, working.height);
    const size =
      this.options.frame === "stamp" ? { width: STAMP_SIZE, height: STAMP_SIZE } : working;
    const placement = fitPlacement({ x: 0, y: 0, ...working }, size, this.margin);
    this.canvas.width = size.width;
    this.canvas.height = size.height;
    this.work = {
      source: cutContext.getImageData(0, 0, working.width, working.height),
      mask,
      history: new History(mask.slice(), HISTORY_STEPS),
      colourBase: null,
      cut,
      cutContext,
      cutPixels: cutContext.createImageData(working.width, working.height),
      placement,
      baseScale: placement.scale,
      size,
    };
    this.tellState();
    this.refreshCut();
  }

  /** Lets go of the canvas; nothing that is still running changes it afterwards. */
  dispose(): void {
    this.disposed = true;
    this.listening.abort();
    cancelAnimationFrame(this.frameRequest);
    this.work = null;
  }

  set(settings: CutoutSettings): void {
    const { tolerance, outline } = this.settings;
    this.settings = settings;
    // Still on the cut by colour: the tolerance tunes it live.
    if (settings.tolerance !== tolerance && this.work?.colourBase) this.cutByColour(true);
    if (settings.outline !== outline) this.requestDraw();
  }

  undo(): void {
    this.step(this.work?.history.undo());
  }

  redo(): void {
    this.step(this.work?.history.redo());
  }

  /** Brings the whole picture back, as a step that can be undone. */
  reset(): void {
    if (!this.work) return;
    this.work.mask.fill(255);
    this.commit();
    this.refreshCut();
    this.fit();
  }

  fit(): void {
    const { work } = this;
    if (!work) return;
    const whole = { x: 0, y: 0, width: work.source.width, height: work.source.height };
    work.placement = fitPlacement(
      this.options.frame === "stamp" ? (contentBounds(work.source, work.mask) ?? whole) : whole,
      work.size,
      this.margin,
    );
    this.requestDraw();
  }

  zoom(factor: number, focus?: Point): void {
    const { work } = this;
    if (!work) return;
    work.placement = zoomPlacement(
      work.placement,
      factor,
      focus ?? { x: work.size.width / 2, y: work.size.height / 2 },
      work.baseScale * 0.25,
      work.baseScale * 10,
    );
    this.requestDraw();
  }

  /** The working picture, whole, as the JPEG the server's cut-out takes. */
  jpeg(): Promise<Blob> {
    const { source } = this.loaded();
    const canvas = canvasOf(source);
    context2d(canvas).putImageData(source, 0, 0);
    return encode(canvas, "image/jpeg");
  }

  /**
   * Cuts away what `subject` (the server's mask: a greyscale picture of the working picture's
   * size) says is background. False when that is nothing.
   */
  async cutSubject(subject: Blob): Promise<boolean> {
    const work = this.loaded();
    const picture = await decode(subject);
    if (this.work !== work) return true;
    const { width, height } = work.source;
    const context = context2d(canvasOf(work.source));
    context.drawImage(picture, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height).data;
    const likely = new Uint8Array(width * height);
    for (let index = 0; index < likely.length; index++) likely[index] = pixels[index * 4]!;
    const next = work.mask.slice();
    if (keepSubject(next, likely) === 0) return false;
    work.mask.set(next);
    this.commit();
    this.refreshCut();
    this.fit();
    return true;
  }

  /** Cuts away the colour of the corners and all that joins it. False when that is nothing. */
  cutColour(): boolean {
    return this.cutByColour(false);
  }

  /**
   * The cut-out: a stamp is the frame as shown, a picture the whole of it, however it is zoomed.
   * Null when nothing of the picture is left. WebP keeps the transparency at a fraction of a
   * PNG's size; engines that cannot write it give a PNG.
   */
  async export(type: "image/webp" | "image/png" = "image/webp"): Promise<Blob | null> {
    const work = this.loaded();
    if (!contentBounds(work.source, work.mask)) return null;
    cancelAnimationFrame(this.frameRequest);
    if (this.options.frame === "stamp") {
      this.draw();
      return encode(this.canvas, type);
    }
    const exported = canvasOf(work.cut);
    const context = context2d(exported);
    context.drawImage(work.cut, 0, 0);
    if (this.settings.outline) this.outline(context, work.cut);
    return encode(exported, type);
  }

  // ── Drawing ──

  private loaded(): Work {
    if (!this.work) throw new Error("no picture is loaded");
    return this.work;
  }

  private outline(context: CanvasRenderingContext2D, { width, height }: FrameSize): void {
    const pixels = context.getImageData(0, 0, width, height);
    addOutline(pixels, OUTLINE);
    context.putImageData(pixels, 0, 0);
  }

  private readonly draw = () => {
    const { work, context } = this;
    if (!work) return;
    const { placement, size } = work;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, size.width, size.height);
    context.imageSmoothingQuality = "high";
    context.setTransform(placement.scale, 0, 0, placement.scale, placement.x, placement.y);
    context.drawImage(work.cut, 0, 0);
    context.setTransform(1, 0, 0, 1, 0, 0);
    if (this.settings.outline) this.outline(context, size);
  };

  private requestDraw(): void {
    cancelAnimationFrame(this.frameRequest);
    this.frameRequest = requestAnimationFrame(this.draw);
  }

  /** Brings the cut-out canvas in line with the mask, everywhere or in `area`. */
  private refreshCut(area?: Rect): void {
    const { work } = this;
    if (!work) return;
    applyMask(work.source, work.mask, work.cutPixels.data, area);
    const { x, y, width, height } = area ?? { x: 0, y: 0, ...sizeOf(work.source) };
    work.cutContext.putImageData(work.cutPixels, 0, 0, x, y, width, height);
    this.requestDraw();
  }

  // ── Steps ──

  private tellState(): void {
    const { work } = this;
    if (!work) return;
    this.options.onState?.({
      ...work.size,
      canUndo: work.history.canUndo,
      canRedo: work.history.canRedo,
    });
  }

  /** Records the mask as a new undo step. */
  private commit(): void {
    const { work } = this;
    if (!work) return;
    work.history.push(work.mask.slice());
    work.colourBase = null;
    this.tellState();
  }

  private step(state: Uint8Array | undefined): void {
    const { work } = this;
    if (!work || !state) return;
    work.mask.set(state);
    work.colourBase = null;
    this.tellState();
    this.refreshCut();
  }

  /** With `adjust`, the last cut by colour is done again with the tolerance as it is now. */
  private cutByColour(adjust: boolean): boolean {
    const work = this.loaded();
    const base = adjust && work.colourBase ? work.colourBase : work.mask.slice();
    const next = base.slice();
    const seeds = cornerSeeds(work.source.width, work.source.height);
    const erased = floodErase(work.source, next, seeds, this.settings.tolerance);
    if (!adjust && erased === 0) return false;
    work.mask.set(next);
    if (adjust) work.history.amend(next);
    else {
      work.history.push(next);
      work.colourBase = base;
      this.tellState();
    }
    this.refreshCut();
    this.fit();
    return true;
  }

  // ── Fingers, pointer and wheel ──

  /** Where an event is, in pixels of the frame. */
  private framePoint(event: MouseEvent): Point {
    const box = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) * this.canvas.width) / box.width,
      y: ((event.clientY - box.top) * this.canvas.height) / box.height,
    };
  }

  private stroke(work: Work, from: Point, to: Point): void {
    const { tool, brush } = this.settings;
    if (tool !== "erase" && tool !== "restore") return;
    const { source, mask, placement } = work;
    // The brush size is in frame pixels, the mask in picture pixels.
    this.refreshCut(
      paintMask(
        mask,
        source.width,
        source.height,
        toPicture(placement, from),
        toPicture(placement, to),
        brush / 2 / placement.scale,
        tool,
      ),
    );
  }

  /** The two fingers' middle and how far apart they are. */
  private pinch(): { middle: Point; spread: number } {
    const [a, b] = [...this.pointers.values()] as [Point, Point];
    return {
      middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      spread: Math.hypot(a.x - b.x, a.y - b.y),
    };
  }

  private pan(work: Work, from: Point, to: Point): void {
    const { placement } = work;
    work.placement = {
      ...placement,
      x: placement.x + to.x - from.x,
      y: placement.y + to.y - from.y,
    };
    this.requestDraw();
  }

  private readonly onPointerDown = (event: PointerEvent) => {
    const { work } = this;
    if (!work) return;
    this.canvas.setPointerCapture(event.pointerId);
    const point = this.framePoint(event);
    this.pointers.set(event.pointerId, point);
    const { tool } = this.settings;

    if (this.pointers.size === 2) {
      // A second finger: whatever the first one started becomes a pinch.
      if (this.gesture?.kind === "stroke" && this.gesture.before) {
        work.mask.set(this.gesture.before);
        this.refreshCut();
      }
      const { middle, spread } = this.pinch();
      this.gesture = { kind: "pinch", last: middle, spread, before: null };
    } else if (this.pointers.size === 1) {
      const painting = tool === "erase" || tool === "restore";
      this.gesture = {
        kind: painting ? "stroke" : tool === "wand" ? "tap" : "pan",
        last: point,
        spread: 0,
        before: painting ? work.mask.slice() : null,
      };
      if (painting) this.stroke(work, point, point);
    }
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    const { work, gesture } = this;
    const point = this.framePoint(event);
    const held = this.pointers.has(event.pointerId);
    if (event.pointerType !== "touch" || held) this.options.onCursor?.(point);
    if (!work || !gesture || !held) return;
    this.pointers.set(event.pointerId, point);

    if (gesture.kind === "pinch" && this.pointers.size === 2) {
      const { middle, spread } = this.pinch();
      this.pan(work, gesture.last, middle);
      if (gesture.spread > 0) this.zoom(spread / gesture.spread, middle);
      gesture.last = middle;
      gesture.spread = spread;
    } else if (gesture.kind === "pan") {
      this.pan(work, gesture.last, point);
      gesture.last = point;
    } else if (gesture.kind === "stroke") {
      this.stroke(work, gesture.last, point);
      gesture.last = point;
    }
  };

  private readonly onPointerUp = (event: PointerEvent) => {
    const { work, gesture } = this;
    if (!this.pointers.delete(event.pointerId) || !work || !gesture) return;
    if (event.pointerType === "touch") this.options.onCursor?.(null);

    if (gesture.kind === "stroke") this.commit();
    if (gesture.kind === "tap" && event.type === "pointerup") {
      // The wand clears the area of similar colour around the tapped spot.
      const seeds = [toPicture(work.placement, this.framePoint(event))];
      if (floodErase(work.source, work.mask, seeds, this.settings.tolerance) > 0) {
        this.commit();
        this.refreshCut();
      }
    }
    // After a pinch, the finger that is still down does nothing more.
    this.gesture =
      this.pointers.size === 0
        ? null
        : { kind: "idle", last: gesture.last, spread: 0, before: null };
  };

  private readonly onWheel = (event: WheelEvent) => {
    event.preventDefault();
    this.zoom(Math.exp(-event.deltaY * 0.0015), this.framePoint(event));
  };
}

const sizeOf = ({ width, height }: FrameSize): FrameSize => ({ width, height });
