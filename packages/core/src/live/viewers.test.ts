import { create } from "@bufbuild/protobuf";
import { InfiniteQueryObserver, QueryClient } from "@tanstack/query-core";
import { live } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { liveQueries } from "./cache";
import { steadyViewers, type ViewerPages, viewersOf, viewersRereadMs } from "./viewers";

/** A page of `[id, last heartbeat in seconds]`, with more behind it when `next` is given. */
const page = (people: [string, number][], next = "") =>
  create(live.ListViewersResponseSchema, {
    viewers: people.map(([id, seconds]) => ({
      user: { id },
      lastSeenAt: { seconds: BigInt(seconds) },
    })),
    page: { nextCursor: next },
  });

const list = (...pages: live.ListViewersResponse[]): ViewerPages => ({
  pages,
  pageParams: pages.map(() => ""),
});

const ids = (data: ViewerPages | undefined) =>
  viewersOf(data?.pages ?? []).map((viewer) => viewer.user?.id);

describe("the viewer list between two reads", () => {
  it("keeps everyone's place, adds newcomers at the end and drops who left", () => {
    const before = steadyViewers(
      undefined,
      list(
        page([
          ["a", 100],
          ["b", 99],
          ["c", 98],
        ]),
      ),
    );
    const after = steadyViewers(
      before,
      list(
        page([
          ["d", 116],
          ["c", 115],
          ["a", 114],
        ]),
      ),
    );
    expect(ids(after)).toEqual(["a", "c", "d"]);
  });

  it("shows the newest role of someone who stays", () => {
    const before = list(page([["a", 100]]));
    const now = page([["a", 115]]);
    for (const viewer of now.viewers) viewer.role = live.ChatRole.MODERATOR;
    expect(viewersOf(steadyViewers(before, list(now)).pages)[0]?.role).toBe(
      live.ChatRole.MODERATOR,
    );
  });

  it("lists a viewer once who moved between the pages while they were read", () => {
    const after = steadyViewers(
      undefined,
      list(
        page(
          [
            ["a", 9],
            ["b", 8],
          ],
          "2",
        ),
        page([
          ["b", 8],
          ["c", 7],
        ]),
      ),
    );
    expect(ids(after)).toEqual(["a", "b", "c"]);
  });

  it("does not drop someone a part of the list did not name until they were unseen for a while", () => {
    const before = list(
      page(
        [
          ["a", 100],
          ["b", 99],
        ],
        "2",
      ),
    );
    const soon = steadyViewers(
      before,
      list(
        page(
          [
            ["c", 116],
            ["a", 115],
          ],
          "2",
        ),
      ),
    );
    expect(ids(soon)).toEqual(["a", "b", "c"]);
    const later = steadyViewers(soon, list(page([["a", 300]], "2")));
    expect(ids(later)).toEqual(["a"]);
  });
});

describe("how often the viewer list is read again", () => {
  it("never uses more than half of the server's 60 reads a minute", () => {
    expect(viewersRereadMs(1)).toBe(15_000);
    for (let pages = 1; pages <= 30; pages++)
      expect((pages * 60_000) / Number(viewersRereadMs(pages))).toBeLessThanOrEqual(30);
    expect(viewersRereadMs(31)).toBe(false);
  });
});

describe("the viewer list's query", () => {
  it("goes on from the page after, in the order it has", async () => {
    const answers = [
      page(
        [
          ["a", 100],
          ["b", 99],
        ],
        "2",
      ),
      page([
        ["b", 99],
        ["c", 98],
      ]),
      page(
        [
          ["c", 116],
          ["b", 115],
        ],
        "2",
      ),
      page([["a", 114]]),
    ];
    const listViewers = vi.fn(async (_request: { page: { cursor: string } }) => answers.shift());
    const queryClient = new QueryClient();
    const observer = new InfiniteQueryObserver(queryClient, {
      ...liveQueries.viewers(() => ({ listViewers }) as never, "s1"),
      refetchInterval: false,
    });
    const stop = observer.subscribe(() => {});
    await vi.waitFor(() => expect(observer.getCurrentResult().isSuccess).toBe(true));
    await observer.fetchNextPage();
    expect(ids(observer.getCurrentResult().data)).toEqual(["a", "b", "c"]);
    expect(observer.getCurrentResult().hasNextPage).toBe(false);
    await observer.refetch();
    expect(ids(observer.getCurrentResult().data)).toEqual(["a", "b", "c"]);
    expect(listViewers.mock.calls.map(([request]) => request.page.cursor)).toEqual([
      "",
      "2",
      "",
      "2",
    ]);
    stop();
  });
});
