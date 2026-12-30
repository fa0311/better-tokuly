import {
  dehydrate,
  hydrate,
  InfiniteQueryObserver,
  notifyManager,
  QueryClient,
  QueryObserver,
} from "@tanstack/query-core";
import { describe, expect, it } from "vitest";
import { nextPageOf, tryAgain, unreadBecause } from "./first-read";
import { keptState, shouldKeep } from "./persist";
import { WriteClient } from "./writes";

/** The answer is in, and whoever looks was told (a task later). */
const settled = async () => {
  for (let tasks = 0; tasks < 2; tasks++) await new Promise((done) => setTimeout(done));
};

const STAYS = { maySend: () => true, mayHear: () => true };

/** A read whose answers the test gives, one call at a time, on the query client of the apps. */
function reads(more: { gcTime?: number; queryKey?: string[] } = {}) {
  const client = new WriteClient(() => STAYS);
  const calls: { answer(value: string): void; fail(error: Error): void }[] = [];
  const options = {
    queryKey: ["it"],
    queryFn: () =>
      new Promise<string>((answer, fail) => {
        calls.push({ answer, fail });
      }),
    retry: false as const,
    gcTime: Number.POSITIVE_INFINITY,
    ...more,
  };
  /** A page that shows it: what it draws, each time it is told of a change. */
  const look = () => {
    const observer = new QueryObserver<string>(client, options);
    const drawn: (string | undefined)[] = [];
    // As `useQuery` of React does: told at the end of a change, it asks what is so now.
    const leave = observer.subscribe(
      notifyManager.batchCalls(() => {
        drawn.push(unreadBecause(observer.getCurrentResult()));
      }),
    );
    const set = (to: { enabled?: boolean; queryKey?: string[] }) =>
      observer.setOptions({ ...options, ...to });
    return { now: () => observer.getCurrentResult(), drawn, leave, set };
  };
  return { client, calls, look };
}

async function failedOnce(more?: Parameters<typeof reads>[0]) {
  const read = reads(more);
  const page = read.look();
  read.calls[0]?.fail(new Error("no"));
  await settled();
  expect(unreadBecause(page.now())).toBe("failed");
  page.drawn.length = 0;
  return { ...read, page };
}

describe("a read that failed with nothing to show", () => {
  it("has failed while it is asked again, until the answer", async () => {
    const { calls, page } = await failedOnce();
    tryAgain([page.now()]);
    await settled();
    expect(page.now()).toMatchObject({
      isLoadingError: true,
      isFetching: true,
      isPending: false,
      error: new Error("no"),
    });
    calls[1]?.answer("here");
    await settled();
    expect(page.now()).toMatchObject({ data: "here", isError: false, error: null });
    // Never once "loading": that is the frame in which the button was gone.
    expect(new Set(page.drawn)).toEqual(new Set(["failed", undefined]));
  });

  it("goes from one error to the next", async () => {
    const { calls, page } = await failedOnce();
    tryAgain([page.now()]);
    calls[1]?.fail(new Error("still not"));
    await settled();
    expect(page.now()).toMatchObject({ isFetching: false, error: new Error("still not") });
    expect(new Set(page.drawn)).toEqual(new Set(["failed"]));
  });

  it("stands whoever asks again, and a press joins that read", async () => {
    const { client, calls, page } = await failedOnce();
    void client.invalidateQueries();
    await settled();
    expect(page.now()).toMatchObject({ isLoadingError: true, isFetching: true });
    tryAgain([page.now()]);
    tryAgain([page.now()]);
    expect(calls).toHaveLength(2);
    calls[1]?.answer("here");
    await settled();
    expect(page.now().data).toBe("here");
  });

  it("is over once nobody looks: the page opened anew loads", async () => {
    const { calls, page, look } = await failedOnce();
    page.leave();
    const again = look();
    expect(unreadBecause(again.now())).toBe("loading");
    calls[1]?.answer("here");
    await settled();
    expect(again.now().data).toBe("here");
  });

  it("is over once nobody looks at the read that is on its way", async () => {
    const { client, page, look } = await failedOnce();
    // As one that takes no signal goes on without anybody.
    void client.fetchQuery({ queryKey: ["it"], queryFn: () => new Promise(() => {}) });
    expect(page.now().isLoadingError).toBe(true);
    page.leave();
    expect(unreadBecause(look().now())).toBe("loading");
  });

  it("is over when the query is put back to its start", async () => {
    const { client, page } = await failedOnce();
    void client.resetQueries();
    await settled();
    expect(unreadBecause(page.now())).toBe("loading");
  });

  it("keeps what it shows when a later read fails, as before", async () => {
    const { calls, page } = await failedOnce();
    tryAgain([page.now()]);
    calls[1]?.answer("here");
    await settled();
    void page.now().refetch();
    calls[2]?.fail(new Error("later"));
    await settled();
    expect(page.now()).toMatchObject({ data: "here", isLoadingError: false });
    expect(unreadBecause(page.now())).toBeUndefined();
  });
});

