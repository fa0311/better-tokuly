import { type geo, search } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { idleSuggestions, type TypedSectionId, typedSuggestions } from "./suggestions";

const K = search.SearchKind;
const completion = (query: string, source: search.CompletionSource, recentSearchId = "") =>
  ({ query, source, recentSearchId }) as search.Completion;
const hit = (kind: search.SearchKind, id: string, title: string) =>
  ({ kind, id, title }) as search.SearchHit;
const recent = (id: string, query: string) => ({ id, query }) as search.RecentSearch;
const trend = (query: string, rank: number) => ({ query, rank }) as search.TrendingQuery;
const near = (id: string, name: string) => ({ place: { id, name }, name }) as geo.PlaceSearchResult;

const nothing = { completions: [], hits: [] };
const ids = (sections: ReturnType<typeof typedSuggestions>, id: TypedSectionId) =>
  sections.find((section) => section.id === id)?.items.map((item) => item.id);

describe("suggestions while typing", () => {
  it("puts each answer in the section of its kind", () => {
    const list = typedSuggestions({
      text: " さく ",
      app: [{ id: "/stamps" }],
      response: {
        completions: [
          completion("さくら", search.CompletionSource.RECENT, "r1"),
          completion("さくらんぼ", search.CompletionSource.POPULAR),
        ],
        hits: [
          hit(K.HASHTAG, "h1", "#さくら"),
          hit(K.USER, "u1", "さくら"),
          hit(K.COMMUNITY, "g1", "さくら会"),
          hit(K.PLACE, "p1", "さくら公園"),
        ],
      },
    });
    expect(list.map((section) => section.id)).toEqual([
      "app",
      "people",
      "places",
      "communities",
      "posts",
      "search",
    ]);
    expect(ids(list, "app")).toEqual(["app:/stamps"]);
    expect(ids(list, "people")).toEqual([`hit:${K.USER}:u1`]);
    expect(ids(list, "places")).toEqual([`hit:${K.PLACE}:p1`]);
    expect(ids(list, "communities")).toEqual([`hit:${K.COMMUNITY}:g1`]);
    expect(ids(list, "posts")).toEqual([`hit:${K.HASHTAG}:h1`]);
    expect(list.at(-1)?.items).toMatchObject([
      { type: "search", query: "さく" },
      { type: "query", query: "さくら", source: "recent", recentId: "r1" },
      { type: "query", query: "さくらんぼ", source: "popular", recentId: undefined },
    ]);
  });

  it("keeps every section and its room whatever the server answers", () => {
    const rooms = (response: Parameters<typeof typedSuggestions>[0]["response"]) =>
      typedSuggestions({ text: "カフェ", response }).map(({ id, room }) => [id, room]);
    const many = Array.from({ length: 10 }, (_, index) => hit(K.USER, `u${index}`, "カフェ"));
    expect(rooms(nothing)).toEqual(rooms(undefined));
    expect(rooms({ completions: [], hits: many })).toEqual(rooms(undefined));
    for (const section of typedSuggestions({
      text: "カフェ",
      response: { completions: [], hits: many },
    }))
      expect(section.items.length).toBeLessThanOrEqual(section.room ?? 0);
  });

  it("offers the search for the text and the app's own before the server has answered", () => {
    const list = typedSuggestions({ text: "カフェ", app: [{ id: "a" }], response: undefined });
    expect(ids(list, "search")).toEqual(["search"]);
    expect(ids(list, "app")).toEqual(["app:a"]);
    // "Nothing" is only said once it is known.
    expect(list.filter((section) => section.pending).map((section) => section.id)).toEqual([
      "people",
      "places",
      "communities",
      "posts",
      "search",
    ]);
  });

  it("shows only the section of the kind that is asked for", () => {
    const list = typedSuggestions({ text: "a", response: nothing, kind: K.CHANNEL });
    expect(list.map((section) => section.id)).toEqual(["app", "people", "search"]);
  });

  it("lists a place once, and waits for both answers before it shows any", () => {
    const response = {
      completions: [],
      hits: [hit(K.PLACE, "p1", "公園"), hit(K.PLACE, "p2", "公園前")],
    };
    const waiting = typedSuggestions({ text: "公園", response, nearby: "pending" });
    expect(waiting.find((section) => section.id === "places")).toMatchObject({
      items: [],
      pending: true,
    });
    const nearby = [near("p1", "公園"), { name: "知らない公園" } as geo.PlaceSearchResult];
    expect(ids(typedSuggestions({ text: "公園", response, nearby }), "places")).toEqual([
      "place:p1",
      `hit:${K.PLACE}:p2`,
    ]);
  });

  it("offers nothing for blank input", () => {
    expect(typedSuggestions({ text: "   ", response: nothing })).toEqual([]);
  });
});

describe("suggestions before typing", () => {
  it("shows recent searches, then trends that are not among them", () => {
    const { recent: mine, trending } = idleSuggestions(
      [recent("r1", "カフェ"), recent("r2", "さくら")],
      [trend("カフェ", 1), trend("文化祭", 2), trend("テスト", 3)],
    );
    expect(mine.items).toMatchObject([
      { query: "カフェ", recentId: "r1" },
      { query: "さくら", recentId: "r2" },
    ]);
    expect(trending.items).toMatchObject([
      { query: "文化祭", rank: 2 },
      { query: "テスト", rank: 3 },
    ]);
  });

  it("keeps the lists short", () => {
    const recents = Array.from({ length: 12 }, (_, index) => recent(`r${index}`, `q${index}`));
    const trends = Array.from({ length: 12 }, (_, index) => trend(`t${index}`, index + 1));
    const list = idleSuggestions(recents, trends, { recent: 3, trending: 2 });
    expect(list.recent.items).toHaveLength(3);
    expect(list.trending.items).toHaveLength(2);
  });
});
