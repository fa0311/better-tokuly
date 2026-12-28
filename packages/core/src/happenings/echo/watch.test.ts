import { QueryClient } from "@tanstack/query-core";
import { create, feed, toMillis } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { applyFeedEvent } from "../listing";
import type { Echo, EchoMemory } from "./model";
import { ECHO_LASTS_MS } from "./place";
import { DAY_MS, HERE, NOW, north, posted, ZONE } from "./samples";
import { ECHO_ASK_GAP_MS, ECHO_CELL_GAP_MS, type EchoSight, echoWatch } from "./watch";

interface Asked {
  whereId?: string;
  from?: Parameters<typeof toMillis>[0];
  to?: Parameters<typeof toMillis>[0];
  bounds?: { southWest: { lat: number; lng: number }; northEast: { lat: number; lng: number } };
}

/** A server that answers as `ListHappenings` does, from what it is given to have. */
function world(server: feed.Happening[]) {
  const asked: Asked[] = [];
  const list = vi.fn(async (request: Asked) => {
    asked.push(request);
    const happenings = server.filter(({ activity }) => {
      if (request.whereId) return activity?.where?.id === request.whereId;
      const at = toMillis(activity?.occurredAt);
      return at >= toMillis(request.from) && at < toMillis(request.to);
    });
    return { happenings };
  });
  const queryClient = new QueryClient();
  let memory: EchoMemory = {};
  const shown: (string | null)[] = [];
  const open = () =>
    echoWatch({
      queryClient,
      client: () => ({ listHappenings: list }) as never,
      now: Date.now,
      memory: {
        read: () => memory,
        write: (next) => {
          memory = next;
        },
      },
      changed: (echo: Echo | null) => {
        shown.push(echo?.thing.id.replace("activity:", "") ?? null);
      },
    });
  const watch = open();
  const sight: EchoSight = {
    viewerId: "me",
    friendIds: new Set(["aoi"]),
    zone: ZONE,
    at: HERE,
    told: HERE,
    quiet: false,
  };
  return { asked, list, queryClient, open, watch, shown, sight, server, memory: () => memory };
}

const old = NOW - 5 * DAY_MS;
const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

describe("asking", () => {
  it("asks nothing while the device does not share, before the server took a position, or while it is quiet", async () => {
    const { watch, sight, list } = world([posted("a", old)]);
    for (const more of [{ at: null }, { told: null }, { quiet: true }]) {
      watch.see({ ...sight, ...more });
      await pass(10 * 60_000);
    }
    expect(list).not.toHaveBeenCalled();
  });

  it("asks once a cell and day, one after the other, for the cell and never for the point", async () => {
    const { watch, open, queryClient, sight, asked } = world([]);
    watch.see(sight);
    await pass(0);
    expect(asked).toHaveLength(1);
    await pass(ECHO_ASK_GAP_MS);
    expect(asked).toHaveLength(2);
    await pass(60_000);
    expect(asked).toHaveLength(4);
    // Moving about in the cell, a reconnect and hours change nothing.
    watch.see({ ...sight, at: north(20), told: north(20) });
    watch.see({ ...sight, quiet: true });
    watch.see(sight);
    await queryClient.invalidateQueries();
    await pass(3 * 3_600_000);
    expect(asked).toHaveLength(4);
    // Nor does the map being closed and opened again.
    watch.stop();
    const again = open();
    again.see(sight);
    await pass(60_000);
    again.stop();
    expect(asked).toHaveLength(4);
    expect(new Set(asked.map(({ bounds }) => JSON.stringify(bounds))).size).toBe(1);
    await pass(DAY_MS);
    watch.see(sight);
    await pass(60_000);
    expect(asked).toHaveLength(8);
  });

  it("asks about where the server last took the device to be, not where it is now", async () => {
    const { watch, sight, asked } = world([]);
    watch.see({ ...sight, at: north(5_000) });
    await pass(60_000);
    for (const { bounds } of asked) {
      expect(bounds?.southWest.lat).toBeLessThan(HERE.lat);
      expect(bounds?.northEast.lat).toBeGreaterThan(HERE.lat);
    }
    expect(asked).toHaveLength(4);
  });

  it("asks of few cells of a fast ride", async () => {
    const { watch, sight, asked } = world([]);
    for (let second = 0; second < 300; second += 5) {
      const at = north(second * 25);
      watch.see({ ...sight, at, told: at });
      await pass(5_000);
    }
    const cells = new Set(asked.map(({ bounds }) => JSON.stringify(bounds)));
    expect(cells.size).toBeLessThanOrEqual(300_000 / ECHO_CELL_GAP_MS + 1);
    expect(asked.length).toBeLessThanOrEqual(4 * cells.size);
  });

  it("waits after a request that failed", async () => {
    const { watch, sight, list } = world([]);
    list.mockRejectedValueOnce(new Error("offline"));
    watch.see(sight);
    await pass(50_000);
    expect(list).toHaveBeenCalledTimes(1);
    await pass(60_000);
    expect(list.mock.calls.length).toBeGreaterThan(1);
  });
});

