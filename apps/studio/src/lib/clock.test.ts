import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const shell = vi.hoisted(() => ({ tick: () => {}, calls: [] as [string, unknown][] }));
vi.mock("./desktop", () => ({ inDesktopApp: true }));
vi.mock("@tauri-apps/api/core", () => ({
  Channel: class {
    id = 7;
    constructor(onmessage: () => void) {
      shell.tick = onmessage;
    }
  },
  invoke: async (command: string, args: unknown) => {
    shell.calls.push([command, args]);
  },
}));

const { every } = await import("./clock");

describe("a clock of a page that may be hidden", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    shell.calls.length = 0;
  });
  afterEach(() => vi.useRealTimers());

  it("goes on by the shell's time when the webview holds the page's own timers back", () => {
    // The page's timer comes once a minute: nothing but the shell is heard in between.
    vi.spyOn(globalThis, "setInterval").mockReturnValue(0 as never);
    const run = vi.fn();
    every(15_000, run);
    expect(shell.calls[0]).toMatchObject(["start_clock", { seconds: 15 }]);
    for (let n = 1; n <= 4; n++) {
      vi.setSystemTime(Date.now() + 15_000);
      shell.tick();
      expect(run).toHaveBeenCalledTimes(n);
    }
    vi.restoreAllMocks();
  });

  it("runs once for each interval, whichever clock is first, and not after it was stopped", async () => {
    const run = vi.fn();
    const stop = every(15_000, run);
    vi.advanceTimersByTime(14_900);
    shell.tick();
    vi.advanceTimersByTime(200);
    expect(run).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(15_000);
    shell.tick();
    expect(run).toHaveBeenCalledTimes(2);
    stop();
    await vi.advanceTimersByTimeAsync(60_000);
    shell.tick();
    expect(run).toHaveBeenCalledTimes(2);
    expect(shell.calls.at(-1)).toEqual(["stop_clock", { id: 7 }]);
  });
});
