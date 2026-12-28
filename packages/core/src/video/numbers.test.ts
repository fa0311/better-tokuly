import { describe, expect, it } from "vitest";
import { numbersHref, parseNumbers, parseShortNumbers } from "./numbers";

describe("the address of the numbers", () => {
  it("keeps what it knows, and leaves out what the page opens on", () => {
    expect(parseNumbers({ kind: "shorts", short: 123, span: "90d" })).toEqual({
      kind: "shorts",
      short: "123",
      span: "90d",
    });
    expect(parseNumbers({ kind: "videos", short: "s1", span: "30d" })).toEqual({});
    expect(parseNumbers({ kind: "posts", span: "1y" })).toEqual({});
    expect(numbersHref(parseNumbers({ kind: "streams" }))).toBe("/studio/analytics?kind=streams");
    expect(numbersHref()).toBe("/studio/analytics");
  });

  it("takes in the addresses the shorts' numbers had", () => {
    expect(parseShortNumbers({ short: "s1", days: 7 })).toEqual({
      kind: "shorts",
      short: "s1",
      span: "7d",
    });
    expect(parseShortNumbers({ days: "28" })).toEqual({ kind: "shorts" });
    expect(parseShortNumbers({})).toEqual({ kind: "shorts" });
  });
});
