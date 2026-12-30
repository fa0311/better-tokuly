import { InfiniteQueryObserver, notifyManager, QueryObserver } from "@tanstack/query-core";
import { describe, expect, it } from "vitest";
import { nextPageOf, tryAgain, unreadBecause } from "./first-read";
import { WriteClient } from "./writes";

/** The answer is in, and whoever looks was told (a task later). */
const settled = async () => {
  for (let tasks = 0; tasks < 2; tasks++) await new Promise((done) => setTimeout(done));
};

/** A read whose answers the test gives, one call at a time, on the query client of the apps. */
function reads() {
  const client = new WriteClient(() => ({ maySend: () => true, mayHear: () => true }));
  const calls: { answer(value: string): void; fail(error: Error): void }[] = [];
  const options = {
    queryKey: ["it"],
    queryFn: () =>
      new Promise<string>((answer, fail) => {
        calls.push({ answer, fail });
      }),
    retry: false as const,
    gcTime: Number.POSITIVE_INFINITY,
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
    return { now: () => observer.getCurrentResult(), drawn, leave };
  };
  return { client, calls, look };
}

async function failedOnce() {
  const read = reads();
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

describe("a further page of a list that failed", () => {
  async function failedPage() {
    const calls: { answer(): void; fail(): void }[] = [];
    const client = new WriteClient(() => ({ maySend: () => true, mayHear: () => true }));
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
