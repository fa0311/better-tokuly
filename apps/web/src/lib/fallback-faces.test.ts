import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { FALLBACK_FACES_SCRIPT } from "./fallback-faces";

it("each weight of the fallback typeface has a face for kana and faces for signs, letters and digits", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const ranges = new Map<string, string[]>();
  for (const [face] of css.matchAll(/@font-face \{[^}]*"Tokuly Fallback"[^}]*\}/g)) {
    const weight = /font-weight: ([^;]+);/.exec(face)?.[1] ?? "";
    const range = /unicode-range: ([^;]+);/.exec(face)?.[1] ?? "all";
    ranges.set(weight, [...(ranges.get(weight) ?? []), range]);
  }
  const whole = [
    "all",
    "U+20-2F, U+3A-40, U+5B-60, U+7B-7E, U+A0-BF, U+D7, U+F7",
    "U+41-5A, U+C0-D6, U+D8-DE",
    "U+61-7A, U+DF-F6, U+F8-FF",
    "U+30-39",
  ];
  expect(Object.fromEntries(ranges)).toEqual({ "100 500": whole, "600 800": whole, "900": whole });
});

it("each of those faces is asked for as the page opens, and one the device lacks is no error", async () => {
  const load = vi.fn((_font: string, _text: string) =>
    Promise.reject(new Error("no such typeface")),
  );
  new Function("document", FALLBACK_FACES_SCRIPT)({ fonts: { load } });
  await Promise.resolve();
  expect(load.mock.calls).toEqual(
    [400, 700, 900].map((weight) => [`${weight} 16px "Tokuly Fallback"`, "あAa0 "]),
  );
});
