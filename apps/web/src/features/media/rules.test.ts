import { describe, expect, it } from "vitest";
import { acceptOf, admits, type MediaRules, toolsFor } from "./rules";

const file = (name: string, type: string) => new File(["x"], name, { type });

describe("the rules of a surface", () => {
  it("offers the kinds, or the formats the server takes", () => {
    expect(acceptOf({ kinds: ["image", "video"] })).toBe("image/*,video/*");
    expect(acceptOf({ kinds: ["video"], types: ["video/*", ".mkv"] })).toBe("video/*,.mkv");
  });

  it("admits only what the surface takes", () => {
    const photos: MediaRules = { kinds: ["image"], max: 1 };
    expect(admits(photos, file("a.png", "image/png"))).toBe(true);
    expect(admits(photos, file("a.mp4", "video/mp4"))).toBe(false);
    expect(admits(photos, file("a.pdf", "application/pdf"))).toBe(false);
    expect(admits({ ...photos, files: true }, file("a.pdf", "application/pdf"))).toBe(true);
  });

  it("narrows to the formats, by type or by extension", () => {
    const still: MediaRules = { kinds: ["image"], types: ["image/png", "image/jpeg"], max: 1 };
    expect(admits(still, file("a.png", "image/png"))).toBe(true);
    expect(admits(still, file("a.avif", "image/avif"))).toBe(false);
    const video: MediaRules = { kinds: ["video"], types: ["video/*", ".mkv"], max: 1 };
    expect(admits(video, file("a.MKV", ""))).toBe(true);
    expect(admits(video, file("a.webm", "video/webm"))).toBe(true);
    expect(admits(video, file("a.png", "image/png"))).toBe(false);
  });

  it("gives pictures crop and cut-out and videos trim, except what cannot be drawn", () => {
    const rules: MediaRules = { kinds: ["image", "video"], max: 4 };
    expect(toolsFor(rules, file("a.png", "image/png"))).toEqual(["crop", "cutout"]);
    expect(toolsFor(rules, file("a.gif", "image/gif"))).toEqual([]);
    expect(toolsFor(rules, file("a.mp4", "video/mp4"))).toEqual(["trim"]);
    expect(toolsFor({ ...rules, tools: [] }, file("a.png", "image/png"))).toEqual([]);
  });
});
