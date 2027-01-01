import { QueryClient } from "@tanstack/query-core";
import { create, type MessageInitShape, notes } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { bumpCounter, mapNotes, withConfirmed, withToggle } from "./cache";
import { notesKeys } from "./keys";
import {
  countNewEntries,
  entryKey,
  lookForNewEntries,
  ownNoteOnTop,
  type TimelineData,
  type TimelinePage,
  withFreshEntries,
} from "./timeline";

const note = (id: string, extra: MessageInitShape<typeof notes.NoteSchema> = {}) =>
  create(notes.NoteSchema, { id, text: id, ...extra });
const entry = (id: string) => create(notes.TimelineEntrySchema, { note: note(id) });
const page = (ids: string[], nextCursor = ""): TimelinePage => ({
  entries: ids.map(entry),
  nextCursor,
});
const data = (...pages: TimelinePage[]): TimelineData => ({
  pages,
  pageParams: pages.map(() => ""),
});
const ids = (timeline: TimelineData) =>
  timeline.pages.map((item) => item.entries.map((row) => row.note?.id));

describe("new entries of a timeline", () => {
  it("counts the rows above the first one on screen", () => {
    expect(countNewEntries(data(page(["c", "b", "a"])), page(["e", "d", "c", "b"]))).toBe(2);
    expect(countNewEntries(data(page(["c", "b"])), page(["c", "b"]))).toBe(0);
  });

  it("cannot say how many when the fresh page does not reach the rows on screen", () => {
    expect(countNewEntries(data(page(["a"])), page(["z", "y", "x"]))).toBeUndefined();
  });

  it("treats an empty timeline as all new", () => {
    expect(countNewEntries(undefined, page(["b", "a"]))).toBe(2);
    expect(countNewEntries(data(page([])), page(["a"]))).toBe(1);
  });

  it("counts from the first row still there when the ones above it were deleted", () => {
    expect(countNewEntries(data(page(["c", "b", "a"])), page(["d", "b", "a"]))).toBe(1);
  });

  it("puts new rows on top and keeps the pages below", () => {
    const merged = withFreshEntries(
      data(page(["c", "b"], "more"), page(["a"])),
      page(["e", "d", "c"]),
    );
    expect(ids(merged)).toEqual([["e", "d", "c", "b"], ["a"]]);
    expect(merged.pages[0]?.nextCursor).toBe("more");
  });

  it("moves a note that came back to the top out of its old place", () => {
    // "a" was renoted again: it is new on top and must not show twice.
    const renoted = create(notes.TimelineEntrySchema, {
      note: note("a"),
      renote: { user: { id: "u1" }, renotedAt: { seconds: 10n, nanos: 0 } },
    });
    const merged = withFreshEntries(data(page(["c", "b"]), page(["a"])), {
      entries: [renoted, entry("c")],
      nextCursor: "",
    });
    expect(ids(merged)).toEqual([["a", "c", "b"], []]);
  });

  it("starts over from the fresh page when there is a gap", () => {
    expect(ids(withFreshEntries(data(page(["a"])), page(["z", "y"])))).toEqual([["z", "y"]]);
  });

  it("tells a renote row apart from the note's own row", () => {
    const plain = entry("a");
    const renoted = create(notes.TimelineEntrySchema, {
      note: note("a"),
      renote: { user: { id: "u1" }, renotedAt: { seconds: 10n, nanos: 0 } },
    });
    expect(entryKey(plain)).not.toBe(entryKey(renoted));
  });
});

describe("looking at a timeline kept from before", () => {
  const home = { kind: "home" } as const;
  const kept = (...pages: TimelinePage[]) => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(notesKeys.timeline(home), data(...pages));
    return queryClient;
  };
  const shown = (queryClient: QueryClient) =>
    ids(queryClient.getQueryData<TimelineData>(notesKeys.timeline(home))!);

  it("drops what is gone at once and leaves the new rows waiting", async () => {
    const queryClient = kept(page(["d", "c", "b", "a"], "more"));
    let tap: (yes: boolean) => void = () => {};
    const look = lookForNewEntries(
      queryClient,
      home,
      async () => page(["e", "d", "b"], "older"),
      () => new Promise<boolean>((resolve) => (tap = resolve)),
    );
    await new Promise((resolve) => setTimeout(resolve));
    // "c" was deleted; "a" is past what the page reaches.
    expect(shown(queryClient)).toEqual([["d", "b", "a"]]);
    tap(true);
    await look;
    expect(shown(queryClient)).toEqual([["e", "d", "b", "a"]]);
  });

  it("says that new rows wait, unless they were asked for or move nothing", async () => {
    const told = async (queryClient: QueryClient, fresh: TimelinePage, asked?: boolean) => {
      const take = vi.fn(() => false);
      await lookForNewEntries(queryClient, home, async () => fresh, take, { asked });
      return take.mock.calls[0];
    };
    const list = () => kept(page(["b", "a"]));
    expect(await told(list(), page(["c", "b", "a"]))).toEqual([1, false]);
    // More than one page holds.
    expect(await told(list(), page(["z", "y"], "more"))).toEqual([undefined, false]);
    expect(await told(list(), page(["c", "b", "a"]), true)).toEqual([1, true]);
    expect(await told(list(), page(["b", "a"]))).toEqual([0, true]);
    expect(await told(kept(page([])), page(["a"]))).toEqual([1, true]);
  });

  it("takes the server's copy of a row, and the end of a timeline that got shorter", async () => {
    const queryClient = kept(page(["b", "a"]));
    const edited = create(notes.TimelineEntrySchema, { note: note("b", { text: "edited" }) });
    await lookForNewEntries(
      queryClient,
      home,
      async () => ({ entries: [edited], nextCursor: "" }),
      () => true,
    );
    expect(shown(queryClient)).toEqual([["b"]]);
    expect(
      queryClient.getQueryData<TimelineData>(notesKeys.timeline(home))?.pages[0]?.entries[0]?.note
        ?.text,
    ).toBe("edited");
  });
});

