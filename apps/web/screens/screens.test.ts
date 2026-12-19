import { expect, it } from "vitest";
import { catalogueProblems } from "./check.ts";

// The screenshot gallery's catalogue covers every route file (apps/web/screens/catalogue.ts).
it("has an entry for every route file and a file for every entry", async () => {
  expect(await catalogueProblems()).toEqual([]);
});
