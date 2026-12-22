import { describe, expect, it } from "vitest";
import { addAliases, emojiNameInput, isEmojiName } from "./rules";

describe("the name of an emoji", () => {
  it("is two to 32 lowercase letters, digits and underscores, with a letter or digit in it", () => {
    for (const name of ["ok", "neko_love", "_a", "a".repeat(32)])
      expect(isEmojiName(name)).toBe(true);
    for (const name of ["", "a", "__", "Neko", "ne-ko", "ねこ", "a".repeat(33)])
      expect(isEmojiName(name)).toBe(false);
  });

  it("is tidied while typing", () => {
    expect(emojiNameInput("Neko  Love-2")).toBe("neko_love_2");
  });
});

describe("search words", () => {
  it("are split at spaces and commas and kept once, up to the limit", () => {
    expect(addAliases(["ねこ"], "Cat, ねこ、meow", 16)).toEqual(["ねこ", "cat", "meow"]);
    expect(addAliases(["a", "b"], "c d", 3)).toEqual(["a", "b", "c"]);
    expect(addAliases(["a"], "  ", 3)).toEqual(["a"]);
  });
});
