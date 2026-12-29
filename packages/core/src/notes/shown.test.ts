import i18next from "i18next";
import { beforeAll, describe, expect, it } from "vitest";
import { linkText, noteAge } from "./shown";

const NOW = new Date(2026, 5, 20, 12).getTime();
const i18n = i18next.createInstance();

beforeAll(() => i18n.init({ lng: "ja", resources: {} }));

describe("when a note was posted", () => {
  it("is a date after a week, with the year once it is another one", () => {
    expect(noteAge(i18n, new Date(2026, 5, 1).getTime(), NOW)).toBe("6月1日");
    expect(noteAge(i18n, new Date(2025, 11, 31).getTime(), NOW)).toBe("2025年12月31日");
  });

  it("is an age until then", () => {
    expect(noteAge(i18n, NOW - 3 * 60_000, NOW)).not.toContain("6月");
  });
});

describe("an address in a note", () => {
  it("is shown whole when it is short and cut when it is long", () => {
    expect(linkText("https://example.com/a")).toBe("example.com/a");
    const cut = linkText(`https://example.com/${"a".repeat(60)}`);
    expect(cut).toHaveLength(37);
    expect(cut.endsWith("…")).toBe(true);
  });
});
