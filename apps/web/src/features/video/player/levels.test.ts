import { expect, test } from "vitest";
import { qualityLevels } from "./levels";

const ladder = [
  { height: 1080, codecSet: "avc1,mp4a" },
  { height: 1080, codecSet: "av01,mp4a" },
  { height: 2160, codecSet: "avc1,mp4a" },
  { height: 2160, codecSet: "av01,mp4a" },
];

test("each size is listed once, in the codec that plays", () => {
  expect(qualityLevels(ladder, 1)).toEqual([
    { index: 1, height: 1080 },
    { index: 3, height: 2160 },
  ]);
  expect(qualityLevels(ladder, 2)).toEqual([
    { index: 0, height: 1080 },
    { index: 2, height: 2160 },
  ]);
  expect(qualityLevels(ladder, -1).map((level) => level.height)).toEqual([1080, 2160]);
});

test("a size the playing codec lacks is still offered, and sound alone is not a size", () => {
  const levels = [{ height: 0, codecSet: "mp4a" }, ladder[0], ladder[3]].filter((l) => l != null);
  expect(qualityLevels(levels, 2)).toEqual([
    { index: 1, height: 1080 },
    { index: 2, height: 2160 },
  ]);
});
