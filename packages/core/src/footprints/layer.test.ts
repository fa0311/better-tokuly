import { resources } from "@tokuly/i18n/native";
import { createInstance } from "i18next";
import { expect, it } from "vitest";
import { type FogNote, fogLine } from "./layer";

const NOTES: FogNote[] = ["gone", "withheld", "loading", "truncated", "empty", "shown"];

it.each(["ja", "en"] as const)("everything the bar says of a fog has words in %s", async (lng) => {
  const i18n = createInstance();
  await i18n.init({ lng, resources, interpolation: { escapeValue: false } });
  for (const note of NOTES) {
    const line = fogLine(i18n, note, { count: 2, name: "Aoi", failed: "" }) ?? "";
    expect(line).not.toBe("");
    // A key that has no words is said as itself.
    expect(line).not.toMatch(/^[a-z]+\.\w+$/i);
  }
  expect(fogLine(i18n, "failed", { count: 0, failed: "No connection" })).toBe("No connection");
  expect(fogLine(i18n, "offline", { count: 0, failed: "" })).toBeUndefined();
});
