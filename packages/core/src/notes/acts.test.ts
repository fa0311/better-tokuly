import type { Client } from "@connectrpc/connect";
import { QueryClient } from "@tanstack/query-core";
import { create, notes } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { deleteNote, toggleNote } from "./acts";
import { notesKeys } from "./keys";
import type { TimelineData } from "./timeline";

const home = notesKeys.timeline({ kind: "home" });

function note(liked = false) {
  return create(notes.NoteSchema, {
    id: "n",
    text: "ねこ",
    viewer: { liked },
    counters: { noteId: "n", likeCount: liked ? 4n : 3n },
  });
}

function onScreen(shown: notes.Note) {
  const queryClient = new QueryClient();
  queryClient.setQueryData<TimelineData>(home, {
    pages: [{ entries: [create(notes.TimelineEntrySchema, { note: shown })], nextCursor: "" }],
    pageParams: [""],
  });
  const card = () => queryClient.getQueryData<TimelineData>(home)?.pages[0]?.entries[0]?.note;
  return {
    queryClient,
    seen: () => ({ liked: card()?.viewer?.liked, likes: card()?.counters?.likeCount }),
  };
}

const server = (methods: Record<string, unknown>) =>
  methods as unknown as Client<typeof notes.NoteService>;

describe("a like", () => {
  it("shows at once, then with the server's count", async () => {
    const { queryClient, seen } = onScreen(note());
    let answer = (_: unknown) => {};
    const client = server({
      likeNote: () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    });
    const liking = toggleNote(queryClient, client, note(), "like");
    expect(seen()).toEqual({ liked: true, likes: 4n });
    answer({ counters: create(notes.NoteCountersSchema, { noteId: "n", likeCount: 9n }) });
    expect(await liking).toBe(true);
    expect(seen()).toEqual({ liked: true, likes: 9n });
  });

  it("is taken back when it is refused, and the refusal is thrown on", async () => {
    const { queryClient, seen } = onScreen(note());
    const client = server({ likeNote: () => Promise.reject(new Error("no")) });
    await expect(toggleNote(queryClient, client, note(), "like")).rejects.toThrow("no");
    expect(seen()).toEqual({ liked: false, likes: 3n });
  });

  it("of a liked note takes the like off, and the list of who liked it is read again", async () => {
    const { queryClient, seen } = onScreen(note(true));
    queryClient.setQueryData(notesKeys.likers("n"), []);
    const unlikeNote = vi.fn(async () => ({}));
    expect(await toggleNote(queryClient, server({ unlikeNote }), note(true), "like")).toBe(false);
    expect(unlikeNote).toHaveBeenCalledWith({ noteId: "n" });
    expect(seen().liked).toBe(false);
    expect(queryClient.getQueryState(notesKeys.likers("n"))?.isInvalidated).toBe(true);
  });
});

describe("deleting a note", () => {
  it("hides it once the server has deleted it", async () => {
    const hide = vi.fn();
    const refused = server({ deleteNote: () => Promise.reject(new Error("no")) });
    const { queryClient } = onScreen(note());
    await expect(deleteNote(queryClient, refused, "n", { held: note(), hide })).rejects.toThrow();
    expect(hide).not.toHaveBeenCalled();
    await deleteNote(queryClient, server({ deleteNote: async () => ({}) }), "n", {
      held: note(),
      hide,
    });
    expect(hide).toHaveBeenCalledWith("n");
  });

  it("works with the ID alone, also when the note can no longer be read", async () => {
    const hide = vi.fn();
    const client = server({
      batchGetNotes: async () => ({ notes: [] }),
      deleteNote: async () => ({}),
    });
    await deleteNote(new QueryClient(), client, "n", { hide });
    expect(hide).toHaveBeenCalledWith("n");
  });

  it("with its words kept as a draft it is hidden the same way, and the drafts are read again", async () => {
    const hide = vi.fn();
    const redraftNote = vi.fn(async () => ({}));
    const { queryClient } = onScreen(note());
    queryClient.setQueryData(notesKeys.drafts, []);
    await deleteNote(queryClient, server({ redraftNote }), "n", {
      held: note(),
      hide,
      toDrafts: true,
    });
    expect(redraftNote).toHaveBeenCalledWith({ noteId: "n" });
    expect(hide).toHaveBeenCalledWith("n");
    expect(queryClient.getQueryState(notesKeys.drafts)?.isInvalidated).toBe(true);
  });
});
