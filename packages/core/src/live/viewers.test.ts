import { create } from "@bufbuild/protobuf";
import { environmentManager, InfiniteQueryObserver, QueryClient } from "@tanstack/query-core";
import { live } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { liveQueries } from "./cache";
import { viewersOf, viewersRereadMs } from "./viewers";

/** A page of the list, with more behind it when `next` is given. */
const page = (people: string[], next = "") =>
  create(live.ListViewersResponseSchema, {
    viewers: people.map((id) => ({ user: { id } })),
    page: { nextCursor: next },
  });

const ids = (pages: live.ListViewersResponse[] | undefined) =>
  viewersOf(pages ?? []).map((viewer) => viewer.user?.id);

it("lists a viewer once who came back while the pages were read", () => {
  expect(ids([page(["a", "b"], "2"), page(["c", "a"])])).toEqual(["a", "b", "c"]);
});

describe("the viewer list's query", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Nothing is read again by itself on a server, which a test without a window looks like.
    environmentManager.setIsServer(() => false);
  });
  afterEach(() => {
    environmentManager.setIsServer(() => true);
    vi.useRealTimers();
  });

  /** A list of `pages` pages on screen, and when the server was asked for a page since it started. */
  async function watching(pages: number) {
    const asked: { cursor: string; at: number }[] = [];
    const listViewers = vi.fn(async ({ page: { cursor } }: { page: { cursor: string } }) => {
      const index = Number(cursor || 0);
      asked.push({ cursor, at: Date.now() });
      return page([`v${index}`], index + 1 < pages ? `${index + 1}` : "");
    });
    const observer = new InfiniteQueryObserver(new QueryClient(), {
      ...liveQueries.viewers(() => ({ listViewers }) as never, "s1"),
    });
    const stop = observer.subscribe(() => {});
    await vi.advanceTimersByTimeAsync(0);
    for (let index = 1; index < pages; index++) {
      void observer.fetchNextPage();
      await vi.advanceTimersByTimeAsync(0);
    }
    return { observer, asked, stop, listViewers };
  }

  it("goes on from the page after, and reads all of them again", async () => {
    const { observer, asked, stop } = await watching(2);
    expect(ids(observer.getCurrentResult().data?.pages)).toEqual(["v0", "v1"]);
    expect(observer.getCurrentResult().hasNextPage).toBe(false);
    await vi.advanceTimersByTimeAsync(viewersRereadMs(2));
    expect(asked.map(({ cursor }) => cursor)).toEqual(["", "1", "", "1"]);
    stop();
  });

  it("reads a list of any length again, and leaves reads of the minute for scrolling", async () => {
    const { asked, stop } = await watching(45);
    // Scrolled through at once: what was read by hand is not the reread's.
    asked.length = 0;
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(new Set(asked.map(({ cursor }) => cursor)).size).toBe(45);
    expect(asked.filter(({ cursor }) => cursor === "").length).toBeGreaterThan(1);
    for (const { at } of asked)
      expect(
        asked.filter((other) => other.at >= at && other.at < at + 60_000).length,
      ).toBeLessThanOrEqual(40);
    stop();
  });

  it("asks no further once the list is closed", async () => {
    const { listViewers, stop } = await watching(20);
    await vi.advanceTimersByTimeAsync(viewersRereadMs(20) + 1_000);
    const before = listViewers.mock.calls.length;
    stop();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(listViewers.mock.calls.length).toBe(before);
  });
});
