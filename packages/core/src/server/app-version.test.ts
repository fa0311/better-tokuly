import { describe, expect, it } from "vitest";
import { compareVersions, olderThan } from "./app-version";

describe("app versions", () => {
  it("orders releases and pre-releases as Semantic Versioning does", () => {
    const ordered = ["0.2.9", "0.3.0-rc.2", "0.3.0-rc.8", "0.3.0-rc.10", "0.3.0", "0.3.1", "1.0.0"];
    for (let i = 1; i < ordered.length; i++) {
      expect(compareVersions(ordered[i - 1] ?? "", ordered[i] ?? "")).toBeLessThan(0);
      expect(compareVersions(ordered[i] ?? "", ordered[i - 1] ?? "")).toBeGreaterThan(0);
    }
    expect(compareVersions("v0.3.0", "0.3.0")).toBe(0);
  });

  it("is never behind without a target or with something that is not a version", () => {
    expect(olderThan("0.2.0", null)).toBe(false);
    expect(olderThan("dev", "0.3.0")).toBe(false);
    expect(olderThan("0.2.0", "0.3.0")).toBe(true);
    expect(olderThan("0.3.0", "0.3.0-rc.8")).toBe(false);
  });
});
