import { describe, expect, it } from "vitest";
import { inComposerOrder, leftToSay } from "./composer";
import { changed, completed, inserted, lettersOf, textOf, typingAt } from "./typing";

const handles = { mentions: "handles" } as const;
const names = { mentions: "names" } as const;
const at = (text: string, completes: Parameters<typeof typingAt>[2]) =>
  typingAt(text, text.length, completes);

describe("changed", () => {
  const change = (before: string, after: string) => {
    const was = lettersOf(before);
    const { letters, added, removed } = changed(was, after);
    expect(textOf(letters)).toBe(after);
    return [textOf(removed), textOf(added), letters.filter((one) => was.includes(one)).length];
  };

  it("finds what was typed and what was taken away, and keeps the letters around it", () => {
    expect(change("こんにちは", "こんにちはな")).toEqual(["", "な", 5]);
    expect(change("こんにちは", "ねえこんにちは")).toEqual(["", "ねえ", 5]);
    expect(change("こんにちは", "こんにち")).toEqual(["は", "", 4]);
    expect(change("きょうは", "今日は")).toEqual(["きょう", "今日", 1]);
    expect(change("aa", "aaa")).toEqual(["", "a", 2]);
    expect(change("ab", "ab")).toEqual(["", "", 2]);
    expect(change("", "な")).toEqual(["", "な", 0]);
    expect(change("な", "")).toEqual(["な", "", 0]);
  });

  it("knows where one stands after it", () => {
    expect(changed(lettersOf("a😀b"), "a😀cb").caret).toBe(4);
    expect(changed(lettersOf("abc"), "ac").caret).toBe(1);
  });

  it("takes an emoji whole", () => {
    expect(change("😀", "😁😀")).toEqual(["", "😁", 1]);
    expect(change("😀", "😁")).toEqual(["😀", "😁", 0]);
  });
});

describe("typingAt a command", () => {
  const commands = { commands: true } as const;
  const command = (query: string) => ({ kind: "command", query, start: 0 });

  it("finds it at the start of the text, also while the rest is typed", () => {
    expect(at("/", commands)).toEqual(command(""));
    expect(at("/wari", commands)).toEqual(command("wari"));
    expect(at("／ｗａｒｉ", commands)).toEqual(command("wari"));
    expect(at("/warikan 3000", commands)).toEqual(command("warikan"));
    expect(typingAt("/warikan", 3, commands)).toEqual(command("warikan"));
  });

  it("finds none anywhere else, nor where the place takes none", () => {
    for (const text of ["", " /wari", "ねえ /wari", "1/2", "/わりかん", "/a/b", "https://a"])
      expect(at(text, commands), text).toBeNull();
    expect(typingAt("/wari", 0, commands)).toBeNull();
    expect(at("/wari", handles)).toBeNull();
  });

  it("leaves a name typed after it to the mentions", () => {
    expect(at("/warikan @ao", { ...handles, ...commands })).toEqual({
      kind: "mention",
      query: "ao",
      start: 9,
    });
  });
});

describe("typingAt", () => {
  it("finds the handle being typed, also right behind Japanese", () => {
    expect(at("こんにちは @ao", handles)).toEqual({ kind: "mention", query: "ao", start: 6 });
    expect(at("ねえ@ao", handles)).toEqual({ kind: "mention", query: "ao", start: 2 });
    expect(at("（@", handles)).toEqual({ kind: "mention", query: "", start: 1 });
    expect(typingAt("@ao だよ", 3, handles)).toEqual({ kind: "mention", query: "ao", start: 0 });
  });

  it("reads the full-width letters of a Japanese keyboard as the half-width ones", () => {
    expect(at("＠", handles)).toEqual({ kind: "mention", query: "", start: 0 });
    expect(at("ねえ＠ａｏ", handles)).toEqual({ kind: "mention", query: "ao", start: 2 });
    expect(at("ねえ＠きら", names)).toEqual({ kind: "mention", query: "きら", start: 2 });
    expect(at("mail＠ao", handles)).toBeNull();
  });

  it("finds nothing in an address, behind a finished one, or where the place takes none", () => {
    for (const text of ["mail@ao", "a.b@ao", "@@ao", "@aoi おはよ", ""])
      expect(at(text, handles)).toBeNull();
    expect(at("@ao", {})).toBeNull();
    expect(at("@ao", { tags: true })).toBeNull();
  });

  it("finds a member's name in an anonymous group", () => {
    expect(at("ねえ@きら", names)).toEqual({ kind: "mention", query: "きら", start: 2 });
    expect(at("@きら ね", names)).toBeNull();
    expect(at("a@b", names)).toBeNull();
    expect(at("ねえ", names)).toBeNull();
  });

  it("finds a tag at the start of a word", () => {
    expect(at("今日の #カラ", { tags: true })).toEqual({ kind: "tag", query: "カラ", start: 4 });
    expect(at("＃", { tags: true })).toEqual({ kind: "tag", query: "", start: 0 });
    expect(at("C#", { tags: true })).toBeNull();
    expect(at("#a", handles)).toBeNull();
  });
});

describe("what is put into the text", () => {
  it("completes what was being typed, with one space behind", () => {
    expect(completed("ねえ @ao", 3, 6, "@aoi")).toEqual({ text: "ねえ @aoi ", caret: 8 });
    expect(completed("@ao だよ", 0, 3, "@aoi")).toEqual({ text: "@aoi だよ", caret: 5 });
  });

  it("puts an emoji at the selection, a custom one between spaces", () => {
    expect(inserted("ab", 1, 1, "🎉")).toEqual({ text: "a🎉b", caret: 3 });
    expect(inserted("abc", 1, 2, "🎉")).toEqual({ text: "a🎉c", caret: 3 });
    expect(inserted("やった", 3, 3, ":yay:")).toEqual({ text: "やった :yay: ", caret: 10 });
    expect(inserted("", 0, 0, ":yay:")).toEqual({ text: ":yay: ", caret: 6 });
  });
});

describe("the composer", () => {
  it("lists what a room takes in one order, what other features bring last", () => {
    const keys = ["event", "pov", "place", "photo"].map((key) => ({ key }));
    expect(inComposerOrder(keys).map(({ key }) => key)).toEqual(["photo", "place", "pov", "event"]);
  });

  it("says what is left only near the end", () => {
    expect(leftToSay(10, 2000)).toBeUndefined();
    expect(leftToSay(1900, 2000)).toBe(100);
    expect(leftToSay(100, 200)).toBeUndefined();
    expect(leftToSay(170, 200)).toBe(30);
    expect(leftToSay(210, 200)).toBe(-10);
  });
});
