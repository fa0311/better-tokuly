import { describe, expect, it } from "vitest";
import { momentGlyphs, momentSeen, withMomentSeen } from "./moment";

describe("the moment of a day", () => {
  it("is known by its thing and its day", () => {
    const kept = withMomentSeen(null, "a", "2026-12-31");
    expect(momentSeen(kept, "a", "2026-12-31")).toBe(true);
    expect(momentSeen(kept, "a", "2027-12-31")).toBe(false);
    expect(momentSeen(kept, "b", "2026-12-31")).toBe(false);
    expect(momentSeen(null, "a", "2026-12-31")).toBe(false);
  });

  it("keeps the newest, each once", () => {
    let kept = "";
    for (let i = 0; i < 40; i++) kept = withMomentSeen(kept, `id${i}`, "2026-12-31");
    kept = withMomentSeen(kept, "id39", "2026-12-31");
    expect(kept.split(",")).toHaveLength(31);
    expect(momentSeen(kept, "id39", "2026-12-31")).toBe(true);
    expect(momentSeen(kept, "id0", "2026-12-31")).toBe(false);
  });

  it("falls with the thing's own emoji first", () => {
    expect(momentGlyphs("🎪")[0]).toBe("🎪");
    expect(momentGlyphs("")).not.toContain("");
  });
});
