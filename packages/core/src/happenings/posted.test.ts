import { expect, it } from "vitest";
import { stillThere } from "./posted";

it("carries where it was posted only while its author can be taken to be there", () => {
  const minutesAgo = (minutes: number) => Date.now() - minutes * 60_000;
  expect(stillThere(true, minutesAgo(9))).toBe(true);
  expect(stillThere(true, minutesAgo(11))).toBe(false);
  expect(stillThere(false, minutesAgo(0))).toBe(false);
  expect(stillThere(undefined, minutesAgo(0))).toBe(false);
});
