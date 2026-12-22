import { describe, expect, it } from "vitest";
import { clampClipRange } from "./clips";

describe("clip range", () => {
  it("never runs past a minute", () => {
    expect(clampClipRange(10, 200, 600, "end")).toEqual({ start: 140, end: 200 });
    expect(clampClipRange(10, 200, 600, "start")).toEqual({ start: 10, end: 70 });
  });

  it("stays inside the source and never collapses", () => {
    expect(clampClipRange(-5, 3, 20, "start")).toEqual({ start: 0, end: 3 });
    expect(clampClipRange(15, 99, 20, "end")).toEqual({ start: 15, end: 20 });
    expect(clampClipRange(8, 8, 20, "start")).toEqual({ start: 8, end: 8.1 });
    expect(clampClipRange(8, 2, 20, "end")).toEqual({ start: 1.9, end: 2 });
  });
});
