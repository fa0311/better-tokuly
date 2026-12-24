import { describe, expect, it } from "vitest";
import { hasEnded } from "./ended";

describe("a notification with an end", () => {
  it("has ended once its time is over, however the push wrote it", () => {
    expect(hasEnded({ shown_until: 100 }, 99_999)).toBe(false);
    expect(hasEnded({ shown_until: 100 }, 100_000)).toBe(true);
    expect(hasEnded({ shown_until: "100" }, 100_000)).toBe(true);
  });

  it("never ends when its push named no end", () => {
    for (const data of [undefined, null, {}, { shown_until: "" }, { shown_until: "soon" }])
      expect(hasEnded(data, 1e15)).toBe(false);
  });
});
