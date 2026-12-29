import { describe, expect, it } from "vitest";
import { linkText } from "./shown";

describe("an address in a note", () => {
  it("is shown whole when it is short and cut when it is long", () => {
    expect(linkText("https://example.com/a")).toBe("example.com/a");
    const cut = linkText(`https://example.com/${"a".repeat(60)}`);
    expect(cut).toHaveLength(37);
    expect(cut.endsWith("…")).toBe(true);
  });
});
