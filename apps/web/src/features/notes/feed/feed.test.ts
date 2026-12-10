import { describe, expect, it } from "vitest";
import { parseRecapSearch } from "./recap-search";

describe("parseRecapSearch", () => {
  it("takes a month or a year and nothing else", () => {
    expect(parseRecapSearch({ p: "2026-10" })).toEqual({ p: "2026-10" });
    expect(parseRecapSearch({ p: 2026 })).toEqual({ p: 2026 });
    expect(parseRecapSearch({ p: "2026" })).toEqual({ p: 2026 });
    expect(parseRecapSearch({ p: "2026-13" })).toEqual({});
    expect(parseRecapSearch({ p: "soon" })).toEqual({});
    expect(parseRecapSearch({})).toEqual({});
  });
});
