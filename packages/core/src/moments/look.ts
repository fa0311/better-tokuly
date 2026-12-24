import type { MessageInitShape } from "@bufbuild/protobuf";
import type { media } from "@tokuly/api";

/**
 * How a vlog looks: a filter and what is drawn on it. The server makes both part of the video
 * when it is uploaded (`VideoLook`); until then each app shows the same numbers over the clip,
 * the filter as an SVG colour matrix and the drawing as SVG paths.
 */
export interface VlogLook {
  filter: VlogFilter;
  strokes: readonly VlogStroke[];
}

/** A line: `width` as a fraction of the frame's width, `points` x and y in turn as fractions of its sides. */
export interface VlogStroke {
  color: string;
  width: number;
  points: readonly number[];
}

export interface Size {
  width: number;
  height: number;
}

/** Three rows (red, green, blue) of factors for red, green and blue and what is added. */
type Matrix = readonly number[];

/** Colours further from grey (`by` over 1) or closer to it, then stretched by `contrast` around the middle. */
function saturated(by: number, contrast = 1): Matrix {
  const grey = [0.2126, 0.7152, 0.0722];
  return [0, 1, 2].flatMap((row) => [
    ...grey.map((share, from) => contrast * (share * (1 - by) + (row === from ? by : 0))),
    (1 - contrast) / 2,
  ]);
}

/** The filters in the order both apps list them, each with its words' key. */
export const VLOG_FILTERS = [
  { value: "none", label: "moments:vlog.look.filters.none", colors: [] },
  {
    value: "warm",
    label: "moments:vlog.look.filters.warm",
    colors: [1.08, 0, 0, 0.03, 0, 1, 0, 0.01, 0, 0, 0.84, 0],
  },
  {
    value: "cool",
    label: "moments:vlog.look.filters.cool",
    colors: [0.86, 0, 0, 0, 0, 1, 0, 0.01, 0, 0, 1.08, 0.04],
  },
  { value: "vivid", label: "moments:vlog.look.filters.vivid", colors: saturated(1.45, 1.08) },
  { value: "faded", label: "moments:vlog.look.filters.faded", colors: saturated(0.7, 0.78) },
  { value: "mono", label: "moments:vlog.look.filters.mono", colors: saturated(0) },
  {
    value: "sepia",
    label: "moments:vlog.look.filters.sepia",
    colors: [0.393, 0.769, 0.189, 0, 0.349, 0.686, 0.168, 0, 0.272, 0.534, 0.131, 0],
  },
] as const satisfies readonly { value: string; label: string; colors: Matrix }[];

export type VlogFilter = (typeof VLOG_FILTERS)[number]["value"];

/** The inks of the drawing, each with its words' key. */
export const VLOG_INKS = [
  { value: "#ffffff", label: "moments:vlog.look.inks.white" },
  { value: "#1a1a1a", label: "moments:vlog.look.inks.black" },
  { value: "#ff4d8d", label: "moments:vlog.look.inks.pink" },
  { value: "#ffd23f", label: "moments:vlog.look.inks.yellow" },
  { value: "#3da5ff", label: "moments:vlog.look.inks.blue" },
] as const;

export type VlogInk = (typeof VLOG_INKS)[number]["value"];

/** The clip as it was filmed. */
export const PLAIN_LOOK: VlogLook = { filter: "none", strokes: [] };

const PEN_WIDTH = 0.022;
/** A pointer that moved less than this, of the frame's width, draws nothing new. */
const STEP = 0.003;
/** The most points the server takes in one stroke (`Stroke.points` has two numbers for each). */
const STROKE_POINTS = 2000;

/**
 * Where on the frame a point of `box` lies, as fractions of its sides. The box shows the middle
 * of the frame and fills itself with it, as every vlog is shown.
 */
export function framePoint(box: Size, frame: Size, x: number, y: number): [number, number] {
  const scale = Math.max(box.width / frame.width, box.height / frame.height);
  const along = (at: number, side: number, whole: number) =>
    // A line may leave the frame, as far as the server takes it.
    Math.min(2, Math.max(-1, (at - side / 2) / (whole * scale) + 0.5));
  return [along(x, box.width, frame.width), along(y, box.height, frame.height)];
}

/** `look` with a new line that begins at `point`. */
export function startStroke(look: VlogLook, color: VlogInk, point: [number, number]): VlogLook {
  return {
    ...look,
    strokes: [...look.strokes, { color, width: PEN_WIDTH, points: point }],
  };
}

/** `look` with its last line drawn on to `point`. */
export function extendStroke(look: VlogLook, point: [number, number]): VlogLook {
  const last = look.strokes.at(-1);
  if (!last) return look;
  const [x = 0, y = 0] = last.points.slice(-2);
  if (Math.hypot(point[0] - x, point[1] - y) < STEP) return look;
  return {
    ...look,
    strokes: [...look.strokes.slice(0, -1), { ...last, points: [...last.points, ...point] }],
  };
}

export function undoStroke(look: VlogLook): VlogLook {
  return { ...look, strokes: look.strokes.slice(0, -1) };
}

/** A stroke as the `d` of an SVG path over a frame of this size; round line ends make a dot of one point. */
export function strokePath({ points }: VlogStroke, frame: Size): string {
  const at = (index: number) =>
    `${(points[index]! * frame.width).toFixed(1)} ${(points[index + 1]! * frame.height).toFixed(1)}`;
  let path = `M${at(0)}L${at(0)}`;
  for (let index = 2; index < points.length; index += 2) path += `L${at(index)}`;
  return path;
}

/** The filter as the twenty numbers of an SVG `feColorMatrix`; none for the colours as filmed. */
export function filterMatrix(filter: VlogFilter): number[] | undefined {
  const colors: Matrix = VLOG_FILTERS.find(({ value }) => value === filter)!.colors;
  if (colors.length === 0) return undefined;
  const row = (start: number) => [...colors.slice(start, start + 3), 0, colors[start + 3]!];
  return [...row(0), ...row(4), ...row(8), 0, 0, 0, 1, 0];
}

/** The look as an upload takes it; `undefined` for a clip that stays as it was filmed. */
export function videoLook({ filter, strokes }: VlogLook) {
  const colors: Matrix = VLOG_FILTERS.find(({ value }) => value === filter)!.colors;
  if (colors.length === 0 && strokes.length === 0) return undefined;
  return {
    colors: [...colors],
    strokes: strokes.flatMap(({ color, width, points }) => {
      const parts = [];
      // Each part of a long line begins where the one before it ends.
      for (let from = 0; from === 0 || from < points.length - 2; from += 2 * (STROKE_POINTS - 1))
        parts.push({ color, width, points: points.slice(from, from + 2 * STROKE_POINTS) });
      return parts;
    }),
  } satisfies MessageInitShape<typeof media.VideoLookSchema>;
}
