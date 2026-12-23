import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { holdAttention } from "../attention";
import { UP_NEXT_SECONDS, UpNextCountdown } from "./up-next";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function started() {
  const onGo = vi.fn();
  const countdown = new UpNextCountdown(onGo);
  const stop = countdown.subscribe(() => {});
  return { countdown, onGo, stop };
}

describe("the countdown to the next video", () => {
  it("counts down and starts it once", () => {
    const { countdown, onGo } = started();
    vi.advanceTimersByTime(1000);
    expect(countdown.current()).toEqual({ kind: "counting", seconds: UP_NEXT_SECONDS - 1 });
    vi.advanceTimersByTime(60_000);
    expect(onGo).toHaveBeenCalledTimes(1);
  });

  it("waits while a comment is being written, and counts from the start afterwards", () => {
    const { countdown, onGo } = started();
    vi.advanceTimersByTime(7000);
    const field = holdAttention();
    const sheet = holdAttention();
    vi.advanceTimersByTime(600_000);
    field();
    vi.advanceTimersByTime(600_000);
    expect(countdown.current().kind).toBe("waiting");
    expect(onGo).not.toHaveBeenCalled();
    sheet();
    sheet();
    expect(countdown.current()).toEqual({ kind: "counting", seconds: UP_NEXT_SECONDS });
    vi.advanceTimersByTime(UP_NEXT_SECONDS * 1000);
    expect(onGo).toHaveBeenCalledTimes(1);
  });

  it("waits from the start when the video ends under a comment", () => {
    const field = holdAttention();
    const { countdown, onGo } = started();
    expect(countdown.current().kind).toBe("waiting");
    vi.advanceTimersByTime(60_000);
    expect(onGo).not.toHaveBeenCalled();
    field();
  });

  it("stays cancelled, and stops with its card", () => {
    const cancelled = started();
    cancelled.countdown.cancel();
    holdAttention()();
    vi.advanceTimersByTime(60_000);
    expect(cancelled.countdown.current().kind).toBe("off");
    expect(cancelled.onGo).not.toHaveBeenCalled();
    const gone = started();
    gone.stop();
    vi.advanceTimersByTime(60_000);
    expect(gone.onGo).not.toHaveBeenCalled();
  });
});
