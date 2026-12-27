import { QueryClient } from "@tanstack/query-core";
import { create, notes } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { notesKeys } from "./keys";
import { applyNotesEvent } from "./live";
import type { TimelineData } from "./timeline";

function cached(replyCount: bigint) {
  const queryClient = new QueryClient();
  const note = create(notes.NoteSchema, { id: "n", counters: { noteId: "n", replyCount } });
  queryClient.setQueryData<TimelineData>(notesKeys.timeline({ kind: "home" }), {
    pages: [{ entries: [create(notes.TimelineEntrySchema, { note })], nextCursor: "" }],
    pageParams: [""],
  });
  return queryClient;
}

const counters = (replyCount: bigint): notes.NotesEvent["event"] => ({
  case: "countersChanged",
  value: create(notes.NoteCountersSchema, { noteId: "n", replyCount }),
});

describe("applyNotesEvent", () => {
  it("puts pushed counters into the cache and hints when a note on screen got a reply", () => {
    const queryClient = cached(1n);
    expect(applyNotesEvent(queryClient, counters(2n))).toEqual({ hint: true });
    const data = queryClient.getQueryData<TimelineData>(notesKeys.timeline({ kind: "home" }));
    expect(data?.pages[0]?.entries[0]?.note?.counters?.replyCount).toBe(2n);
    expect(applyNotesEvent(queryClient, counters(2n))).toEqual({});
  });

  it("shows the viewer's own counters: as far from the pushed ones as they last were", () => {
    const note = create(notes.NoteSchema, {
      id: "n",
      counters: { noteId: "n", replyCount: 3n, likeCount: 0n, clipCount: 0n },
      countersApart: { replyCount: 1n, likeCount: -1n, clipCount: -1n },
    });
    const queryClient = new QueryClient();
    queryClient.setQueryData(notesKeys.note("n"), note);
    const shown = () => queryClient.getQueryData<notes.Note>(notesKeys.note("n"))?.counters;
    const push = (replyCount: bigint, likeCount: bigint) =>
      applyNotesEvent(queryClient, {
        case: "countersChanged",
        value: create(notes.NoteCountersSchema, {
          noteId: "n",
          replyCount,
          likeCount,
          clipCount: 3n,
        }),
      });
    push(4n, 2n);
    expect(shown()).toMatchObject({ replyCount: 5n, likeCount: 1n, clipCount: 2n });
    // Whoever is hidden from them took their like back: never below nothing.
    push(4n, 0n);
    expect(shown()).toMatchObject({ replyCount: 5n, likeCount: 0n });
  });

  it("is no hint when only everybody's number caught up with the viewer's", () => {
    const queryClient = cached(2n);
    queryClient.setQueryData<TimelineData>(notesKeys.timeline({ kind: "home" }), (data) => {
      const note = data?.pages[0]?.entries[0]?.note;
      if (!data || !note) return data;
      const apart = create(notes.NoteCountersApartSchema, { replyCount: -1n });
      const entry = create(notes.TimelineEntrySchema, { note: { ...note, countersApart: apart } });
      return { ...data, pages: [{ entries: [entry], nextCursor: "" }] };
    });
    expect(applyNotesEvent(queryClient, counters(3n))).toEqual({});
    expect(applyNotesEvent(queryClient, counters(4n))).toEqual({ hint: true });
  });

  it("has a note read again when Tokuly Bot has answered it", () => {
    expect(applyNotesEvent(new QueryClient(), { case: "botAnswerChangedId", value: "n" })).toEqual({
      refresh: "n",
    });
  });

  it("asks for the note when the viewer's counters may be further from everybody's", () => {
    expect(applyNotesEvent(new QueryClient(), { case: "countersOutdatedId", value: "n" })).toEqual({
      refresh: "n",
    });
  });

  it("leaves deletions and edits to the app", () => {
    const queryClient = new QueryClient();
    expect(applyNotesEvent(queryClient, { case: "noteDeletedId", value: "n" })).toEqual({
      deleted: "n",
    });
    expect(
      applyNotesEvent(queryClient, {
        case: "noteEdited",
        value: create(notes.NoteEditedSchema, { noteId: "n" }),
      }),
    ).toEqual({ refresh: "n" });
  });
});
