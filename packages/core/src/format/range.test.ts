import { describe, expect, it } from "vitest";
import { openStart, rangeMark } from "./range";

describe("the mark of a range", () => {
  it("is the one the language writes", () => {
    expect(`18:00${rangeMark("ja")}21:00`).toBe("18:00〜21:00");
    expect(`18:00${rangeMark("en-US")}21:00`).toBe("18:00–21:00");
  });

  it('leaves a start without an end alone, but for the Japanese "from"', () => {
    expect(openStart("ja", "18:00")).toBe("18:00〜");
    expect(openStart("en-US", "6:00 PM")).toBe("6:00 PM");
  });
});
