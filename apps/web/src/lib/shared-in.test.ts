import { describe, expect, it } from "vitest";
import { handShared, hasShared, sharedText, takeShared } from "./shared-in";

describe("sharedText", () => {
  it("puts the title, the text and the link on a line each", () => {
    expect(sharedText("きょうの空", "みて！", "https://example.test/a")).toBe(
      "きょうの空\nみて！\nhttps://example.test/a",
    );
  });

  it("keeps a part that another already says only once, and leaves out empty ones", () => {
    expect(sharedText("", "https://example.test/a", "https://example.test/a")).toBe(
      "https://example.test/a",
    );
    expect(sharedText("記事", "記事 https://example.test/a", null, undefined)).toBe(
      "記事 https://example.test/a",
    );
    expect(sharedText()).toBe("");
  });
});

describe("handing a share to a composer", () => {
  it("gives it to the place it was handed to, once", () => {
    const shared = { text: "やあ", files: [] };
    handShared("chat:c1", shared);
    expect(hasShared("note")).toBe(false);
    expect(takeShared("chat:c2")).toBeUndefined();
    expect(takeShared("chat:c1")).toBe(shared);
    expect(takeShared("chat:c1")).toBeUndefined();
  });
});
