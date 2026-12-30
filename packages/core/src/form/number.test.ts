import { expect, it } from "vitest";
import { type TypedNumber, typeNumber } from "./number";

/** Types `texts` one after another into the field of `value`, held within 2 and 30. */
function type(value: number, ...texts: string[]) {
  let typed: TypedNumber | undefined;
  return texts.map((text) => {
    const next = typeNumber(text, { typed, value, min: 2, max: 30 });
    ({ typed, value } = next);
    return [typed.text, value];
  });
}

it("stands as it is typed, and is within its bounds at every key", () => {
  expect(type(6, "", "1", "12", "120")).toEqual([
    ["", 6],
    ["1", 2],
    ["12", 12],
    ["120", 30],
  ]);
});

it("is what it was before when it is emptied again, or is no number", () => {
  expect(type(6, "9", "").at(-1)).toEqual(["", 6]);
  expect(type(6, "x")).toEqual([["x", 6]]);
  expect(type(6, "-3", "7.6")).toEqual([
    ["-3", 2],
    ["7.6", 8],
  ]);
});
