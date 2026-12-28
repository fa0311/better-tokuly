import { expect, test } from "vitest";
import { parseMapSearch } from "./map-search";

test("the map's address says whose あしあと it has on, also as it did before", () => {
  expect(parseMapSearch({ footprints: "me" })).toEqual({ footprints: "me" });
  expect(parseMapSearch({ footprints: "u2" })).toEqual({ footprints: "u2" });
  expect(parseMapSearch({ panel: "turf" })).toEqual({ footprints: "all" });
  expect(parseMapSearch({})).toEqual({});
});

test("a panel that is none is said to be none: the router would keep the name otherwise", () => {
  expect(parseMapSearch({ panel: "turf" })).toHaveProperty("panel", undefined);
  expect(parseMapSearch({ panel: "nothing" })).toHaveProperty("panel", undefined);
  expect(parseMapSearch({ panel: "ghost" })).toEqual({ panel: "ghost" });
});
