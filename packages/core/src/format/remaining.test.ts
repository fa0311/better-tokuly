import { describe, expect, it } from "vitest";
import { remaining, remainingText } from "./remaining";

describe("remaining", () => {
  const now = 1_000_000_000_000;
  it("uses the unit a countdown is read in", () => {
    expect(remaining(now + 3 * 24 * 3_600_000, now)).toEqual({ unit: "days", count: 3 });
    expect(remaining(now + 30 * 3_600_000, now)).toEqual({ unit: "hours", count: 30 });
    expect(remaining(now + 12 * 60_000 - 1, now)).toEqual({ unit: "minutes", count: 12 });
    expect(remaining(now - 5, now)).toEqual({ unit: "minutes", count: 0 });
  });
});

it("is said in the unit it is read in", () => {
  const t = (key: string, { count }: { count: number }) => `${key} ${count}`;
  expect(remainingText(t as never, 5 * 3_600_000, 0)).toBe("remaining.hours 5");
});