/** What else touches a query while its failure stands: each on the library's own client, nothing of it mocked. */
describe("while a failure stands", () => {
  const KEY = ["it"];

  it("the library itself still forgets the error as it reads again, and only for a query without data", async () => {
    // Red here: an update of TanStack Query changed what `failuresStand` is for. Read it again then.
    const client = new QueryClient();
    const failing = { queryKey: KEY, queryFn: () => Promise.reject(new Error("no")), retry: false };
    const observer = new QueryObserver(client, failing);
    observer.subscribe(() => {});
    await settled();
    expect(observer.getCurrentResult().isLoadingError).toBe(true);
    void observer.refetch();
    expect(client.getQueryState(KEY)).toMatchObject({
      status: "pending",
      error: null,
      fetchStatus: "fetching",
    });
  });

  it("a read that is cancelled leaves the failure, at rest", async () => {
    const { client, calls, page } = await failedOnce();
    tryAgain([page.now()]);
    await client.cancelQueries({ queryKey: KEY });
    await settled();
    expect(page.now()).toMatchObject({ isLoadingError: true, isFetching: false });
    expect(page.now().error).toEqual(new Error("no"));
    tryAgain([page.now()]);
    calls[2]?.answer("here");
    await settled();
    expect(page.now().data).toBe("here");
  });

  it.each(["at rest", "read again"])(
    "data put in by a write or the stream shows, and the error goes (%s)",
    async (when) => {
      const { client, calls, page } = await failedOnce();
      if (when === "read again") tryAgain([page.now()]);
      client.setQueryData(KEY, "put in");
      await settled();
      expect(page.now()).toMatchObject({ data: "put in", isError: false, error: null });
      if (when === "at rest") return;
      // The read that was on its way fails: what is shown stays, as with any later read.
      calls[1]?.fail(new Error("later"));
      await settled();
      expect(page.now()).toMatchObject({ data: "put in", isLoadingError: false });
    },
  );

  it("an invalidation during the read joins it, and one after it reads once more", async () => {
    const { client, calls, page } = await failedOnce();
    void client.invalidateQueries({ queryKey: KEY });
    void client.invalidateQueries({ queryKey: KEY });
    await settled();
    expect(calls).toHaveLength(2);
    expect(page.now()).toMatchObject({ isLoadingError: true, isFetching: true });
    calls[1]?.fail(new Error("still not"));
    await settled();
    void client.invalidateQueries({ queryKey: KEY });
    await settled();
    expect(calls).toHaveLength(3);
    expect(page.now()).toMatchObject({ isLoadingError: true, isFetching: true });
  });

  it("a query switched off keeps what it says, takes the answer on its way and asks no more", async () => {
    const { client, calls, page } = await failedOnce();
    tryAgain([page.now()]);
    page.set({ enabled: false });
    await settled();
    expect(page.now()).toMatchObject({ isLoadingError: true, isFetching: true });
    calls[1]?.fail(new Error("still not"));
    await settled();
    expect(page.now()).toMatchObject({ isLoadingError: true, isFetching: false });
    await client.invalidateQueries({ queryKey: KEY });
    expect(calls).toHaveLength(2);
    page.set({ enabled: true });
    await settled();
    calls[2]?.answer("here");
    await settled();
    expect(page.now().data).toBe("here");
  });

  it("the page opened under another key loads that, and back again it loads anew", async () => {
    const { calls, page } = await failedOnce();
    page.set({ queryKey: ["other"] });
    expect(unreadBecause(page.now())).toBe("loading");
    calls[1]?.answer("other");
    await settled();
    page.set({ queryKey: KEY });
    expect(unreadBecause(page.now())).toBe("loading");
  });

  it("of two that look at it one may leave: the failure stands for the other", async () => {
    const { calls, page, look } = await failedOnce();
    const second = look();
    await settled();
    expect(calls).toHaveLength(2);
    expect(unreadBecause(second.now())).toBe("failed");
    page.leave();
    expect(second.now()).toMatchObject({ isLoadingError: true, isFetching: true });
    calls[1]?.answer("here");
    await settled();
    expect(second.now().data).toBe("here");
  });

  it.each(["at rest", "read again"])(
    "nothing is kept of it once nobody looks and its time is over (%s)",
    async (when) => {
      const { client, page } = await failedOnce({ gcTime: 0 });
      if (when === "read again") tryAgain([page.now()]);
      page.leave();
      if (when === "read again") await client.cancelQueries({ queryKey: KEY });
      await settled();
      await settled();
      expect(client.getQueryCache().getAll()).toEqual([]);
    },
  );

  it("whoever asks for the error to be thrown gets it", async () => {
    const { calls, page } = await failedOnce();
    const asked = page.now().refetch({ throwOnError: true });
    calls[1]?.fail(new Error("still not"));
    await expect(asked).rejects.toThrow("still not");
  });

  it("does not come back from the copy on the device", async () => {
    const viewer = { handle: "aoi" };
    const key = ["notify", "inbox", "all"];
    const { client, page } = await failedOnce({ queryKey: key });
    tryAgain([page.now()]);
    const written = () =>
      keptState(dehydrate(client, { shouldDehydrateQuery: shouldKeep(viewer) })).queries;
    expect(written()).toEqual([]);

    // A copy that is taken in while the failure stands is shown in its place.
    const other = new WriteClient(() => STAYS);
    other.setQueryData(key, "kept");
    hydrate(client, dehydrate(other));
    await settled();
    expect(page.now()).toMatchObject({ data: "kept", isError: false });
    expect(written()).toMatchObject([{ state: { data: "kept", status: "success", error: null } }]);
  });
});

