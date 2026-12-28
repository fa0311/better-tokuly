import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { describe, expect, it, vi } from "vitest";
import { communityKeys, recountCommunities } from "./community";
import { engagementKeys, recountEngagement } from "./engagement";
import { planKeys } from "./plans";

const video = { type: 1, id: "v" };

/** A client with every one of `keys` on screen; `read` is told what is asked for again. */
function onScreen(...keys: (readonly unknown[])[]) {
  const queryClient = new QueryClient();
  const read = vi.fn((_key: readonly unknown[]) => new Promise<never>(() => {}));
  for (const queryKey of keys)
    new QueryObserver<unknown>(queryClient, {
      queryKey,
      queryFn: () => read(queryKey),
      initialData: {},
      staleTime: Number.POSITIVE_INFINITY,
    }).subscribe(() => {});
  return { queryClient, asked: () => read.mock.calls.map(([key]) => key) };
}

const stale = (queryClient: QueryClient, key: readonly unknown[]) =>
  queryClient.getQueryState(key)?.isInvalidated;

describe("numbers after the viewer's own block, or the end of one", () => {
  it("reads those of reactions and comments again; who reacted and the comments wait", () => {
    const numbers = engagementKeys.subject(video);
    const comments = ["engagement", "comments", "thread", 1, "v", 0];
    const people = engagementKeys.reactors(video, "👍");
    const { queryClient, asked } = onScreen(numbers, comments, people);
    recountEngagement(queryClient);
    expect(asked()).toEqual([numbers]);
    expect([comments, people].map((key) => stale(queryClient, key))).toEqual([true, true]);
  });

  it("reads those of a community, a thread and a plan again; the lists wait", () => {
    const pages = [communityKeys.community("c"), communityKeys.thread("t"), planKeys.plan("p")];
    const lists = [communityKeys.replies("t", false), planKeys.communityList("c", false)];
    const { queryClient, asked } = onScreen(...pages, ...lists);
    recountCommunities(queryClient);
    expect(asked()).toEqual(pages);
    expect(lists.map((key) => stale(queryClient, key))).toEqual([true, true]);
  });
});
