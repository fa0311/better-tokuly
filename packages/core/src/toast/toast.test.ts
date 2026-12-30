import { describe, expect, it } from "vitest";
import { clearOfField } from ".";

describe("clearOfField", () => {
  const at = (top: number, bottom: number) => clearOfField(50, 500, { top, bottom });

  it("is past the field, or before it where there is room", () => {
    expect(at(160, 210)).toEqual({ from: 210, end: 500 });
    expect(at(300, 350)).toEqual({ from: 50, end: 300 });
  });

  it("is where it was, with no field in the way or one that fills all there is", () => {
    expect(at(10, 40)).toEqual({ from: 50, end: 500 });
    expect(at(100, 480)).toEqual({ from: 50, end: 100 });
    expect(at(20, 480)).toEqual({ from: 50, end: 500 });
    expect(clearOfField(50, 500, undefined)).toEqual({ from: 50, end: 500 });
  });
});
