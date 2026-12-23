import { keptSprites } from "../happenings/sprites";

const of = (...things: string[]) => ({ things });

it("keeps a picture while its thing is on the map, and forgets it with it", () => {
  const sprites = { "a, alone": of("a"), "a, with others": of("a"), b: of("b") };
  const drawn = new Set(["a, with others"]);
  expect(Object.keys(keptSprites(sprites, drawn, new Set(["a"])))).toEqual([
    "a, alone",
    "a, with others",
  ]);
  expect(keptSprites(sprites, new Set(), new Set())).toEqual({});
});

it("keeps only so many of those that nothing shows, the newest", () => {
  const sprites = Object.fromEntries(Array.from({ length: 60 }, (_, n) => [`look ${n}`, of("a")]));
  const kept = Object.keys(keptSprites(sprites, new Set(["look 0"]), new Set(["a"])));
  expect(kept).toHaveLength(41);
  expect(kept.slice(0, 2)).toEqual(["look 0", "look 20"]);
});