describe("a further page of a list that failed", () => {
  async function failedPage() {
    const calls: { answer(): void; fail(): void }[] = [];
    const client = new WriteClient(() => STAYS);
    const list = new InfiniteQueryObserver(client, {
      queryKey: ["list"],
      queryFn: () =>
        new Promise<number>((answer, fail) => {
          calls.push({ answer: () => answer(1), fail: () => fail(new Error("no")) });
        }),
      initialPageParam: 0,
      getNextPageParam: () => 1,
      retry: false,
    });
    list.subscribe(() => {});
    const now = () => list.getCurrentResult();
    calls[0]?.answer();
    await settled();
    void list.fetchNextPage();
    calls[1]?.fail();
    await settled();
    expect(now()).toMatchObject({ isFetchNextPageError: true, isFetchingNextPage: false });
    return { client, calls, now };
  }

  it("stands while it is asked for again, and a press joins", async () => {
    const { calls, now } = await failedPage();
    tryAgain([nextPageOf(now())]);
    await settled();
    expect(now()).toMatchObject({ isFetchNextPageError: true, isFetchingNextPage: true });
    tryAgain([nextPageOf(now())]);
    expect(calls).toHaveLength(3);
    calls[2]?.answer();
    await settled();
    expect(now()).toMatchObject({ isFetchNextPageError: false, isFetchingNextPage: false });
    expect(now().data?.pages).toHaveLength(2);
  });

  it("stands while the whole list is read again, as when the network is back", async () => {
    const { client, calls, now } = await failedPage();
    void client.invalidateQueries();
    await settled();
    expect(now()).toMatchObject({ isFetchNextPageError: true, isFetchingNextPage: true });
    tryAgain([nextPageOf(now())]);
    expect(calls).toHaveLength(3);
    calls[2]?.fail();
    await settled();
    expect(now()).toMatchObject({ isFetchNextPageError: true, isFetchingNextPage: false });

    void client.invalidateQueries();
    calls[3]?.answer();
    await settled();
    expect(now()).toMatchObject({ isFetchNextPageError: false, isFetching: false });
    // The page itself comes as any next page does; an ordinary re-read is none.
    void client.invalidateQueries();
    expect(now()).toMatchObject({ isFetchingNextPage: false, isRefetching: true });
  });
});
