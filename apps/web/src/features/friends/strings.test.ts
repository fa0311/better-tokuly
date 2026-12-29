import { CIRCLE_COLORS } from "@tokuly/core/friends";
import enCircles from "@tokuly/i18n/en/circles";
import jaCircles from "@tokuly/i18n/ja/circles";
import { describe, expect, it } from "vitest";

describe("circle colours", () => {
  it("each have a name in both languages", () => {
    for (const { key } of CIRCLE_COLORS) {
      expect(jaCircles.colors).toHaveProperty(key);
      expect(enCircles.colors).toHaveProperty(key);
    }
  });
});