describe("mapNotes", () => {
  it("updates a note wherever it sits, quoted notes included, and keeps the rest as it was", () => {
    const quoted = note("q");
    const quoting = note("x", {
      quote: create(notes.QuotedNoteSchema, { noteId: "q", note: quoted }),
    });
    const untouched = entry("other");
    const timeline = data({
      entries: [create(notes.TimelineEntrySchema, { note: quoting }), untouched],
      nextCursor: "",
    });

    const next = mapNotes(timeline, (item) =>
      item.id === "q" ? { ...item, text: "changed" } : item,
    );
    expect(next.pages[0]?.entries[0]?.note?.quote?.note?.text).toBe("changed");
    expect(next.pages[0]?.entries[1]).toBe(untouched);
    expect(mapNotes(timeline, (item) => item)).toBe(timeline);
  });
});

describe("bumpCounter", () => {
  it("moves one counter and never goes below zero", () => {
    const fresh = note("a");
    expect(bumpCounter(fresh, "likeCount", 1).likeCount).toBe(1n);
    expect(bumpCounter(fresh, "replyCount", -1).replyCount).toBe(0n);
    expect(bumpCounter(fresh, "likeCount", 1).noteId).toBe("a");
  });
});

describe("withToggle", () => {
  it("moves the mark and the count together, once", () => {
    const liked = withToggle(note("a"), "like", true);
    expect(liked.viewer?.liked).toBe(true);
    expect(liked.counters?.likeCount).toBe(1n);
    expect(withToggle(liked, "like", true)).toBe(liked);
    const undone = withToggle(liked, "like", false);
    expect(undone.viewer?.liked).toBe(false);
    expect(undone.counters?.likeCount).toBe(0n);
    expect(withToggle(note("b"), "renote", true).counters?.renoteCount).toBe(1n);
  });
});

describe("withConfirmed", () => {
  it("puts the mark back that a read from before the write took away (#1171)", () => {
    // Liked at once, then a read started before the like landed brought the old note back.
    const reread = note("a");
    const counters = { ...reread.counters!, likeCount: 1n };
    const confirmed = withConfirmed(reread, "like", true, counters);
    expect(confirmed.viewer?.liked).toBe(true);
    expect(confirmed.counters?.likeCount).toBe(1n);
    expect(withConfirmed(confirmed, "renote", true, undefined).viewer).toMatchObject({
      liked: true,
      renoted: true,
    });
  });
});

describe("the viewer's own new note", () => {
  const by = (id: string, author: string) =>
    create(notes.TimelineEntrySchema, { note: note(id, { author: { id: author } }) });
  const keys = (...entries: notes.TimelineEntry[]) => entries.map(entryKey);
  const posted = (entry: notes.TimelineEntry) => data({ ...page([]), posted: entryKey(entry) });

  it("is seen when it comes on top", () => {
    const old = by("old", "friend");
    const mine = by("new", "me");
    expect(ownNoteOnTop(keys(old), [mine, old], posted(mine))).toBe(true);
    expect(ownNoteOnTop([], [mine], posted(mine))).toBe(true);
  });

  it("is not one written elsewhere", () => {
    const old = by("old", "me");
    expect(ownNoteOnTop(keys(old), [by("new", "me"), old], posted(old))).toBe(false);
    expect(ownNoteOnTop(keys(old), [by("new", "me"), old], data(page([])))).toBe(false);
  });

  it("is not a friend's note, nor what the first page brought", () => {
    const old = by("old", "me");
    expect(ownNoteOnTop(keys(old), [by("new", "friend"), old], posted(old))).toBe(false);
    expect(ownNoteOnTop(undefined, [old], posted(old))).toBe(false);
    expect(ownNoteOnTop(keys(old), [old], posted(old))).toBe(false);
  });

  it("is not an older one that is first because the one above it was deleted", () => {
    const old = by("old", "me");
    expect(ownNoteOnTop(keys(by("gone", "friend"), old), [old], posted(old))).toBe(false);
  });
});
