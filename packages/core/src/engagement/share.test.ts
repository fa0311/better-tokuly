import { describe, expect, it } from "vitest";
import { SHARE_SURFACES, shareSurfaces, withSharedLink } from "./share";

describe("shareSurfaces", () => {
  it("offers every place for a public thing, in menu order", () => {
    expect(shareSurfaces("video")).toEqual([...SHARE_SURFACES]);
  });

  it("keeps a plan among people and a story to chat and the link", () => {
    expect(shareSurfaces("plan")).toEqual(["chat", "copy", "system"]);
    expect(shareSurfaces("story")).toEqual(["chat", "copy"]);
  });

  it("does not offer a note into a note, nor a thread into a thread", () => {
    expect(shareSurfaces("note")).not.toContain("note");
    expect(shareSurfaces("thread")).not.toContain("thread");
  });

  it("leaves out what the device cannot do", () => {
    expect(shareSurfaces("video", (surface) => surface !== "system")).toEqual([
      "chat",
      "note",
      "thread",
      "copy",
    ]);
  });
});

describe("withSharedLink", () => {
  const url = "https://tokuly.test/watch/v1";
  it("starts an empty text with the link", () => {
    expect(withSharedLink("", url)).toBe(url);
  });
  it("puts the link under a draft, once", () => {
    expect(withSharedLink("みて！\n", url)).toBe(`みて！\n${url}`);
    expect(withSharedLink(`みて！\n${url}`, url)).toBe(`みて！\n${url}`);
  });
});
