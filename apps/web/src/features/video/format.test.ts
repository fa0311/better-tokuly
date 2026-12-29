import { describe, expect, it } from "vitest";
import { toLocalInput } from "./format";

// Clocks, counts, ages and IDs are tested with `@tokuly/core/video`.
describe("video formatting", () => {
  it("formats datetime-local values", () => {
    const date = new Date(2026, 2, 5, 9, 7);
    expect(toLocalInput(date)).toBe("2026-03-05T09:07");
  });
});
