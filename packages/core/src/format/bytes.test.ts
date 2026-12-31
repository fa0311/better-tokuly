import { describe, expect, it } from "vitest";
import { byteSize } from "./bytes";

describe("byteSize", () => {
  it("says a size in decimal units with three significant digits", () => {
    expect(byteSize(820)).toBe("820\u00a0B");
    expect(byteSize(12_400)).toBe("12.4\u00a0kB");
    expect(byteSize(3_400_000)).toBe("3.4\u00a0MB");
    expect(byteSize(120_400_000)).toBe("120\u00a0MB");
    expect(byteSize(1_200_000_000)).toBe("1.2\u00a0GB");
    expect(byteSize(0)).toBe("0\u00a0B");
  });

  it("takes the API's bigints and writes the number the language's way", () => {
    expect(byteSize(5_000_000_000_000n)).toBe("5\u00a0TB");
    expect(byteSize(12_340_000, "de")).toBe("12,3\u00a0MB");
  });
});
