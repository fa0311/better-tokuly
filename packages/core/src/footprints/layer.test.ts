import { resources } from "@tokuly/i18n/native";
import { createInstance } from "i18next";
import { describe, expect, it } from "vitest";
import { type FogNote, fogLine, layerFailure, NO_FAILURE } from "./layer";

const NOTES: FogNote[] = ["gone", "withheld", "loading", "truncated", "empty", "shown"];

it.each(["ja", "en"] as const)("everything the bar says of a fog has words in %s", async (lng) => {
  const i18n = createInstance();
  await i18n.init({ lng, resources, interpolation: { escapeValue: false } });
  for (const note of NOTES) {
    const line = fogLine(i18n, note, { count: 2, name: "Aoi" }) ?? "";
    expect(line).not.toBe("");
    // A key that has no words is said as itself.
    expect(line).not.toMatch(/^[a-z]+\.\w+$/i);
  }
  expect(fogLine(i18n, "failed", { count: 0, failed: "No connection" })).toBe("No connection");
  expect(fogLine(i18n, "offline", { count: 0 })).toBeUndefined();
});

describe("the failure the bar speaks of", () => {
  const no = new Error("no");
  const read = { error: null as unknown, isPending: false, isPlaceholderData: false };
  const failed = layerFailure(NO_FAILURE, { ...read, error: no }, "me");

  it("stands while the map asks for the part it moved on to, until that has its answer", () => {
    expect(failed).toEqual({ of: "me", error: no });
    expect(layerFailure(failed, { ...read, isPending: true }, "me")).toBe(failed);
    expect(layerFailure(failed, { ...read, isPlaceholderData: true }, "me")).toBe(failed);
    expect(layerFailure(failed, read, "me")).toEqual({ of: "me", error: null });
  });

  it("is not said of somebody else's footprints", () => {
    expect(layerFailure(failed, { ...read, isPending: true }, "you")).toEqual({
      of: "you",
      error: null,
    });
  });
});
