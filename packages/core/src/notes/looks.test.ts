import { QueryClient } from "@tanstack/query-core";
import { create, notes } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addPostedNote } from "./cache";
import { hintTimelines } from "./hints";
import { notesKeys, type TimelineSource } from "./keys";
import { type FollowedTimeline, followTimeline, type WaitingNotes } from "./looks";
import type { TimelineData, TimelinePage } from "./timeline";

/** Notes whose ID begins with "my" are the reader's. */
const note = (id: string) =>
  create(notes.NoteSchema, { id, text: id, author: { id: id.startsWith("my") ? "me" : "other" } });
const page = (...ids: string[]): TimelinePage => ({
  entries: ids.map((id) => create(notes.TimelineEntrySchema, { note: note(id) })),
  nextCursor: "",
});

const open: FollowedTimeline[] = [];

function following(source: TimelineSource, first: TimelinePage | null = page("a")) {
  const queryClient = new QueryClient();
  const key = notesKeys.timeline(source);
  const arrive = (at: TimelinePage) =>
    queryClient.setQueryData<TimelineData>(key, { pages: [at], pageParams: [""] });
  if (first) arrive(first);
  const read = vi.fn<() => Promise<TimelinePage>>(async () => page("b", "a"));
  const now: { waiting: WaitingNotes | null } = { waiting: null };
  const start = () => {
    const timeline = followTimeline({
      queryClient,
      source,
      viewerId: () => "me",
      read,
      onWaiting: (waiting) => {
        now.waiting = waiting;
      },
    });
    open.push(timeline);
    return timeline;
  };
  const shown = () =>
    queryClient
      .getQueryData<TimelineData>(key)
      ?.pages.flatMap((at) => at.entries.map((entry) => entry.note?.id));
  return { queryClient, arrive, read, now, start, shown };
}

describe("a timeline on screen", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    for (const timeline of open.splice(0)) timeline.end();
    vi.useRealTimers();
  });

  it.each<TimelineSource>([{ kind: "home" }, { kind: "global" }, { kind: "hashtag", tag: "夏" }])(
    "looks on a hint, and what it finds waits until it is asked for: $kind",
    async (source) => {
      const { now, start, shown } = following(source);
      start();
      hintTimelines();
      await vi.advanceTimersByTimeAsync(3000);
      expect(now.waiting?.count).toBe(1);
      expect(shown()).toEqual(["a"]);
      now.waiting?.show();
      await vi.advanceTimersByTimeAsync(0);
      expect(now.waiting).toBeNull();
      expect(shown()).toEqual(["b", "a"]);
    },
  );

  it("looks once for a burst of hints", async () => {
    const { read, start } = following({ kind: "global" });
    start();
    for (let i = 0; i < 5; i++) hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("looks again after a look that a hint came in", async () => {
    const { read, start, now } = following({ kind: "global" });
    let answer: (at: TimelinePage) => void = () => {};
    read.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(read).toHaveBeenCalledTimes(1);
    answer(page("a"));
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(0);
    expect(read).toHaveBeenCalledTimes(2);
    expect(now.waiting?.count).toBe(1);
  });

  it("answers a hint that came before its first page once the page is there", async () => {
    const { arrive, read, start, now } = following({ kind: "global" }, null);
    const timeline = start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(read).not.toHaveBeenCalled();
    arrive(page("a"));
    timeline.loaded();
    await vi.advanceTimersByTimeAsync(0);
    expect(now.waiting?.count).toBe(1);
  });

  it("looks as it comes back after a while, and not after a moment", async () => {
    const { read, start } = following({ kind: "global" });
    await vi.advanceTimersByTimeAsync(5000);
    start().end();
    await vi.advanceTimersByTimeAsync(0);
    expect(read).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(31_000);
    start();
    await vi.advanceTimersByTimeAsync(0);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("puts what is new on top when the reader asks, with what was waiting", async () => {
    const { now, read, start, shown } = following({ kind: "global" });
    const timeline = start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(now.waiting).not.toBeNull();
    read.mockResolvedValue(page("c", "b", "a"));
    await timeline.refresh();
    expect(now.waiting).toBeNull();
    expect(shown()).toEqual(["c", "b", "a"]);
  });

  it("shows a note the reader wrote elsewhere at once, and the others around it on the press", async () => {
    const { now, read, start, shown } = following({ kind: "global" });
    read.mockResolvedValue(page("c", "my1", "b", "a"));
    start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(shown()).toEqual(["my1", "a"]);
    expect(now.waiting?.count).toBe(2);
    // The next look counts the same ones.
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(shown()).toEqual(["my1", "a"]);
    expect(now.waiting?.count).toBe(2);
    now.waiting?.show();
    await vi.advanceTimersByTimeAsync(0);
    expect(now.waiting).toBeNull();
    expect(shown()).toEqual(["c", "my1", "b", "a"]);
  });

  it("shows it at once where more arrived than a page holds too", async () => {
    const { now, read, start, shown } = following({ kind: "global" });
    read.mockResolvedValue({ ...page("c", "my1", "b"), nextCursor: "more" });
    start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(shown()).toEqual(["my1", "a"]);
    expect(now.waiting).toMatchObject({ count: undefined });
    now.waiting?.show();
    await vi.advanceTimersByTimeAsync(0);
    expect(shown()).toEqual(["c", "my1", "b"]);
  });

  it("shows what is new at once when nothing of what was there is left", async () => {
    const { now, read, start, shown } = following({ kind: "home" });
    read.mockResolvedValue(page("c", "b"));
    start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(shown()).toEqual(["c", "b"]);
    expect(now.waiting).toBeNull();
  });

  it("keeps what waits when the reader posts meanwhile", async () => {
    const { queryClient, now, read, start, shown } = following({ kind: "home" });
    start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(now.waiting?.count).toBe(1);
    addPostedNote(queryClient, note("my1"), {});
    expect(shown()).toEqual(["my1", "a"]);
    read.mockResolvedValue(page("my1", "b", "a"));
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(now.waiting?.count).toBe(1);
    now.waiting?.show();
    await vi.advanceTimersByTimeAsync(0);
    expect(shown()).toEqual(["my1", "b", "a"]);
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(now.waiting).toBeNull();
  });

  it("does not move a note of somebody's that the reader renoted until the press", async () => {
    const { now, read, start, shown } = following({ kind: "home" }, page("b", "a"));
    const renoted = create(notes.TimelineEntrySchema, {
      note: note("a"),
      renote: { user: { id: "me" }, renotedAt: { seconds: 10n, nanos: 0 } },
    });
    read.mockResolvedValue({ entries: [renoted, ...page("b").entries], nextCursor: "" });
    start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(shown()).toEqual(["b", "a"]);
    expect(now.waiting?.count).toBe(1);
  });

  it("tells the reader who asked that it could not be read, and keeps quiet when nobody did", async () => {
    const { now, read, start } = following({ kind: "global" });
    read.mockRejectedValue(new Error("away"));
    const timeline = start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(read).toHaveBeenCalledTimes(1);
    expect(now.waiting).toBeNull();
    await expect(timeline.refresh()).rejects.toThrow("away");
  });

  it("takes what waits with it as it leaves, and looks no more", async () => {
    const { now, read, start, shown } = following({ kind: "global" });
    const timeline = start();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    timeline.end();
    expect(now.waiting).toBeNull();
    hintTimelines();
    await vi.advanceTimersByTimeAsync(3000);
    expect(read).toHaveBeenCalledTimes(1);
    expect(shown()).toEqual(["a"]);
  });
});
