import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ServerReach } from "./reach.js";

describe("whether the server answers", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  /** A server that is there or not, asked as `createApi` does. */
  function served() {
    const server = { there: false, probes: 0 };
    const reach: ServerReach = new ServerReach(() => {
      server.probes++;
      const begun = reach.begin();
      if (server.there) reach.answered();
      else reach.missed(begun, true);
    });
    const back = vi.fn();
    reach.onBack(back);
    return { server, reach, back };
  }

  it("tells once that it is back, however long it was away, and asks ever more rarely", async () => {
    const { server, reach, back } = served();
    reach.missed(reach.begin(), false);
    reach.missed(reach.begin(), false);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(server.probes).toBeGreaterThan(3);
    expect(server.probes).toBeLessThan(12);
    expect(back).not.toHaveBeenCalled();
    server.there = true;
    await vi.advanceTimersByTimeAsync(15_000);
    expect(back).toHaveBeenCalledOnce();
    const asked = server.probes;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(server.probes).toBe(asked);
  });

  it("tells nobody of one call that fails while the server is there", async () => {
    const { server, reach, back } = served();
    server.there = true;
    for (let i = 0; i < 5; i++) {
      reach.missed(reach.begin(), false);
      await vi.advanceTimersByTimeAsync(10_000);
    }
    expect(back).not.toHaveBeenCalled();
  });

  it("tells again of a call that began while it was away and failed after it was back", async () => {
    const { server, reach, back } = served();
    const slow = reach.begin();
    reach.missed(reach.begin(), false);
    await vi.advanceTimersByTimeAsync(3_000);
    server.there = true;
    await vi.advanceTimersByTimeAsync(15_000);
    reach.missed(slow, false);
    expect(back).toHaveBeenCalledTimes(2);
  });
});
