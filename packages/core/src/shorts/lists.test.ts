import { create, shorts } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { listKey, loadListPage, pageOf, type ShortClients, slidesOf } from "./lists";

const short = (id: string) => create(shorts.ShortSchema, { id });

function clients(calls: string[]): ShortClients {
  const answer = (name: string, response: unknown) => async (request: unknown) => {
    calls.push(`${name} ${JSON.stringify(request)}`);
    return response;
  };
  return {
    feed: () =>
      ({
        getForYouFeed: answer("forYou", {
          items: [{ short: short("a"), repeat: true }, {}],
          page: { nextCursor: "n" },
        }),
      }) as never,
    discovery: () =>
      ({
        listHashtagShorts: answer("hashtag", { shorts: [short("b")], page: { nextCursor: "" } }),
      }) as never,
    shorts: () => ({}) as never,
  };
}

describe("shorts lists", () => {
  const page = (param: string, ...ids: string[]) => ({
    param,
    entries: ids.map((id) => ({ short: short(id) })),
  });
  const shown = (pages: ReturnType<typeof slidesOf>) =>
    pages.map(({ slides }) => slides.map(({ entry }) => entry.short.id).join(""));
  const keys = (pages: ReturnType<typeof slidesOf>) =>
    pages.flatMap(({ slides }) => slides.map(({ key }) => key));

  it("leads a feed with the opened short, without the feed's own first showing of it", () => {
    const pages = [page("", "a", "b"), page("2", "a", "b")];
    const led = (id: string) => slidesOf(pages, { short: short(id), own: pageOf(pages, id) });
    expect(shown(led("b"))).toEqual(["ba", "ab"]);
    expect(shown(led("c"))).toEqual(["cab", "ab"]);
    // It plays before the feed behind it is there.
    expect(shown(slidesOf([], { short: short("c") }))).toEqual(["c"]);
  });

  it("gives a slide a key that pages coming and going do not change", () => {
    const pages = [page("", "a", "b"), page("2", "a", "a"), page("4", "b", "a")];
    const all = keys(slidesOf(pages));
    expect(new Set(all).size).toBe(all.length);
    expect(keys(slidesOf(pages.slice(1)))).toEqual(all.slice(2));
    // The showing that was left out stays out when the pages before it are gone, and no other goes for it.
    const lead = { short: short("b"), own: "" };
    expect(keys(slidesOf(pages.slice(1), lead))).toEqual(keys(slidesOf(pages, lead)).slice(2));
  });

  it("reads the for-you feed ten at a time and keeps what it says about each short", async () => {
    const calls: string[] = [];
    const page = await loadListPage(clients(calls), { kind: "forYou" }, "c1");
    expect(calls).toEqual(['forYou {"page":{"limit":10,"cursor":"c1"}}']);
    // An item without a short (gone meanwhile) is left out.
    expect(page.entries.map((entry) => [entry.short.id, entry.repeat])).toEqual([["a", true]]);
    expect(page.page?.nextCursor).toBe("n");
  });

  it("reads a hashtag page as a grid, in the order asked for", async () => {
    const calls: string[] = [];
    const page = await loadListPage(clients(calls), { kind: "hashtag", key: "dance" }, "", {
      sort: shorts.HashtagSort.RECENT,
    });
    expect(calls).toEqual(['hashtag {"tag":"dance","sort":2,"page":{"limit":24,"cursor":""}}']);
    expect(page.entries.map((entry) => entry.short.id)).toEqual(["b"]);
  });

  it("keys a link with the for-you feed it plays on into, and a grid as a list", () => {
    expect(listKey({ kind: "link" })).toEqual(listKey({ kind: "forYou" }));
    expect(listKey({ kind: "hashtag", key: "dance" })).toEqual([
      "shorts",
      "list",
      "hashtag",
      "dance",
      0,
      false,
    ]);
  });
});
