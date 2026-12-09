import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { FIRST_RUN_STEPS, firstRunKey, firstRunSchema, nextFirstRunStep } from "./first-run";

describe("first run", () => {
  it("walks the steps in order and ends after the last", () => {
    expect(FIRST_RUN_STEPS.map(nextFirstRunStep)).toEqual([
      "location",
      "notifications",
      "friends",
      null,
    ]);
  });

  it("keeps one entry per account", () => {
    expect(firstRunKey("u1")).toBe("tokuly.firstRun.u1");
  });

  it("reads back only a known step", () => {
    expect(v.safeParse(firstRunSchema, { step: "location" }).success).toBe(true);
    expect(v.safeParse(firstRunSchema, { step: "camera" }).success).toBe(false);
  });
});
