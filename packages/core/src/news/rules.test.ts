import * as v from "valibot";
import { describe, expect, it } from "vitest";
import {
  articleAddressRule,
  articleIdFrom,
  feedUrlRule,
  parseTags,
  sourceLanguageRule,
  sourceNameRule,
  sourceSiteUrlRule,
  sourceTagsRule,
} from "./rules";

const refusal = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("what staff type", () => {
  it("default tags: commas, 読点 or spaces, '#' optional, no repeats, up to 10", () => {
    expect(parseTags("tech, #ゲーム、 Tech　音楽")).toEqual(["tech", "ゲーム", "音楽"]);
    expect(parseTags("  ")).toEqual([]);
    expect(refusal(sourceTagsRule, "1 2 3 4 5 6 7 8 9 10 10")).toBeUndefined();
    expect(refusal(sourceTagsRule, "1 2 3 4 5 6 7 8 9 10 11")).toBe("TOO_MANY_TAGS");
  });

  it("an article's ID, bare or inside the address of its page", () => {
    const id = "01a200cd-8ef4-753d-aefe-1ea2d6c2fbdd";
    expect(articleIdFrom(id)).toBe(id);
    expect(articleIdFrom(`https://tokuly.example/news/${id}?from=share`)).toBe(id);
    expect(articleIdFrom(`/news/articles/${id.toUpperCase()}`)).toBe(id);
    expect(articleIdFrom("/news/sources")).toBeUndefined();
    expect(refusal(articleAddressRule, id)).toBeUndefined();
    expect(refusal(articleAddressRule, "/news/sources")).toBe("ARTICLE_ADDRESS_INVALID");
  });
});

describe("a news source", () => {
  it("has a feed's address, and a site's if the feed does not say", () => {
    expect(refusal(feedUrlRule, " https://news.example/rss.xml ")).toBeUndefined();
    for (const bad of ["", "not a url", "/feed.xml", "ftp://news.example/rss"])
      expect(refusal(feedUrlRule, bad), bad).toBe("INVALID_FEED_URL");
    expect(refusal(sourceSiteUrlRule, "")).toBeUndefined();
    expect(refusal(sourceSiteUrlRule, "news.example")).toBe("INVALID_SITE_URL");
  });

  it("has a name and a language the server takes", () => {
    expect(refusal(sourceNameRule, "")).toBeUndefined();
    expect(refusal(sourceNameRule, "あ".repeat(101))).toBe("INVALID_NAME");
    for (const ok of ["", "ja", " EN-US ", "zh-Hant-TW", "ja_JP", "es-419"])
      expect(refusal(sourceLanguageRule, ok), ok).toBeUndefined();
    for (const bad of ["j", "japanese", "ja-", "日本語"])
      expect(refusal(sourceLanguageRule, bad), bad).toBe("INVALID_LANGUAGE");
  });
});
