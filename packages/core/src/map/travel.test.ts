import { expect, it } from "vitest";
import { travelTime } from "./travel";

it("keeps each number of a travel time with its unit", () => {
  expect(travelTime(480, "en")).toBe("8\u00a0min");
  expect(travelTime(4_800, "en")).toBe("1\u00a0h 20\u00a0min");
  expect(travelTime(3_600, "en")).toBe("1\u00a0h");
  expect(travelTime(4_800, "ja")).toBe("1時間20分");
});
