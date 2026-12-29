import { describe, expect, it } from "vitest";
import { formatMoney, minorDigits } from "./money";

describe("money", () => {
  it("knows how many decimals a currency has", () => {
    expect(minorDigits("JPY")).toBe(0);
    expect(minorDigits("USD")).toBe(2);
  });

  it("is written from minor units in the currency's own precision", () => {
    expect(formatMoney(1000n, "JPY", "en")).toBe("¥1,000");
    expect(formatMoney(499n, "USD", "en")).toBe("$4.99");
  });

  it("is written as on a receipt where friends split a bill", () => {
    expect(formatMoney(1200n, "JPY", "ja")).not.toBe("1,200円");
    expect(formatMoney(1200n, "JPY", "ja", { receipt: true })).toBe("1,200円");
    expect(formatMoney(1200n, "TWD", "en", { receipt: true })).toBe("$12.00");
  });

  it("keeps the code of something that is not a currency", () => {
    expect(formatMoney(1200n, "coins!", "en")).toBe("12.00 coins!");
  });
});
