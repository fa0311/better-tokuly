import type { QueryClient } from "@tanstack/query-core";
import type { notes } from "@tokuly/api";
import { type Engagement, prefetchEngagement, type Subject } from "../engagement";
import { noteSubject } from "./acts";
import type { ChannelTimelinePage } from "./channels";
import { notesKeys, type TimelineSource } from "./keys";
import { loadTimelinePage, type TimelineClients, type TimelinePage } from "./timeline";

type Read = readonly (notes.Note | null | undefined)[];

/**
 * The query of notes that are drawn as cards: it answers once the reactions to them are known too (`load` is the
 * app's `engagementLoader`). A card takes no row for reactions where nobody reacted, so one drawn before that grows by
 * it under who reads it, and the list with it. Reactions that cannot be read hold no note back.
 */
export function withReactions<Query extends { queryFn(context: never): Promise<unknown> }>(
  load: (subject: Subject) => Promise<Engagement | null>,
  query: Query,
  notesOf: (answer: Awaited<ReturnType<Query["queryFn"]>>) => Read,
): Query {
  return {
    ...query,
    async queryFn(context: never) {
      const answer = (await query.queryFn(context)) as Awaited<ReturnType<Query["queryFn"]>>;
      await reactionsTo((context as { client: QueryClient }).client, load, notesOf(answer));
      return answer;
    },
  };
}

/** Waits until the reactions to `read` are known: for notes that are read outside a query (`withReactions`). */
export const reactionsTo = (
  queryClient: QueryClient,
  load: (subject: Subject) => Promise<Engagement | null>,
  read: Read,
): Promise<void> =>
  prefetchEngagement(
    queryClient,
    load,
    read.flatMap((note) => (note && !note.remote ? [noteSubject(note.id)] : [])),
  );

/** The notes of a page of a timeline (`notesOf` of `withReactions`). */
export const notesOfTimeline = ({ entries, pinnedNotes = [] }: TimelinePage): Read => [
  ...pinnedNotes,
  ...entries.map(({ note }) => note),
];

/** The notes of a page of a conversation. */
export const notesOfThread = ({
  ancestors,
  note,
  replies,
}: Pick<notes.GetNoteThreadResponse, "ancestors" | "note" | "replies">): Read => [
  ...ancestors,
  note,
  ...replies,
];

/** The notes of a page of a channel. */
export const notesOfChannel = ({
  pinned,
  entries,
}: Pick<ChannelTimelinePage, "pinned" | "entries">): Read => [
  ...pinned,
  ...entries.map(({ note }) => note),
];

/** Reads the newest page of a timeline, with the reactions to it: what goes on top of the one on screen. */
export async function freshTimelinePage(
  queryClient: QueryClient,
  load: (subject: Subject) => Promise<Engagement | null>,
  clients: TimelineClients,
  source: TimelineSource,
): Promise<TimelinePage> {
  const page = await loadTimelinePage(clients, source, "");
  await reactionsTo(queryClient, load, notesOfTimeline(page));
  return page;
}

/**
 * One note outside a timeline (a saved note, a feed card), by `read`, which gives `null` for one that is gone or
 * hidden. The same live updates as a timeline's keep it current.
 */
export const noteQuery = (
  load: (subject: Subject) => Promise<Engagement | null>,
  noteId: string,
  read: (noteId: string) => Promise<notes.Note | null>,
) => ({
  ...withReactions(
    load,
    { queryKey: notesKeys.note(noteId), queryFn: (_: unknown) => read(noteId) },
    (note) => [note],
  ),
  staleTime: 60_000,
});
