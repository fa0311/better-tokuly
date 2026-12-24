import { create, notes } from "@tokuly/api";
import * as v from "valibot";
import { describe, expect, it } from "vitest";
import {
  antennaDraft,
  antennaInput,
  antennaNameRule,
  antennaNeedsKeyword,
  antennaUsersRule,
  excludeWordsRule,
  keywordGroupRule,
  keywordGroupsOf,
} from "./rules";

const reason = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("the antenna rules", () => {
  it("take a name of 1–30 characters, its line breaks as spaces", () => {
    expect(reason(antennaNameRule, "ねこ\nの話")).toBeUndefined();
    expect(reason(antennaNameRule, " \u0007 ")).toBe("INVALID_NAME");
    expect(reason(antennaNameRule, "あ".repeat(31))).toBe("INVALID_NAME");
  });

  it("count words as the server folds them: case and width alike, each once", () => {
    // Five words after folding: `Cat` and `ｃａｔ` are the one `cat`.
    expect(reason(keywordGroupRule, "Cat ｃａｔ 映画 アニメ 漫画 音楽")).toBeUndefined();
    expect(reason(keywordGroupRule, "犬 cat")).toBe("INVALID_KEYWORDS");
    expect(reason(keywordGroupRule, "aa bb cc dd ee ff")).toBe("INVALID_KEYWORDS");
    expect(reason(keywordGroupRule, "a".repeat(51))).toBe("INVALID_KEYWORDS");
    // An excluded word may be one character.
    expect(reason(excludeWordsRule, "犬")).toBeUndefined();
    expect(keywordGroupsOf(["  ", "Cat cat"])).toEqual([["cat"]]);
  });

  it("want 1–50 accounts for an antenna of accounts", () => {
    expect(reason(antennaUsersRule, [])).toBe("INVALID_USERS");
    expect(
      reason(
        antennaUsersRule,
        Array.from({ length: 51 }, () => ({})),
      ),
    ).toBe("INVALID_USERS");
  });
});

describe("the antenna form", () => {
  const antenna = create(notes.AntennaSchema, {
    id: "a",
    name: "ライブ",
    keywords: [{ words: ["ライブ", "東京"] }],
    source: notes.AntennaSource.LIST,
    listId: "l",
    users: [{ id: "u" }],
  });

  it("opens with what the antenna has and sends only what its source reads", () => {
    const draft = antennaDraft(antenna);
    expect(draft.groups).toEqual(["ライブ 東京"]);
    expect(antennaInput(draft)).toMatchObject({ listId: "l", userIds: [] });
    expect(antennaInput({ ...draft, source: notes.AntennaSource.USERS })).toMatchObject({
      listId: "",
      userIds: ["u"],
    });
  });

  it("needs a keyword unless a list or accounts narrow the notes", () => {
    const empty = antennaDraft();
    expect(empty.groups).toEqual([""]);
    expect(antennaNeedsKeyword(empty)).toBe(true);
    expect(antennaNeedsKeyword({ ...empty, groups: ["", "ねこ"] })).toBe(false);
    expect(antennaNeedsKeyword({ ...empty, source: notes.AntennaSource.LIST })).toBe(false);
  });
});
