import { describe, expect, it } from "vitest";
import { compareVersions, olderThan, releaseFor, updateFor } from "./app-version";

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

describe("releaseFor", () => {
  const release = (version: string) => ({
    version,
    url: `https://github.com/fa0311/better-tokuly/releases/tag/v${version}`,
    apk: {
      url: `https://github.com/fa0311/better-tokuly/releases/download/v${version}/tokuly-${version}-android.apk`,
      sha256: "0".repeat(64),
      size: 1,
    },
  });

  it("offers an app on a release only a newer release", () => {
    const releases = { stable: release("0.3.0"), prerelease: release("0.4.0-rc.1") };
    expect(releaseFor("0.2.0", releases)?.version).toBe("0.3.0");
    expect(releaseFor("0.3.0", releases)).toBeNull();
    expect(releaseFor("0.3.0", { stable: null, prerelease: release("0.4.0-rc.1") })).toBeNull();
  });

  it("offers an app on a pre-release the newer of a pre-release and a release", () => {
    expect(
      releaseFor("0.3.0-rc.6", { stable: release("0.3.0"), prerelease: release("0.4.0-rc.1") })
        ?.version,
    ).toBe("0.4.0-rc.1");
    expect(
      releaseFor("0.3.0-rc.6", { stable: release("0.3.0"), prerelease: release("0.3.0-rc.8") })
        ?.version,
    ).toBe("0.3.0");
    expect(
      releaseFor("0.3.0-rc.6", { stable: null, prerelease: release("0.3.0-rc.8") })?.version,
    ).toBe("0.3.0-rc.8");
  });

  it("offers nothing to the same, a newer or a development version, or without releases", () => {
    const releases = { stable: release("0.3.0"), prerelease: release("0.4.0-rc.1") };
    expect(releaseFor("0.4.0-rc.1", releases)).toBeNull();
    expect(releaseFor("dev", releases)).toBeNull();
    expect(releaseFor("0.2.0", null)).toBeNull();
  });
});
