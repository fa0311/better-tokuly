import { create, fromDate, identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { currentStatus, lastTwoEmoji, statusSeconds } from "./status";

describe("ひとこと", () => {
  it("lasts until midnight for today, and a minute at least", () => {
    expect(statusSeconds("today", new Date(2026, 4, 1, 22, 0, 0))).toBe(2 * 3600);
    expect(statusSeconds("today", new Date(2026, 4, 1, 23, 59, 50))).toBe(60);
    expect(statusSeconds("forever")).toBe(0);
  });

  it("keeps the two emoji typed last", () => {
    expect(lastTwoEmoji("🙌👨‍👩‍👧🍚")).toBe("👨‍👩‍👧🍚");
    expect(lastTwoEmoji(" ")).toBe("");
  });

  it("is over once its time is", () => {
    const until = (at: number) =>
      create(identity.MeSchema, { status: { emoji: "🍚", expiresAt: fromDate(new Date(at)) } });
    expect(currentStatus(until(2_000), 1_000)?.emoji).toBe("🍚");
    expect(currentStatus(until(1_000), 1_000)).toBeUndefined();
    expect(currentStatus(create(identity.MeSchema, { status: {} }))).toBeUndefined();
  });
});
