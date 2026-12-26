import type { Client } from "@connectrpc/connect";
import { QueryClient } from "@tanstack/query-core";
import { create, notes } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { noteLoader, readNoteAgain } from "./batch";
import { notesKeys } from "./keys";
import { applyNotesEvent } from "./live";
import type { TimelineData } from "./timeline";

const note = (id: string, text: string, editedSeconds = 0n) =>
  create(notes.NoteSchema, {
    id,
    text,
    editedAt: editedSeconds ? { seconds: editedSeconds } : undefined,
    counters: { noteId: id, likeCount: 1n },
  });

/** A server that has `held` and answers every `BatchGetNotes` with those it is asked for. */
function server(held: notes.Note[]) {
  const asked: string[][] = [];
  const client = () =>
    ({
      batchGetNotes: async ({ noteIds }: { noteIds: string[] }) => {
        asked.push(noteIds);
        return { notes: held.filter((item) => noteIds.includes(item.id)) };
      },
    }) as unknown as Client<typeof notes.NoteService>;
  return { load: noteLoader(client), asked };
}

function onScreen(...shown: notes.Note[]) {
  const queryClient = new QueryClient();
  queryClient.setQueryData<TimelineData>(notesKeys.timeline({ kind: "home" }), {
    pages: [
      {
        entries: shown.map((item) => create(notes.TimelineEntrySchema, { note: item })),
        nextCursor: "",
      },
    ],
    pageParams: [""],
  });
  return queryClient;
}

const texts = (queryClient: QueryClient) =>
  queryClient
    .getQueryData<TimelineData>(notesKeys.timeline({ kind: "home" }))
    ?.pages[0]?.entries.map((entry) => entry.note?.text);

describe("reading a note again", () => {
  it("shows the words of an edit made before the topic took effect", async () => {
    const queryClient = onScreen(note("n", "前の言葉"));
    const api = server([note("n", "直した言葉", 5n)]);
    await expect(readNoteAgain(queryClient, api.load, "n")).resolves.toBe(false);
    expect(texts(queryClient)).toEqual(["直した言葉"]);
  });

  it("says a note deleted before the topic took effect is gone", async () => {
    const queryClient = onScreen(note("n", "消された"));
    const api = server([]);
    await expect(readNoteAgain(queryClient, api.load, "n")).resolves.toBe(true);
  });

  it("reads the cards that appear together in one request", async () => {
    const api = server([note("a", "a"), note("b", "b")]);
    const [a, b] = await Promise.all([api.load("a"), api.load("b"), api.load("a")]);
    expect([a?.id, b?.id]).toEqual(["a", "b"]);
    expect(api.asked).toEqual([["a", "b"]]);
  });

  it("replaces a read of the note's own query that began before", async () => {
    const queryClient = new QueryClient();
    const api = server([note("n", "新しい")]);
    let answer: (value: notes.Note) => void = () => {};
    const older = vi.fn(() => new Promise<notes.Note>((resolve) => (answer = resolve)));
    const first = queryClient.fetchQuery({ queryKey: notesKeys.note("n"), queryFn: older });
    queryClient
      .getQueryCache()
      .find({ queryKey: notesKeys.note("n") })
      ?.setOptions({
        queryKey: notesKeys.note("n"),
        queryFn: () => api.load("n"),
      });
    await readNoteAgain(queryClient, api.load, "n");
    answer(note("n", "古い"));
    await first.catch(() => {});
    await vi.waitFor(() =>
      expect(queryClient.getQueryData<notes.Note>(notesKeys.note("n"))?.text).toBe("新しい"),
    );
  });

  /** Reads of the note answered by hand, in any order. */
  function byHand() {
    const answers: ((value: notes.Note) => void)[] = [];
    return { load: () => new Promise<notes.Note>((resolve) => answers.push(resolve)), answers };
  }
  const counted = (text: string, replyCount: bigint, apart: bigint, edited = 0n) => ({
    ...note("n", text, edited),
    counters: create(notes.NoteCountersSchema, { noteId: "n", replyCount }),
    countersApart: create(notes.NoteCountersApartSchema, { replyCount: apart }),
  });
  const replies = (queryClient: QueryClient) => {
    const data = queryClient.getQueryData<TimelineData>(notesKeys.timeline({ kind: "home" }));
    return data?.pages[0]?.entries[0]?.note?.counters?.replyCount;
  };
  const push = (queryClient: QueryClient, replyCount: bigint) =>
    applyNotesEvent(queryClient, {
      case: "countersChanged",
      value: create(notes.NoteCountersSchema, { noteId: "n", replyCount }),
    });

  it("takes the counters and how far they are from everybody's together", async () => {
    const queryClient = onScreen(counted("n", 5n, 0n));
    const api = server([counted("n", 4n, -1n)]);
    await readNoteAgain(queryClient, api.load, "n");
    expect(replies(queryClient)).toBe(4n);
    push(queryClient, 6n);
    expect(replies(queryClient)).toBe(5n);
  });

  it("keeps a push that came while the answer was on its way", async () => {
    const queryClient = onScreen(counted("n", 5n, 0n));
    const { load, answers } = byHand();
    const reading = readNoteAgain(queryClient, load, "n");
    push(queryClient, 7n);
    expect(replies(queryClient)).toBe(7n);
    answers[0]?.(counted("n", 4n, -1n));
    await reading;
    expect(replies(queryClient)).toBe(6n);
  });

  it("ends with the answer of a read that began after the last push", async () => {
    // What Tokuly Bot answered, a vote: a change `editedAt` does not tell of.
    const queryClient = onScreen(counted("v1", 1n, 0n));
    const { load, answers } = byHand();
    const reads = [1, 2, 3].map(() => readNoteAgain(queryClient, load, "n"));
    // One is on its way, and the others are the one after it.
    expect(answers).toHaveLength(1);
    answers[0]?.(counted("v2", 2n, 0n));
    await reads[0];
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    answers[1]?.(counted("v3", 3n, 0n));
    await Promise.all(reads);
    expect(texts(queryClient)).toEqual(["v3"]);
    expect(replies(queryClient)).toBe(3n);
    expect(answers).toHaveLength(2);
  });

  it("reads again after one that failed", async () => {
    const queryClient = onScreen(note("n", "前"));
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(note("n", "後"));
    const reads = [readNoteAgain(queryClient, load, "n"), readNoteAgain(queryClient, load, "n")];
    await expect(reads[0]).rejects.toThrow("offline");
    await expect(reads[1]).resolves.toBe(false);
    expect(texts(queryClient)).toEqual(["後"]);
  });
});
