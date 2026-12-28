import { create } from "@bufbuild/protobuf";
import { social } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { RECAP_LIMIT, reactionRecap } from "./reactions";

const thrown = (id: string, from: string) =>
  create(social.MapReactionSchema, { id, from: { id: from, displayName: from } });
const nameOf = (user: { displayName: string } | undefined) => user?.displayName ?? "";

describe("what arrived while nobody looked", () => {
  it("is told once, by who threw it", () => {
    const recap = reactionRecap([thrown("1", "aoi"), thrown("2", "aoi")], new Set(["1"]), nameOf);
    expect(recap?.words).toEqual({ key: "reactions.recap", values: { name: "aoi", count: 1 } });
    expect(reactionRecap([thrown("1", "aoi")], new Set(["1"]), nameOf)).toBeNull();
  });

  it("counts every one of several people's, and plays the newest", () => {
    const many = Array.from({ length: 20 }, (_, at) => thrown(`${at}`, at % 2 ? "aoi" : "ren"));
    const recap = reactionRecap(many, new Set(), nameOf);
    expect(recap?.words).toEqual({
      key: "reactions.recapMany",
      values: { name: "ren", others: 1, count: 20 },
    });
    expect(recap?.plays).toHaveLength(RECAP_LIMIT);
    expect(recap?.plays.at(-1)?.id).toBe("19");
  });
});
