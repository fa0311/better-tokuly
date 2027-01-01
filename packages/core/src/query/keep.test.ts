import { QueryClient } from "@tanstack/query-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { engagementKeys } from "../engagement";
import { noteSubject, notesKeys } from "../notes";
import { type KeptStore, keepQueries } from "./keep";

const viewer = { handle: "haru" };
const UNREAD = ["chat", "unread"];

function disk(text?: string) {
  const held = { text, writes: 0 };
  const store: KeptStore = {
    read: async () => held.text,
    write: (next) => {
      held.text = next;
      held.writes++;
    },
    remove: () => {
      held.text = undefined;
    },
  };
  return { held, store };
}

describe("keeping the query cache", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("writes what changed a little later, once, and puts it back to be read again", async () => {
    const { held, store } = disk();
    const client = new QueryClient();
    const keeping = keepQueries(client, viewer, store);
    await keeping.restored;
    client.setQueryData(UNREAD, { total: 1n });
    client.setQueryData(UNREAD, { total: 2n });
    client.setQueryData(["notes", "timeline", "home"], { pages: [], pageParams: [] });
    expect(held.writes).toBe(0);
    vi.advanceTimersByTime(3_000);
    expect(held.writes).toBe(1);
    keeping.stop();

    const next = new QueryClient();
    await keepQueries(next, viewer, store).restored;
    expect(next.getQueryData(UNREAD)).toEqual({ total: 2n });
    expect(next.getQueryState(UNREAD)?.isInvalidated).toBe(true);
    // A timeline looks for what is new by itself: read again whole, its rows would jump.
    expect(next.getQueryState(["notes", "timeline", "home"])?.isInvalidated).toBe(false);
  });

  it("keeps the reactions to the home timeline's first page with it, and no others", async () => {
    const { store } = disk();
    const reactionsTo = (id: string) => engagementKeys.subject(noteSubject(id));
    const page = (id: string) => ({ entries: [{ note: { id } }], nextCursor: "" });
    const client = new QueryClient();
    const keeping = keepQueries(client, viewer, store);
    await keeping.restored;
    client.setQueryData(notesKeys.timeline({ kind: "home" }), {
      pages: [page("n1"), page("n2")],
      pageParams: ["", "2"],
    });
    for (const id of ["n1", "n2", "elsewhere"])
      client.setQueryData(reactionsTo(id), { reactions: [{ emoji: "🎉", count: 1 }] });
    keeping.flush();
    keeping.stop();

    const next = new QueryClient();
    await keepQueries(next, viewer, store).restored;
    expect(next.getQueryData(reactionsTo("n1"))).toEqual({
      reactions: [{ emoji: "🎉", count: 1 }],
    });
    // Shown as they were, and read again.
    expect(next.getQueryState(reactionsTo("n1"))?.isInvalidated).toBe(true);
    expect(next.getQueryData(reactionsTo("n2"))).toBeUndefined();
    expect(next.getQueryData(reactionsTo("elsewhere"))).toBeUndefined();
  });

  it("leaves what the server answered meanwhile as it is", async () => {
    const { held, store } = disk();
    const first = new QueryClient();
    const keeping = keepQueries(first, viewer, store);
    await keeping.restored;
    first.setQueryData(UNREAD, { total: 1n });
    keeping.flush();
    expect(held.writes).toBe(1);

    vi.advanceTimersByTime(10);
    const next = new QueryClient();
    next.setQueryData(["social", "friends"], ["mio"]);
    next.setQueryData(UNREAD, { total: 5n });
    await keepQueries(next, viewer, store).restored;
    expect(next.getQueryData(UNREAD)).toEqual({ total: 5n });
    expect(next.getQueryState(["social", "friends"])?.isInvalidated).toBe(false);
  });

  it("writes out of view only when the app leaves the screen", async () => {
    const { held, store } = disk();
    const client = new QueryClient();
    let inView = false;
    const keeping = keepQueries(client, viewer, store, () => inView);
    await keeping.restored;
    client.setQueryData(UNREAD, { total: 1n });
    vi.advanceTimersByTime(3_000);
    expect(held.writes).toBe(0);
    inView = true;
    client.setQueryData(UNREAD, { total: 2n });
    vi.advanceTimersByTime(3_000);
    expect(held.writes).toBe(1);
    client.setQueryData(UNREAD, { total: 3n });
    keeping.flush();
    expect(held.writes).toBe(2);
  });

  it("writes nothing once it stopped, and survives a disk that fails", async () => {
    const { held, store } = disk();
    const client = new QueryClient();
    const keeping = keepQueries(client, viewer, {
      ...store,
      read: () => Promise.reject(new Error("no storage")),
    });
    await keeping.restored;
    client.setQueryData(UNREAD, { total: 1n });
    keeping.stop();
    keeping.flush();
    vi.advanceTimersByTime(3_000);
    expect(held.writes).toBe(0);
  });
});
