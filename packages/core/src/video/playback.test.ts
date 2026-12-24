import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlaybackReporter, type PlaybackReporterDeps } from "./playback";

function setup(startDelayMs = 0) {
  const calls = {
    start: 0,
    reports: [] as { sessionId: string; playing: boolean; ended: boolean }[],
  };
  let gone = false;
  const deps: PlaybackReporterDeps<number> = {
    startPlayback: async () => {
      calls.start += 1;
      await new Promise((resolve) => setTimeout(resolve, startDelayMs));
      return { sessionId: `session-${calls.start}`, reportIntervalSeconds: 10, viewCount: 1n };
    },
    reportPlayback: async (request) => {
      calls.reports.push({
        sessionId: request.sessionId,
        playing: request.playing,
        ended: request.ended,
      });
      if (gone) throw new Error("gone");
      return { viewCount: 2n };
    },
    position: () => 12,
    isPlaying: () => true,
    isSessionGone: (error) => error instanceof Error && error.message === "gone",
  };
  return {
    calls,
    reporter: new PlaybackReporter("video", 1, deps),
    expire: () => (gone = true),
    revive: () => (gone = false),
  };
}

describe("PlaybackReporter", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("opens one session and reports at the server's cadence", async () => {
    const { calls, reporter } = setup();
    reporter.play();
    reporter.play();
    await vi.advanceTimersByTimeAsync(0);
    expect(calls.start).toBe(1);
    expect(reporter.sessionId).toBe("session-1");
    await vi.advanceTimersByTimeAsync(30_000);
    expect(calls.reports).toHaveLength(3);
    await reporter.report(true);
    expect(calls.reports.at(-1)).toEqual({ sessionId: "session-1", playing: false, ended: true });
  });

  it("sends reports one after the other, each as things were when it was made", async () => {
    const sent: { playing: boolean; positionSeconds: number }[] = [];
    const answers: (() => void)[] = [];
    let at = 0;
    let playing = false;
    const reporter = new PlaybackReporter("video", 1, {
      startPlayback: async () => ({ sessionId: "s", reportIntervalSeconds: 10, viewCount: 0n }),
      reportPlayback: async (request) => {
        sent.push(request);
        await new Promise<void>((resolve) => answers.push(resolve));
        return { viewCount: 0n };
      },
      position: () => at,
      isPlaying: () => playing,
      isSessionGone: () => false,
    });
    reporter.play();
    await vi.advanceTimersByTimeAsync(0);
    void reporter.report();
    at = 1;
    playing = true;
    void reporter.report();
    at = 2;
    // The one that waits still goes when the viewer leaves meanwhile.
    reporter.dispose();
    await vi.advanceTimersByTimeAsync(0);
    expect(sent).toMatchObject([{ playing: false, positionSeconds: 0 }]);
    answers[0]?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(sent.slice(1)).toMatchObject([{ playing: true, positionSeconds: 1 }]);
  });

  it("sends nothing that waited after the last report the caller sends when the viewer leaves", async () => {
    const sent: { playing: boolean }[] = [];
    const answers: (() => void)[] = [];
    const reporter = new PlaybackReporter("video", 1, {
      startPlayback: async () => ({ sessionId: "s", reportIntervalSeconds: 10, viewCount: 0n }),
      reportPlayback: async (request) => {
        sent.push(request);
        await new Promise<void>((resolve) => answers.push(resolve));
        return { viewCount: 0n };
      },
      position: () => 0,
      isPlaying: () => true,
      isSessionGone: () => false,
    });
    reporter.play();
    await vi.advanceTimersByTimeAsync(0);
    void reporter.report();
    void reporter.report();
    // A tab that is hidden: the caller says "not playing"; a "playing" after it would count on.
    expect(reporter.leave()).toBe("s");
    answers[0]?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(sent).toHaveLength(1);
    // Back again, reports go on.
    void reporter.report();
    await vi.advanceTimersByTimeAsync(0);
    expect(sent).toHaveLength(2);
    reporter.dispose();
  });

  it("stops for good when disposed", async () => {
    const { calls, reporter } = setup();
    reporter.play();
    await vi.advanceTimersByTimeAsync(10_000);
    reporter.dispose();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(calls.reports).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("drops a session whose opening answers after the viewer left", async () => {
    const { calls, reporter } = setup(3_000);
    reporter.play();
    await vi.advanceTimersByTimeAsync(1_000);
    reporter.dispose();
    // The answer arrives now: nothing is kept, nothing is scheduled, nothing is ever reported.
    await vi.advanceTimersByTimeAsync(120_000);
    expect(calls.start).toBe(1);
    expect(reporter.sessionId).toBeNull();
    expect(calls.reports).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
    reporter.play();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(calls.start).toBe(1);
  });

  it("opens a new session when the old one expired", async () => {
    const { calls, reporter, expire, revive } = setup();
    reporter.play();
    await vi.advanceTimersByTimeAsync(0);
    expire();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(reporter.sessionId).toBeNull();
    revive();
    // The next tick finds the video playing and opens a new session; its answer lands a moment later.
    await vi.advanceTimersByTimeAsync(10_000);
    await vi.advanceTimersByTimeAsync(1);
    expect(calls.start).toBe(2);
    expect(reporter.sessionId).toBe("session-2");
    reporter.dispose();
  });
});