describe("showing", () => {
  it("shows one at a time, for a moment, with a pause between", async () => {
    const { watch, sight, shown, memory } = world([
      posted("a", old),
      posted("b", old, { point: north(30) }),
    ]);
    watch.see(sight);
    await pass(100);
    expect(shown).toEqual(["a"]);
    // Its time runs from when it stands on the map.
    await pass(5 * 60_000);
    expect(shown).toEqual(["a"]);
    expect(memory()).toEqual({});
    watch.drawn("activity:a");
    expect(Object.keys(memory())).toEqual(["activity:a"]);
    await pass(ECHO_LASTS_MS);
    expect(shown).toEqual(["a", null]);
    await pass(60_000);
    expect(shown).toEqual(["a", null]);
    await pass(3 * 60_000);
    expect(shown).toEqual(["a", null, "b"]);
  });

  it("asks for the thing once more before it shows, and shows nothing that is gone by then", async () => {
    const { watch, sight, shown, server, asked, list } = world([posted("a", old)]);
    list.mockImplementationOnce(async (request) => {
      asked.push(request);
      const happenings = [...server];
      // Taken back right after, and the event about it is lost.
      server.length = 0;
      return { happenings };
    });
    watch.see(sight);
    await pass(5 * 60_000);
    expect(asked.some(({ whereId }) => whereId === "w-a")).toBe(true);
    expect(shown).toEqual([]);
  });

  it("goes at once when it is taken back while it shows, one thing or all of a person", async () => {
    for (const event of [
      { case: "goneWhereId", value: "w-a" },
      { case: "goneUserId", value: "aoi" },
    ] as const) {
      const { watch, sight, shown, server, queryClient } = world([posted("a", old)]);
      watch.see(sight);
      await pass(100);
      watch.drawn("activity:a");
      expect(shown).toEqual(["a"]);
      server.length = 0;
      applyFeedEvent(queryClient, "ja", { event, goneReadNumber: 0n });
      await pass(0);
      expect(shown).toEqual(["a", null]);
      await pass(DAY_MS);
      expect(shown).toEqual(["a", null]);
      watch.stop();
    }
  });

  it("draws from what that call answers and from nothing else that is pushed or held", async () => {
    const { watch, sight, shown, queryClient } = world([]);
    watch.see(sight);
    await pass(60_000);
    // Pushed into every listing, but the call does not give it.
    applyFeedEvent(queryClient, "ja", {
      event: {
        case: "happened",
        value: create(feed.HappenedSchema, { ja: posted("pushed", old) }),
      },
      goneReadNumber: 0n,
    });
    watch.see(sight);
    await pass(10 * 60_000);
    expect(shown).toEqual([]);
  });

  it("goes when something else begins, and when the viewer walked on before it could show", async () => {
    const { watch, sight, shown } = world([posted("a", old)]);
    watch.see(sight);
    await pass(100);
    watch.see({ ...sight, at: north(400) });
    expect(shown).toEqual(["a", null]);
    watch.see(sight);
    await pass(100);
    expect(shown).toEqual(["a", null, "a"]);
    watch.see({ ...sight, quiet: true });
    expect(shown).toEqual(["a", null, "a", null]);
  });
});
