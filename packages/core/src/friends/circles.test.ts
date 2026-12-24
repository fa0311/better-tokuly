import { expect, it } from "vitest";
import { circleChoice } from "./circles";

it("never swaps a deleted circle for another one", () => {
  expect(circleChoice("", ["a", "b"])).toEqual({ autoPick: "a", selected: "", missing: false });
  expect(circleChoice("b", ["a", "b"])).toEqual({
    autoPick: undefined,
    selected: "b",
    missing: false,
  });
  expect(circleChoice("gone", ["a", "b"])).toEqual({
    autoPick: undefined,
    selected: "",
    missing: true,
  });
  expect(circleChoice("gone", undefined)).toEqual({ selected: "gone", missing: false });
});
