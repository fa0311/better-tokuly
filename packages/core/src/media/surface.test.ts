import i18next from "i18next";
import { expect, it } from "vitest";
import { aspectShape, limitsText, type SurfaceRules, toolsFor } from "./surface";

const rules: SurfaceRules = { kinds: ["image", "video"], max: 4 };
const i18n = i18next.createInstance();
void i18n.init({ lng: "ja", resources: {} });

it("offers the crop and the cut-out for pictures no client would spoil, and the trim for videos", () => {
  const picture = (contentType: string) => ({ kind: "image" as const, contentType });
  expect(toolsFor(rules, picture("image/jpeg"))).toEqual(["crop", "cutout"]);
  expect(toolsFor(rules, picture("image/gif"))).toEqual([]);
  expect(toolsFor(rules, picture("image/svg+xml"))).toEqual([]);
  expect(toolsFor(rules, { kind: "video", contentType: "video/mp4" })).toEqual(["trim"]);
  expect(toolsFor(rules, { kind: "file", contentType: "text/plain" })).toEqual([]);
  expect(toolsFor({ tools: [] }, picture("image/png"))).toEqual([]);
});

it("names a frame by its shape", () => {
  expect([1, 16 / 9, 9 / 16].map(aspectShape)).toEqual(["square", "wide", "tall"]);
});

it("says what fits, and how long only where a video may be added", () => {
  const said = (given: SurfaceRules) =>
    limitsText(((key: string) => key) as never, i18n, given).replaceAll("add.limits.", "");
  expect(said({ ...rules, maxVideoSeconds: 60, aspect: 1 })).toBe(
    "media · count · length · square",
  );
  expect(said({ kinds: ["image"], max: 1, maxVideoSeconds: 60 })).toBe("photo · count");
  expect(said({ kinds: ["video"], max: 1 })).toBe("video · count");
});
