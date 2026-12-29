import { describe, expect, it } from "vitest";
import { GRAVITY, shakeListener } from "./bump";

describe("shaking the phone", () => {
  it("counts from well beyond gravity, whichever way the phone is held, and says how hard", () => {
    const shakes: number[] = [];
    const hear = shakeListener((intensity) => shakes.push(intensity));
    hear({ x: 0, y: 0, z: GRAVITY }, 0);
    hear({ x: 15, y: 15, z: 14 }, 10);
    expect(shakes).toEqual([]);
    hear({ x: 0, y: -3 * GRAVITY, z: 0 }, 20);
    expect(shakes).toEqual([3]);
  });

  it("is one shake while it goes on", () => {
    let shakes = 0;
    const hear = shakeListener(() => shakes++);
    for (const at of [0, 100, 5999]) hear({ x: 30, y: 0, z: 0 }, at);
    expect(shakes).toBe(1);
    hear({ x: 30, y: 0, z: 0 }, 6000);
    expect(shakes).toBe(2);
  });
});
