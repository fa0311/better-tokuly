import { expect, it } from "vitest";
import { compactNumber, formatNumber } from "./index";

it("groups a number the way the language does", () => {
  expect(formatNumber("en", 1234567)).toBe("1,234,567");
  expect(formatNumber("de", 1234567n)).toBe("1.234.567");
  expect(formatNumber("en", 12.345, { decimals: 1 })).toBe("12.3");
});

it("shortens a count from ten thousand on", () => {
  expect(compactNumber("ja", 9999)).toBe("9,999");
  expect(compactNumber("ja", 12_345)).toBe("1.2万");
  expect(compactNumber("en", 12_345n)).toBe("12.3K");
});
