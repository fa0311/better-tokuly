import { zoomStops } from "../camera-screen";
import { aspectShape, centerCrop, toolsFor } from "../rules";

describe("the camera's zoom stops", () => {
  it("count from the main lens of a device made of several (0.5× is the wide one)", () => {
    expect(zoomStops({ minZoom: 1, maxZoom: 16, zoomLensSwitchFactors: [2, 6] })).toEqual([
      { label: 0.5, factor: 1 },
      { label: 1, factor: 2 },
      { label: 2, factor: 4 },
      { label: 3, factor: 6 },
      { label: 5, factor: 10 },
    ]);
  });

  it("count from 1 on a phone that names its wide lens 0.5, and stop where the zoom does", () => {
    expect(zoomStops({ minZoom: 0.5, maxZoom: 2.5, zoomLensSwitchFactors: [] })).toEqual([
      { label: 0.5, factor: 0.5 },
      { label: 1, factor: 1 },
      { label: 2, factor: 2 },
    ]);
  });

  it("are not offered by a camera that cannot zoom, or that says nothing of it", () => {
    expect(zoomStops({ minZoom: 1, maxZoom: 1, zoomLensSwitchFactors: [] })).toEqual([]);
    expect(zoomStops({})).toEqual([]);
  });
});

describe("the media rules", () => {
  it("cut the largest centred part of the frame", () => {
    expect(centerCrop(4000, 3000, 1)).toEqual({
      originX: 500,
      originY: 0,
      width: 3000,
      height: 3000,
    });
    expect(centerCrop(1200, 1200, 3)).toEqual({
      originX: 0,
      originY: 400,
      width: 1200,
      height: 400,
    });
    expect(aspectShape(1)).toBe("square");
    expect(aspectShape(16 / 9)).toBe("wide");
  });

  it("offer the crop and the cut-out for pictures (not GIFs) and the trim for videos", () => {
    const rules = { kinds: ["image", "video"] as const, max: 4 };
    expect(toolsFor(rules, { kind: "image", contentType: "image/jpeg" })).toEqual([
      "crop",
      "cutout",
    ]);
    expect(toolsFor(rules, { kind: "image", contentType: "image/gif" })).toEqual([]);
    expect(toolsFor(rules, { kind: "video", contentType: "video/mp4" })).toEqual(["trim"]);
    expect(toolsFor({ ...rules, tools: [] }, { kind: "image", contentType: "image/png" })).toEqual(
      [],
    );
  });
});
