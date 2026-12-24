import * as v from "valibot";
import { describe, expect, it } from "vitest";
import {
  cleanLine,
  cleanText,
  NO_CONTROLS,
  requiredRule,
  textRule,
  webAddressRule,
  wholeNumberRule,
} from "./text-rules";

const reason = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("textRule", () => {
  it("counts what is stored, by code points", () => {
    const rule = textRule({ max: 3, reason: "TOO_LONG" });
    expect(reason(rule, "  abc\u3000")).toBeUndefined();
    expect(reason(rule, "abcd")).toBe("TOO_LONG");
    expect(reason(rule, "")).toBeUndefined();
    // Three code points and five: one character each to a person.
    expect(reason(rule, "👩‍👧")).toBeUndefined();
    expect(reason(rule, "👨‍👩‍👧")).toBe("TOO_LONG");
  });

  it("counts graphemes where the server does, with a cap in bytes behind `fits`", () => {
    const family = "👨‍👩‍👧";
    expect(reason(textRule({ max: 1, reason: "R", count: "graphemes" }), family)).toBeUndefined();
    const stacked = `a${"\u0301".repeat(100)}`;
    expect(reason(textRule({ max: 1, reason: "R", count: "graphemes" }), stacked)).toBeUndefined();
    expect(reason(textRule({ max: 1, reason: "R", count: "fits" }), stacked)).toBe("R");
  });

  it("refuses an empty one with its own reason where it has one", () => {
    expect(reason(textRule({ max: 3, reason: "R", required: true }), " \n")).toBe("R");
    expect(reason(textRule({ max: 3, reason: "R", required: "REQUIRED" }), " ")).toBe("REQUIRED");
  });

  it("asks for a pattern of what is stored", () => {
    const rule = textRule({ max: 9, reason: "R", pattern: NO_CONTROLS });
    expect(reason(rule, "a\tb")).toBe("R");
    expect(reason(rule, "ab\n")).toBeUndefined();
  });
});

describe("what the server stores", () => {
  it("unifies line ends and drops control characters", () => {
    expect(cleanText(" a\r\nb\rc\u0007 ")).toBe("a\nb\nc");
    expect(cleanLine(" a \n\t b\u3000c ")).toBe("a b c");
  });
});

describe("numbers and choices", () => {
  it("takes whole numbers in the range", () => {
    const rule = wholeNumberRule({ min: 1, max: 10, reason: "R" });
    expect(["1", " 10 "].map((text) => reason(rule, text))).toEqual([undefined, undefined]);
    expect(["", "0", "11", "1.5", "1e1", "x"].map((text) => reason(rule, text))).toEqual(
      Array(6).fill("R"),
    );
    expect(
      reason(wholeNumberRule({ min: 1, max: 10, reason: "R", optional: true }), ""),
    ).toBeUndefined();
  });

  it("refuses nothing chosen", () => {
    expect(reason(requiredRule("R"), "  ")).toBe("R");
    expect(reason(requiredRule("R"), "x")).toBeUndefined();
  });
});

describe("web addresses", () => {
  it("takes http(s) with a host, and nothing unless it is required", () => {
    const rule = webAddressRule({ reason: "R", maxBytes: 30 });
    expect(["", " https://a.example ", "http://a"].map((text) => reason(rule, text))).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
    expect(
      ["a.example", "ftp://a", "javascript:x", `https://a/${"x".repeat(30)}`].map((text) =>
        reason(rule, text),
      ),
    ).toEqual(Array(4).fill("R"));
    expect(reason(webAddressRule({ reason: "R", maxBytes: 30, httpsOnly: true }), "http://a")).toBe(
      "R",
    );
    expect(reason(webAddressRule({ reason: "R", maxBytes: 30, required: "NEEDED" }), " ")).toBe(
      "NEEDED",
    );
  });
});
