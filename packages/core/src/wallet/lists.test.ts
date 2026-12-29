import { describe, expect, it } from "vitest";
import { uniqueById } from "./lists";

describe("uniqueById", () => {
  it("keeps the first of each ID, in order", () => {
    expect(uniqueById([{ id: "a" }, { id: "b" }, { id: "a" }])).toEqual([{ id: "a" }, { id: "b" }]);
  });
});
