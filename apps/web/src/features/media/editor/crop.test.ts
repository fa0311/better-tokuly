import { describe, expect, it } from "vitest";
import { outputSize, rotatedSize } from "./crop";

describe("the cropped picture", () => {
  it("keeps the pixels that were picked, up to the longest edge", () => {
    expect(outputSize({ x: 0, y: 0, width: 2000, height: 1000 })).toEqual({
      width: 2000,
      height: 1000,
    });
    expect(outputSize({ x: 0, y: 0, width: 8192, height: 4096 })).toEqual({
      width: 4096,
      height: 2048,
    });
    expect(outputSize({ x: 10, y: 10, width: 300.4, height: 300.4 }, 640)).toEqual({
      width: 300,
      height: 300,
    });
  });

  it("swaps the sides of a picture turned a quarter", () => {
    expect(rotatedSize(400, 300, 0)).toEqual({ width: 400, height: 300 });
    expect(rotatedSize(400, 300, 90)).toEqual({ width: 300, height: 400 });
    expect(rotatedSize(400, 300, 270)).toEqual({ width: 300, height: 400 });
  });
});
