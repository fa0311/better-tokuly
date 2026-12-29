import { focusManager, QueryClient, QueryObserver } from "@tanstack/query-core";
import { Code, ConnectError, create, live } from "@tokuly/api";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { TopicFrame } from "../query";
import { LiveChats, liveQueries } from "./cache";
import { liveKeys } from "./keys";
import { followStream, reportWatching } from "./room";

const TOPIC = "live:s";
const stream = (viewerCount = 1n, status = live.StreamStatus.LIVE) =>
  create(live.StreamSchema, {
    summary: { id: "s", shortId: "short", status, viewerCount },
    realtimeTopic: TOPIC,
    reportIntervalSeconds: 10,
  });

/** The connection of an app, and what the server does to it. */
function connection() {
  let listener: ((frame: TopicFrame) => void) | undefined;
  let options: { onSubscribed(): void; onRevoked(reason: string): void } | undefined;
  return {
    onFrame(its: (frame: TopicFrame) => void) {
      listener = its;
      return () => {
        listener = undefined;
      };
    },
    subscribe(_: string, its: NonNullable<typeof options>) {
      options = its;
      return {
        release: () => {
          options = undefined;
        },
      };
    },
    start: vi.fn(),
    push: (event: live.LiveEvent["event"], topic = TOPIC) =>
      listener?.({ topic, body: { case: "live", value: { event } } }),
    comesBack: () => options?.onSubscribed(),
    revoke: () => options?.onRevoked("NOT_ALLOWED"),
    followed: () => listener !== undefined && options !== undefined,
  };
}

let queryClient: QueryClient;
let read: ReturnType<typeof vi.fn<() => Promise<live.Stream>>>;
let unwatch: () => void;
const held = () => queryClient.getQueryData<live.Stream>(liveKeys.stream("s"));

beforeEach(() => {
  vi.useFakeTimers();
  read = vi.fn(async () => stream(9n));
  queryClient = new QueryClient();
  queryClient.setQueryData(liveKeys.stream("s"), stream());
  unwatch = new QueryObserver(queryClient, {
    queryKey: liveKeys.stream("s"),
    queryFn: read,
    staleTime: Number.POSITIVE_INFINITY,
  }).subscribe(() => {});
});
afterEach(() => {
  unwatch();
  queryClient.clear();
  vi.useRealTimers();
});

it("applies what is pushed of the stream, tells the screen, and reads again after a gap", async () => {
  const its = connection();
  const onEvent = vi.fn();
  const chats = new LiveChats(() => ({}) as never);
  const stop = followStream({ queryClient, connection: its, chats, stream: stream(), onEvent });
  const stats = create(live.StreamStatsSchema, { viewerCount: 5n });
  its.push({ case: "stats", value: stats }, "live:another");
  expect(held()?.summary?.viewerCount).toBe(1n);
  its.push({ case: "stats", value: stats });
  expect(held()?.summary?.viewerCount).toBe(5n);
  expect(onEvent).toHaveBeenCalledTimes(1);
  its.comesBack();
  await vi.waitFor(() => expect(held()?.summary?.viewerCount).toBe(9n));
  its.revoke();
  await vi.waitFor(() => expect(read).toHaveBeenCalledTimes(2));
  stop();
  expect(its.followed()).toBe(false);
});

it("reads the stream again as the page comes to the front, where no connection can be made", async () => {
  const getStream = vi.fn(async () => ({ stream: stream(1n, live.StreamStatus.ENDED) }));
  const away = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });
  away.mount();
  const leave = new QueryObserver(
    away,
    liveQueries.stream(() => ({ getStream }) as never, "short"),
  ).subscribe(() => {});
  const its = connection();
  const stop = followStream({
    queryClient: away,
    connection: its,
    chats: new LiveChats(() => ({}) as never),
    stream: stream(1n, live.StreamStatus.ENDED),
  });
  await vi.advanceTimersByTimeAsync(60_000);
  expect(getStream).toHaveBeenCalledTimes(1);
  focusManager.setFocused(false);
  focusManager.setFocused(true);
  await vi.advanceTimersByTimeAsync(0);
  expect(getStream).toHaveBeenCalledTimes(2);
  // Again a moment later, though what is there was just read.
  focusManager.setFocused(false);
  focusManager.setFocused(true);
  await vi.advanceTimersByTimeAsync(0);
  expect(getStream).toHaveBeenCalledTimes(3);
  // The connection is made after all.
  its.comesBack();
  await vi.waitFor(() => expect(getStream).toHaveBeenCalledTimes(4));
  stop();
  leave();
  away.unmount();
  focusManager.setFocused(undefined);
});

it("reports as often as the server asks, and no more once stopped", async () => {
  const report = vi.fn(async () =>
    create(live.ReportWatchingResponseSchema, {
      status: live.StreamStatus.LIVE,
      viewerCount: 3n,
      reportIntervalSeconds: 30,
    }),
  );
  const stop = reportWatching({
    queryClient,
    client: () => ({ reportWatching: report }) as never,
    stream: stream(),
    clientId: async () => "device",
  });
  await vi.advanceTimersByTimeAsync(0);
  expect(report).toHaveBeenCalledWith({ streamId: "s", clientId: "device" });
  expect(held()?.summary?.viewerCount).toBe(3n);
  await vi.advanceTimersByTimeAsync(29_000);
  expect(report).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1_000);
  expect(report).toHaveBeenCalledTimes(2);
  stop();
  await vi.advanceTimersByTimeAsync(90_000);
  expect(report).toHaveBeenCalledTimes(2);
});

it("reports no more once another account is the one in use", async () => {
  const report = vi.fn(async () =>
    create(live.ReportWatchingResponseSchema, { status: live.StreamStatus.LIVE }),
  );
  let inUse = true;
  reportWatching({
    queryClient,
    client: () => ({ reportWatching: report }) as never,
    stream: stream(),
    clientId: () => "device",
    inUse: () => inUse,
  });
  await vi.advanceTimersByTimeAsync(1_000);
  inUse = false;
  await vi.advanceTimersByTimeAsync(60_000);
  expect(report).toHaveBeenCalledTimes(1);
});

it("goes on after the network was away", async () => {
  const report = vi.fn().mockRejectedValue(new ConnectError("away", Code.Unavailable));
  const stop = reportWatching({
    queryClient,
    client: () => ({ reportWatching: report }) as never,
    stream: stream(),
    clientId: () => "device",
  });
  await vi.advanceTimersByTimeAsync(20_000);
  expect(report).toHaveBeenCalledTimes(3);
  stop();
});

it("reports nothing of a stream that is not on air", async () => {
  const report = vi.fn();
  reportWatching({
    queryClient,
    client: () => ({ reportWatching: report }) as never,
    stream: stream(1n, live.StreamStatus.ENDED),
    clientId: () => "device",
  });
  await vi.advanceTimersByTimeAsync(60_000);
  expect(report).not.toHaveBeenCalled();
});
