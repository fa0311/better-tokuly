import { expect, it } from "vitest";
import { stirredBy } from "./idle";

it("stirs the layer for what comes and goes, not for the order it is told in", () => {
  const before = stirredBy([{ id: "a" }, { id: "b" }]);
  expect(stirredBy([{ id: "b" }, { id: "a" }])).toBe(before);
  expect(stirredBy([{ id: "a" }, { id: "b" }, { id: "c" }])).not.toBe(before);
  expect(stirredBy([{ id: "a" }])).not.toBe(before);
});
