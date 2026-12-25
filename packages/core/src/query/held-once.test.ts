import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { describe, expect, it, vi } from "vitest";
import { type HeldOnce, heldOnceQuery, holdNewest } from "./held-once";
import { reread } from "./reread";

interface Thing {
  id: string;
  version: number | bigint;
  name: string;
}

const KEY = ["things"];
const thing = (id: string, version: number | bigint, name: string): Thing => ({
  id,
  version,
  name,
});
const names = (queryClient: QueryClient) =>
  Object.values(queryClient.getQueryData<HeldOnce<Thing>>(KEY) ?? {}).map(({ name }) => name);

describe("a value held once", () => {
  it("is the one of the higher version, in whatever order they come", () => {
    const [older, newer] = [thing("a", 1, "old"), thing("a", 2, "new")];
    for (const order of [
      [[older], [newer]],
      [[newer], [older]],
      [[older, newer]],
      [[newer, older]],
    ]) {
      const queryClient = new QueryClient();
      for (const values of order) holdNewest(queryClient, KEY, values);
      expect(names(queryClient)).toEqual(["new"]);
    }
  });

  it("compares versions past what a number holds", () => {
    const queryClient = new QueryClient();
    holdNewest(queryClient, KEY, [thing("a", 2n ** 60n + 1n, "new")]);
    holdNewest(queryClient, KEY, [thing("a", 2n ** 60n, "old")]);
    expect(names(queryClient)).toEqual(["new"]);
  });

  it("changes nothing for what is not newer, so nothing is drawn again", () => {
    const queryClient = new QueryClient();
    holdNewest(queryClient, KEY, [thing("a", 2, "a"), thing("b", 1, "b")]);
    const held = queryClient.getQueryData(KEY);
    holdNewest(queryClient, KEY, [thing("a", 2, "again"), thing("b", 0, "older")]);
    expect(queryClient.getQueryData(KEY)).toBe(held);
  });

  it("is asked for again when an event may have been missed, and kept when no longer told", async () => {
    const queryClient = new QueryClient();
    const read = vi.fn(async (_ids: string[]) => [thing("a", 2, "new")]);
    const query = heldOnceQuery<Thing>(KEY, read, 2);
    const stop = new QueryObserver(queryClient, query).subscribe(() => {});
    await reread(queryClient, [KEY]);
    expect(read).not.toHaveBeenCalled();

    holdNewest(queryClient, KEY, [thing("a", 1, "old"), thing("b", 1, "b"), thing("c", 1, "c")]);
    expect(read).not.toHaveBeenCalled();
    await reread(queryClient, [KEY]);
    expect(read.mock.calls.map(([ids]) => ids)).toEqual([["a", "b"], ["c"]]);
    expect(names(queryClient)).toEqual(["new", "b", "c"]);
    stop();
  });
});
