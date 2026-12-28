import { describe, expect, it } from "vitest";
import { aloneInIt, type Place, rankMark, shownPlaces } from "./index";

const people = (count: number, me = 0): Place[] =>
  Array.from({ length: count }, (_, index) => ({ rank: index + 1, me: index + 1 === me }));
const ranks = (shown: ReturnType<typeof shownPlaces>) =>
  shown.places.map(({ place, apart }) => (apart ? `⋯${place.rank}` : String(place.rank)));

describe("a ranking", () => {
  it("shows everybody while they are few", () => {
    const shown = shownPlaces(people(4, 2), undefined, false);
    expect(ranks(shown)).toEqual(["1", "2", "3", "4"]);
    expect(shown.more).toBe(0);
  });

  it("keeps the reader's own place with the first ten", () => {
    const far = shownPlaces(people(40, 33), undefined, false);
    expect(ranks(far).slice(-2)).toEqual(["10", "⋯33"]);
    expect(far.more).toBe(29);
    const next = shownPlaces(people(14, 11), undefined, false);
    expect(ranks(next).slice(-2)).toEqual(["10", "11"]);
    expect(next.more).toBe(3);
    const all = shownPlaces(people(40, 33), undefined, true);
    expect(all.places).toHaveLength(40);
    expect(all.places.some(({ apart }) => apart)).toBe(false);
    expect(all.more).toBe(0);
  });

  it("puts the reader below when they are not in the list", () => {
    const mine = { rank: 120, me: true, user: { id: "me" } } as Place;
    expect(ranks(shownPlaces(people(3), mine, false))).toEqual(["1", "2", "3", "⋯120"]);
    expect(ranks(shownPlaces([], mine, false))).toEqual(["120"]);
    expect(ranks(shownPlaces(people(100), mine, true)).at(-1)).toBe("⋯120");
  });

  it("knows when nobody else is in it, and writes a place", () => {
    expect([aloneInIt([]), aloneInIt(people(1, 1)), aloneInIt(people(2, 1))]).toEqual([
      true,
      true,
      false,
    ]);
    expect([1, 3, 4, 0].map(rankMark)).toEqual(["🥇", "🥉", "4", "–"]);
  });
});
