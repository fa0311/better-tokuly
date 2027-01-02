import { describe, expect, it } from "vitest";
import { coinsRolling, coinValues, formatCoins, parseMemo, timeLeft } from "./format";

describe("formatCoins", () => {
  it("groups digits without rounding large balances", () => {
    expect(formatCoins(12_345n)).toBe("12,345");
    expect(formatCoins(999_999_999n)).toBe("999,999,999");
    expect(formatCoins(12_345_678_901_234_567_890n)).toBe("12,345,678,901,234,567,890");
  });

  it("writes a loss with a minus, and a gain with a plus where it is asked for", () => {
    expect(formatCoins(-12_345n)).toBe("−12,345");
    expect(formatCoins(-5n, true)).toBe("−5");
    expect(formatCoins(5n, true)).toBe("+5");
    expect(formatCoins(0n, true)).toBe("0");
  });

  it("gives a line the number for its plural with the coins as they are written", () => {
    expect(coinValues(1200n)).toEqual({ count: 1200, coins: "1,200" });
  });
});

describe("coinsRolling", () => {
  it("goes from one amount to the other, up or down, the most of it early", () => {
    expect(coinsRolling(1000n, 2000n, 0)).toBe(1000n);
    expect(coinsRolling(1000n, 2000n, 0.5)).toBe(1875n);
    expect(coinsRolling(2000n, 1000n, 0.5)).toBe(1125n);
  });

  it("ends on the very amount, however large", () => {
    expect(coinsRolling(0n, 12_345_678_901_234_567_891n, 1)).toBe(12_345_678_901_234_567_891n);
  });
});

describe("parseMemo", () => {
  it("keeps scalar values as text", () => {
    expect(parseMemo('{"sku":"coins_500","bonus_coins":20,"gift":true,"nested":{"a":1}}')).toEqual({
      sku: "coins_500",
      bonus_coins: "20",
      gift: "true",
    });
  });

  it("is empty for missing or broken memos", () => {
    expect(parseMemo("")).toEqual({});
    expect(parseMemo("{oops")).toEqual({});
    expect(parseMemo("[1,2]")).toEqual({});
  });
});

describe("timeLeft", () => {
  const left = (until: number, now: number) => timeLeft(until, now, "h", "m");

  it("rounds up to the minute and never goes negative", () => {
    expect(left(3 * 3_600_000 + 61_000, 0)).toEqual({ key: "h", values: { hours: 3, minutes: 2 } });
    expect(left(20_000, 0)).toEqual({ key: "m", values: { minutes: 1 } });
    expect(left(0, 5_000)).toEqual({ key: "m", values: { minutes: 0 } });
  });
});
