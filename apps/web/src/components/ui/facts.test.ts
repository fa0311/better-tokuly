import { describe, expect, it } from "vitest";
import { tilesInLine } from "./facts";

describe("tilesInLine", () => {
  it("has all in one line where there is room", () => {
    expect(tilesInLine(3, 4)).toEqual({ across: 3, lastWhole: false });
    expect(tilesInLine(1, 2)).toEqual({ across: 1, lastWhole: false });
  });

  it("leaves no single one for the last line", () => {
    expect(tilesInLine(4, 3)).toEqual({ across: 2, lastWhole: false });
    expect(tilesInLine(5, 4)).toEqual({ across: 3, lastWhole: false });
    expect(tilesInLine(9, 8)).toEqual({ across: 7, lastWhole: false });
  });

  it("gives the last one its line where one has to be alone", () => {
    expect(tilesInLine(3, 2)).toEqual({ across: 2, lastWhole: true });
    expect(tilesInLine(5, 2)).toEqual({ across: 2, lastWhole: true });
    expect(tilesInLine(7, 3)).toEqual({ across: 3, lastWhole: true });
  });
});
