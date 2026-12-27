import type { Client } from "@connectrpc/connect";
import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { create, notes } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { journal } from "../query";
import { noteLoader } from "./batch";
import { notesKeys } from "./keys";
import { applyNotesEvent } from "./live";
import { recountNotes } from "./recount";
import type { TimelineData } from "./timeline";

const home = notesKeys.timeline({ kind: "home" });

const note = (id: string, likeCount: bigint, extra: { text?: string; apart?: bigint } = {}) =>
  create(notes.NoteSchema, {
    id,
    text: extra.text ?? "",
    counters: create(notes.NoteCountersSchema, { noteId: id, likeCount }),
    countersApart: extra.apart ? { likeCount: extra.apart } : undefined,
  });

const timeline = (...shown: notes.Note[]): TimelineData => ({
  pages: [
    {
      entries: shown.map((item) => create(notes.TimelineEntrySchema, { note: item })),
      nextCursor: "",
    },
  ],
  pageParams: [""],
});

/** A server whose answers wait until `answer` is called with what it has then. */
function server() {
  const calls: { ids: string[]; answer: (...held: notes.Note[]) => void; fail: () => void }[] = [];
  const client = () =>
    ({
      batchGetNotes: ({ noteIds }: { noteIds: string[] }) =>
        new Promise((resolve, reject) =>
          calls.push({
            ids: noteIds,
            answer: (...held) => resolve({ notes: held }),
            fail: () => reject(new Error("offline")),
          }),
        ),
    }) as unknown as Client<typeof notes.NoteService>;
  return { load: noteLoader(client), calls };
}

const likes = (queryClient: QueryClient) =>
  queryClient
    .getQueryData<TimelineData>(home)
    ?.pages[0]?.entries.map((entry) => [entry.note?.id, entry.note?.counters?.likeCount]);

const called = (calls: unknown[], times: number) =>
  vi.waitFor(() => expect(calls).toHaveLength(times));

describe("the numbers after the viewer's own block or follow", () => {
  it("changes the numbers of every note held, and neither its words nor the rows", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(home, timeline(note("a", 3n, { text: "読んでる" }), note("b", 1n)));
    const api = server();
    recountNotes(queryClient, api.load);
    await called(api.calls, 1);
    expect(api.calls[0]?.ids).toEqual(["a", "b"]);
    // `b` may not be seen any more: its row stays until the timeline is read.
    api.calls[0]?.answer(note("a", 2n, { text: "べつの言葉", apart: -1n }));
    await vi.waitFor(() =>
      expect(likes(queryClient)).toEqual([
        ["a", 2n],
        ["b", 1n],
      ]),
    );
    expect(queryClient.getQueryData<TimelineData>(home)?.pages[0]?.entries[0]?.note?.text).toBe(
      "読んでる",
    );
    // The next push is everybody's number: the distance came along.
    applyNotesEvent(queryClient, {
      case: "countersChanged",
      value: create(notes.NoteCountersSchema, { noteId: "a", likeCount: 4n }),
    });
    expect(likes(queryClient)?.[0]).toEqual(["a", 3n]);
  });

  it("keeps a push that came while the numbers were being read", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(home, timeline(note("a", 3n)));
    const api = server();
    recountNotes(queryClient, api.load);
    await called(api.calls, 1);
    applyNotesEvent(queryClient, {
      case: "countersChanged",
      value: create(notes.NoteCountersSchema, { noteId: "a", likeCount: 5n }),
    });
    api.calls[0]?.answer(note("a", 2n, { apart: -1n }));
    await vi.waitFor(() => expect(likes(queryClient)).toEqual([["a", 4n]]));
  });

  it("asks again for what a read that began before brings", async () => {
    const queryClient = new QueryClient();
    let land: (data: TimelineData) => void = () => {};
    const observer = new QueryObserver(queryClient, {
      queryKey: home,
      queryFn: () => new Promise<TimelineData>((resolve) => (land = resolve)),
      persister: journal,
    });
    const stop = observer.subscribe(() => {});
    const api = server();
    recountNotes(queryClient, api.load);
    land(timeline(note("late", 3n)));
    await called(api.calls, 1);
    api.calls[0]?.answer(note("late", 2n));
    await vi.waitFor(() => expect(likes(queryClient)).toEqual([["late", 2n]]));
    stop();
  });

  it("reads once more, not once each, when several people are followed while it reads", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(home, timeline(note("a", 0n)));
    const api = server();
    recountNotes(queryClient, api.load);
    await called(api.calls, 1);
    recountNotes(queryClient, api.load);
    recountNotes(queryClient, api.load);
    api.calls[0]?.answer(note("a", 1n));
    await called(api.calls, 2);
    api.calls[1]?.answer(note("a", 3n));
    await vi.waitFor(() => expect(likes(queryClient)).toEqual([["a", 3n]]));
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(api.calls).toHaveLength(2);
  });

  it("leaves the numbers when they cannot be read, and reads them the next time", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(home, timeline(note("a", 3n)));
    const api = server();
    recountNotes(queryClient, api.load);
    await called(api.calls, 1);
    api.calls[0]?.fail();
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(likes(queryClient)).toEqual([["a", 3n]]);
    recountNotes(queryClient, api.load);
    await called(api.calls, 2);
  });

  it("reads an open conversation again, and leaves a list with people to follow in it for its next showing", () => {
    const queryClient = new QueryClient();
    const reads = vi.fn(() => new Promise<never>(() => {}));
    const watch = (queryKey: readonly unknown[]) =>
      new QueryObserver<unknown>(queryClient, {
        queryKey,
        queryFn: reads,
        initialData: {},
        staleTime: Number.POSITIVE_INFINITY,
      }).subscribe(() => {});
    const stops = [watch(notesKeys.likers("a"))];
    recountNotes(queryClient, server().load);
    expect(reads).not.toHaveBeenCalled();
    expect(queryClient.getQueryState(notesKeys.likers("a"))?.isInvalidated).toBe(true);
    stops.push(watch(notesKeys.thread("a")));
    recountNotes(queryClient, server().load);
    expect(reads).toHaveBeenCalledTimes(1);
    for (const stop of stops) stop();
  });
});
