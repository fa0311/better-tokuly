import { expect, test } from "vitest";
import { isTurned } from "./north";

test("a map is turned by more than a degree either way, or when it is tilted", () => {
  expect(isTurned({ bearing: 0, pitch: 0 })).toBe(false);
  expect(isTurned({ bearing: 359.5, pitch: 0 })).toBe(false);
  expect(isTurned({ bearing: -0.5, pitch: 0.5 })).toBe(false);
  expect(isTurned({ bearing: 350, pitch: 0 })).toBe(true);
  expect(isTurned({ bearing: -10, pitch: 0 })).toBe(true);
  expect(isTurned({ bearing: 180, pitch: 0 })).toBe(true);
  expect(isTurned({ bearing: 0, pitch: 30 })).toBe(true);
});
