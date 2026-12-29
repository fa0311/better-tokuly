import { describe, expect, it } from "vitest";
import { recapDays } from "./highlights";

describe("the days of a recap", () => {
  it("are written as each language does", () => {
    const recap = { startDate: "2026-12-01", endDate: "2026-12-31" };
    expect(recapDays(recap, "ja")).toBe("2026/12/1 〜 2026/12/31");
    expect(recapDays(recap, "en-US")).toBe("12/1/2026 – 12/31/2026");
  });
});
