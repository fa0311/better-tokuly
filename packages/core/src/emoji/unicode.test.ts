import enEmojis from "emojibase-data/en/data.json";
import enMessages from "emojibase-data/en/messages.json";
import github from "emojibase-data/en/shortcodes/github.json";
import jaEmojis from "emojibase-data/ja/data.json";
import jaMessages from "emojibase-data/ja/messages.json";
import { describe, expect, it, vi } from "vitest";
import { searchEmoji, suggestsEmoji } from "./search";
import { type UnicodeTable, UnicodeTables, unicodeTable } from "./unicode";

const ja = unicodeTable(jaEmojis, jaMessages, github);
const en = unicodeTable(enEmojis, enMessages, github);

describe("unicodeTable", () => {
  it("offers every emoji once, in CLDR's groups named in the shown language, without skin-tone parts", () => {
    expect(ja.all.length).toBeGreaterThan(1800);
    expect(new Set(ja.all.map((entry) => entry.emoji)).size).toBe(ja.all.length);
    expect(ja.groups.map((group) => group.name)).toContain("動物と自然");
    expect(en.groups.map((group) => group.name)).toContain("animals & nature");
    expect(ja.groups.map((group) => group.key)).not.toContain("component");
    expect(ja.all.some((entry) => entry.emoji === "🇯🇵")).toBe(true);
    for (const group of ja.groups) expect(group.icon).toBe(group.emoji[0]?.emoji);
  });

  it("leaves out emoji newer than most fonts draw", () => {
    // 🍋‍🟩 is Emoji 15.1; 🫜 (root vegetable) is Emoji 16.
    expect(ja.all.some((entry) => entry.emoji === "🍋‍🟩")).toBe(true);
    expect(ja.all.some((entry) => entry.emoji === "🫜")).toBe(false);
  });

  it("names each emoji in the shown language", () => {
    expect(ja.all.find((entry) => entry.emoji === "🍣")?.name).toBe("すし");
    expect(en.all.find((entry) => entry.emoji === "🍣")?.name).toBe("sushi");
  });
});

describe("searchEmoji over CLDR's words", () => {
  it("finds emoji by the words people use, in Japanese and English, and by shortcode", () => {
    expect(searchEmoji("ねこ", [], ja.all)[0]?.emoji).toBe("🐱");
    expect(searchEmoji("すし", [], ja.all)[0]?.emoji).toBe("🍣");
    expect(searchEmoji("sushi", [], en.all)[0]?.emoji).toBe("🍣");
    expect(searchEmoji("thumbsup", [], ja.all)[0]?.emoji).toBe("👍");
  });
});

it("reads a language's table once, and again after it could not be read", async () => {
  const load = vi.fn<(language: "ja" | "en") => Promise<UnicodeTable>>();
  load.mockRejectedValueOnce(new Error("offline")).mockResolvedValue(ja);
  const tables = new UnicodeTables(load);
  await expect(tables.get("ja")).rejects.toThrow("offline");
  expect(tables.held("ja")).toBeUndefined();
  await Promise.all([tables.get("ja"), tables.get("ja")]);
  expect(tables.held("ja")).toBe(ja);
  expect(load).toHaveBeenCalledTimes(2);
});

it("suggests for a word: one kana, but not one Latin letter", () => {
  expect(["n", " ", "ne", "ね", "猫"].map(suggestsEmoji)).toEqual([false, false, true, true, true]);
});
