import { create } from "@bufbuild/protobuf";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getRealtimeStats = vi.hoisted(() => vi.fn(async () => ({})));
const frames = vi.hoisted(() => ({ deliver: (_frame: unknown) => {} }));
vi.mock("#/lib/desktop", () => ({ inDesktopApp: false }));
vi.mock("#/lib/realtime", () => ({
  realtime: {
    onFrame: (handle: (frame: unknown) => void) => {
      frames.deliver = handle;
      return () => {};
    },
  },
}));
// The chats of open streams are not asked for here.
vi.mock("#/lib/api", () => ({
  analyticsClient: () => ({ getRealtimeStats }),
  chatClient: vi.fn(),
  friendClient: vi.fn(),
}));

const { followOwnStreams, keepDashboardOpen } = await import("./room");

/** What the live domain tells the streamer alone: one of their streams changed. */
const streamUpdated = (summary: live.StreamSummary) => ({
  topic: "",
  body: {
    case: "live",
    value: create(live.LiveEventSchema, { event: { case: "streamUpdated", value: summary } }),
  },
});

describe("the streamer's own streams", () => {
  it("a list being read when one of them changes is read again, not joined", async () => {
    const queryClient = new QueryClient();
    const answers: ((streams: live.StreamSummary[]) => void)[] = [];
    const key = liveKeys.channelStreams("c1", live.StreamStatus.UNSPECIFIED);
    const list = new QueryObserver(queryClient, {
      queryKey: key,
      queryFn: () => new Promise<live.StreamSummary[]>((resolve) => answers.push(resolve)),
      retry: false,
    });
    const stop = list.subscribe(() => {});
    followOwnStreams(queryClient, () => {});

    const onAir = create(live.StreamSummarySchema, { id: "s1", status: live.StreamStatus.LIVE });
    frames.deliver(streamUpdated(onAir));
    // The first read was answered before the stream went on air.
    answers[0]?.([
      create(live.StreamSummarySchema, { id: "s1", status: live.StreamStatus.UPCOMING }),
    ]);
    expect(answers).toHaveLength(2);
    answers[1]?.([onAir]);
    await vi.waitFor(() =>
      expect(queryClient.getQueryData<live.StreamSummary[]>(key)?.[0]?.status).toBe(
        live.StreamStatus.LIVE,
      ),
    );
    stop();
  });
});

describe("the dashboard the server is told of", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    getRealtimeStats.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  const shown = (status: live.StreamStatus) =>
    keepDashboardOpen(
      new QueryClient(),
      create(live.StreamSchema, { summary: { id: "s1", status }, reportIntervalSeconds: 15 }),
    );

  it("is open while a stream on air is shown, and no longer", async () => {
    const close = shown(live.StreamStatus.LIVE);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(getRealtimeStats).toHaveBeenCalledTimes(5);
    close();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(getRealtimeStats).toHaveBeenCalledTimes(5);
  });

  it("goes on after a read that failed", async () => {
    getRealtimeStats.mockRejectedValueOnce(new Error("offline"));
    const close = shown(live.StreamStatus.LIVE);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(getRealtimeStats).toHaveBeenCalledTimes(3);
    close();
  });

  it("is not that of a stream that is over", async () => {
    const close = shown(live.StreamStatus.ENDED);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(getRealtimeStats).not.toHaveBeenCalled();
    close();
  });
});
