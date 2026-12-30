import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("each weight of the fallback typeface has a face for kana and faces for letters and digits", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const ranges = new Map<string, string[]>();
  for (const [face] of css.matchAll(/@font-face \{[^}]*"Tokuly Fallback"[^}]*\}/g)) {
    const weight = /font-weight: ([^;]+);/.exec(face)?.[1] ?? "";
    const range = /unicode-range: ([^;]+);/.exec(face)?.[1] ?? "all";
    ranges.set(weight, [...(ranges.get(weight) ?? []), range]);
  }
  const whole = ["all", "U+20-2F, U+3A-7E", "U+30-39"];
  expect(Object.fromEntries(ranges)).toEqual({ "100 500": whole, "600 800": whole, "900": whole });
});
