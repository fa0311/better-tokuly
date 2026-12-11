import { describe, expect, it } from "vitest";
import { compareVersions, olderThan, updateFor } from "./app-version";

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

  it("offers an app on a pre-release the newer of both, an app on a release only a release", () => {
    const published = { latest: "0.3.0", prerelease: "0.4.0-rc.1" };
    expect(updateFor("0.3.0-rc.8", published)).toBe("0.4.0-rc.1");
    expect(updateFor("0.3.0-rc.8", { latest: "0.3.1", prerelease: "0.3.0-rc.9" })).toBe("0.3.1");
    expect(updateFor("0.3.0-rc.8", { latest: null, prerelease: "0.3.0-rc.9" })).toBe("0.3.0-rc.9");
    expect(updateFor("0.2.0", published)).toBe("0.3.0");
    expect(updateFor("0.2.0", { latest: null, prerelease: "0.4.0-rc.1" })).toBeNull();
    // A release is never offered a pre-release, even one set by hand as the latest.
    expect(updateFor("0.2.0", { latest: "0.3.0-rc.8" })).toBeNull();
    expect(updateFor("0.3.0", published)).toBeNull();
    expect(updateFor("0.4.0-rc.1", published)).toBeNull();
    expect(updateFor("dev", published)).toBeNull();
  });
});
