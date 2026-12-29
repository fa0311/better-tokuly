import { describe, expect, it } from "vitest";
import { formatUntil } from "./index";

describe("formatUntil", () => {
  const now = new Date(2026, 10, 22, 9, 0).getTime();

  it("is the time of day when it ends today", () => {
    expect(formatUntil(new Date(2026, 10, 22, 15, 30).getTime(), now, "ja")).toBe("15:30");
    expect(formatUntil(new Date(2026, 10, 22, 15, 30).getTime(), now, "en")).toBe("03:30 PM");
  });

  it("names the day when it ends on another one, a few hours away too", () => {
    expect(formatUntil(new Date(2026, 10, 23, 0, 30).getTime(), now, "ja")).toBe("11月23日 00:30");
    expect(formatUntil(new Date(2026, 10, 23, 15, 30).getTime(), now, "en")).toBe(
      "Nov 23, 03:30 PM",
    );
  });
});
