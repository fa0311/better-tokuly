import { expect, test } from "vitest";
import {
  extendStroke,
  filterMatrix,
  framePoint,
  PLAIN_LOOK,
  startStroke,
  strokePath,
  undoStroke,
  VLOG_FILTERS,
  videoLook,
} from "./look";

const box = { width: 300, height: 400 };
const frame = { width: 1080, height: 1920 };

test("a point of the box is the point of the frame shown there", () => {
  expect(framePoint(box, frame, 150, 200)).toEqual([0.5, 0.5]);
  expect(framePoint(box, frame, 0, 200)[0]).toBeCloseTo(0);
  // The frame is taller than the box: 400 of its 533 rows are seen.
  const [, top] = framePoint(box, frame, 0, 0);
  expect(top).toBeCloseTo(0.125);
  expect(framePoint(box, frame, 5000, 0)[0]).toBe(2);
});

test("a line grows with the pointer, is taken back whole, and is a dot when it stands still", () => {
  const dot = startStroke(PLAIN_LOOK, "#ffffff", [0.5, 0.5]);
  expect(extendStroke(dot, [0.5, 0.501])).toBe(dot);
  expect(strokePath(dot.strokes[0]!, { width: 100, height: 200 })).toBe("M50.0 100.0L50.0 100.0");
  const line = extendStroke(dot, [0.6, 0.5]);
  expect(strokePath(line.strokes[0]!, { width: 100, height: 200 })).toBe(
    "M50.0 100.0L50.0 100.0L60.0 100.0",
  );
  expect(undoStroke(line)).toEqual(PLAIN_LOOK);
});

test("every filter is twelve numbers the server takes, and leaves white and black in range", () => {
  for (const { value, colors } of VLOG_FILTERS) {
    if (value === "none") continue;
    expect(colors).toHaveLength(12);
    expect(colors.every((number) => Math.abs(number) <= 2)).toBe(true);
    expect(filterMatrix(value)).toHaveLength(20);
  }
  expect(filterMatrix("none")).toBeUndefined();
});

test("a clip as filmed has no look, and a long line goes in parts that touch", () => {
  expect(videoLook(PLAIN_LOOK)).toBeUndefined();
  expect(videoLook({ filter: "mono", strokes: [] })?.colors).toHaveLength(12);
  const points = Array.from({ length: 2 * 4500 }, (_, index) => index / 9000);
  const parts = videoLook({
    filter: "none",
    strokes: [{ color: "#ffffff", width: 0.02, points }],
  })!.strokes.map((stroke) => stroke.points);
  expect(parts.map((part) => part.length)).toEqual([4000, 4000, 1004]);
  expect(parts[1]!.slice(0, 2)).toEqual(parts[0]!.slice(-2));
  expect(parts[2]!.at(-1)).toBe(points.at(-1));
});
