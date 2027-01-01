import { describe, expect, it } from "vitest";
import { called } from "./called";

describe("called", () => {
  it("finds a handle however it was typed", () => {
    for (const typed of ["mei_01", "@Mei", "＠ｍｅｉ＿０１", " ＭＥＩ ", "＠@mei＿0"])
      expect(called(typed)("めい", "mei_01"), typed).toBe(true);
    expect(called("ｍｅｉ＿０２")("めい", "mei_01")).toBe(false);
  });

  it("finds a name that holds full-width letters by either", () => {
    expect(called("Mei")("Ｍｅｉ＊")).toBe(true);
    expect(called("Ｍｅｉ")("Ｍｅｉ＊")).toBe(true);
  });

  it("finds everybody while nothing is typed", () => {
    expect(called("＠ ")("めい")).toBe(true);
  });
});
