import * as v from "valibot";
import { describe, expect, it } from "vitest";
import {
  addAliases,
  emojiAliasesRule,
  emojiCategoryRule,
  emojiLicenseRule,
  emojiNameInput,
  emojiNameRule,
  emojiPictureRule,
  emojiReasonRule,
  isEmojiName,
} from "./rules";

const refusal = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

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

describe("an emoji's form", () => {
  it("needs a picture and a name", () => {
    expect(refusal(emojiPictureRule, {})).toBe("ASSET_NOT_IMAGE");
    expect(refusal(emojiPictureRule, { url: "blob:x" })).toBeUndefined();
    expect(refusal(emojiNameRule, "")).toBe("NAME_INVALID");
    expect(refusal(emojiLicenseRule, "a".repeat(1025))).toBe("LICENSE_TOO_LONG");
  });

  it("takes search words of 32 characters, 16 at once", () => {
    expect(refusal(emojiAliasesRule, "ねこ cat")).toBeUndefined();
    for (const bad of [
      "",
      "a".repeat(33),
      ":a:",
      Array.from({ length: 17 }, (_, i) => i).join(" "),
    ])
      expect(refusal(emojiAliasesRule, bad), bad).toBe("ALIASES_INVALID");
  });
});

describe("what moderators type", () => {
  it("is a category's name without a slash at its ends", () => {
    for (const ok of ["ねこ", "a/b", "a"])
      expect(refusal(emojiCategoryRule(), ok), ok).toBeUndefined();
    for (const bad of ["", "/a", "a/", "/", "a".repeat(33)])
      expect(refusal(emojiCategoryRule(), bad), bad).toBe("CATEGORY_NAME_INVALID");
    expect(refusal(emojiCategoryRule(false), "")).toBeUndefined();
  });

  it("is a reason for the author", () => {
    expect(refusal(emojiReasonRule, " ")).toBe("REASON_INVALID");
    expect(refusal(emojiReasonRule, "a".repeat(501))).toBe("REASON_INVALID");
  });
});
