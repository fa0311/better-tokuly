import { describe, expect, it } from "vitest";
import { openStack, pinStacks, screenStacks } from "./stacks";

describe("screenStacks", () => {
  it("stacks markers closer than 46 points on screen, and only those", () => {
    expect(
      screenStacks([
        { id: "a", x: 100, y: 100 },
        { id: "b", x: 130, y: 110 },
        { id: "c", x: 400, y: 100 },
      ]),
    ).toEqual([["a", "b"]]);
  });

  it("follows what is drawn: pins far apart on the ground but close on a pitched screen stack", () => {
    // 30 points apart vertically on screen; on the ground they are far apart at this zoom.
    const ground = [
      { id: "near", lng: 139.7, lat: 35.66 },
      { id: "far", lng: 139.7, lat: 35.664 },
    ];
    expect(pinStacks(ground, 16)).toEqual([]);
    expect(
      screenStacks([
        { id: "near", x: 200, y: 400 },
        { id: "far", x: 200, y: 370 },
      ]),
    ).toEqual([["far", "near"]]);
  });

  it("works anywhere on a large screen", () => {
    expect(
      screenStacks([
        { id: "a", x: -150, y: 2500 },
        { id: "b", x: -140, y: 2510 },
      ]),
    ).toEqual([["a", "b"]]);
  });
});

describe("openStack", () => {
  it("fans out a small stack", () => {
    expect(openStack({ count: 3, partsAt: 15 }, 19, 8)).toEqual({ kind: "fan" });
  });

  it("zooms a big stack in to where it parts", () => {
    expect(openStack({ count: 12, partsAt: 19 }, 19, 8)).toEqual({ kind: "zoom", zoom: 19 });
  });

  it("fans out a big stack the map cannot zoom far enough to part", () => {
    expect(openStack({ count: 12, partsAt: 20 }, 19, 8)).toEqual({ kind: "fan" });
    expect(openStack({ count: 12, partsAt: Number.POSITIVE_INFINITY }, 19, 8)).toEqual({
      kind: "fan",
    });
  });
});
