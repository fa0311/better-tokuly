import { QueryClient } from "@tanstack/query-core";
import { create, search } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { searchKeys } from "./keys";
import { recentSearches } from "./recent";

function setUp(answer: () => Promise<object>) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(
    searchKeys.recent,
    create(search.ListRecentSearchesResponseSchema, { searches: [{ id: "1" }, { id: "2" }] }),
  );
  const send = vi.fn(answer);
  const client = { deleteRecentSearch: send, clearRecentSearches: send, setHistoryPaused: send };
  const held = () => queryClient.getQueryData<search.ListRecentSearchesResponse>(searchKeys.recent);
  return { recent: recentSearches(queryClient, client as never), send, held };
}

it("forgets one, forgets all and pauses, each at once", async () => {
  const { recent, send, held } = setUp(async () => ({}));
  await recent.forget("1");
  expect(held()?.searches.map(({ id }) => id)).toEqual(["2"]);
  expect(send).toHaveBeenLastCalledWith({ id: "1" });
  await recent.clear();
  expect(held()?.searches).toEqual([]);
  await recent.setPaused(true);
  expect(held()?.historyPaused).toBe(true);
});

it("puts the list back when it is refused", async () => {
  const { recent, held } = setUp(async () => {
    expect(held()?.searches).toEqual([]);
    throw new Error("no");
  });
  await expect(recent.clear()).rejects.toThrow("no");
  expect(held()?.searches).toHaveLength(2);
});
