import { describe, expect, it } from "vitest";
import { rangeMark } from "./range";

describe("the mark of a range", () => {
  it("is the one the language writes", () => {
    expect(`18:00${rangeMark("ja")}21:00`).toBe("18:00〜21:00");
    expect(`18:00${rangeMark("en-US")}21:00`).toBe("18:00–21:00");
  });
});
