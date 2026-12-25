import { create } from "@bufbuild/protobuf";
import { focusManager, QueryClient, QueryObserver } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { liveKeys } from "@tokuly/core/live";
import { afterEach, describe, expect, it, vi } from "vitest";

// TanStack Query reads nothing again by itself where there is no window (a server).
vi.hoisted(() => Object.assign(globalThis, { window: new EventTarget() }));
const getRealtimeStats = vi.hoisted(() => vi.fn(async () => ({})));
const frames = vi.hoisted(() => ({ deliver: (_frame: unknown) => {} }));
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

const { dashboardOpen, followOwnStreams } = await import("./room");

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
  afterEach(() => {
    vi.useRealTimers();
    focusManager.setFocused(undefined);
  });

  const shown = (status: live.StreamStatus) => {
    const stream = create(live.StreamSchema, {
      summary: { id: "s1", status },
      reportIntervalSeconds: 15,
    });
    return new QueryObserver(new QueryClient(), dashboardOpen(stream)).subscribe(() => {});
  };

  it("is open while a stream on air is shown, also behind other windows, and no longer", async () => {
    vi.useFakeTimers();
    getRealtimeStats.mockClear();
    focusManager.setFocused(false);
    const close = shown(live.StreamStatus.LIVE);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(getRealtimeStats).toHaveBeenCalledTimes(5);
    close();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(getRealtimeStats).toHaveBeenCalledTimes(5);
  });

  it("is not that of a stream that is over", async () => {
    vi.useFakeTimers();
    getRealtimeStats.mockClear();
    const close = shown(live.StreamStatus.ENDED);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(getRealtimeStats).not.toHaveBeenCalled();
    close();
  });
});
