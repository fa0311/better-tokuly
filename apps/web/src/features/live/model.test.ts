import { create } from "@bufbuild/protobuf";
import { live } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { fillAlertTemplate, tierStyle } from "./model";

const tier = (level: number, minCoins: bigint, gradientColors: string[] = []) =>
  create(live.GiftTierSchema, { level, minCoins, backgroundColor: "#111111", gradientColors });

describe("gift tiers", () => {
  it("draws the top tier as a gradient", () => {
    expect(tierStyle(tier(12, 1n, ["#ff0000", "#00ff00"])).background).toBe(
      "linear-gradient(100deg, #ff0000, #00ff00)",
    );
    expect(tierStyle(tier(1, 1n)).background).toBe("#111111");
  });
});

describe("alert text", () => {
  it("fills the placeholders", () => {
    expect(
      fillAlertTemplate("{name} が {coins} コイン！ {message} ({count})", {
        name: "ミナ",
        coins: "500",
        message: "がんばれ",
        count: "3",
      }),
    ).toBe("ミナ が 500 コイン！ がんばれ (3)");
  });
});
