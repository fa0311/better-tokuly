import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import type { notes } from "@tokuly/api";
import { showsAtOnce } from "../arrivals";
import { type ClientSource, journal, pushAfter } from "../query";
import { notesKeys, type TimelineSource } from "./keys";

/** One page of any timeline, in one shape. */
export interface TimelinePage {
  entries: notes.TimelineEntry[];
  nextCursor: string;
  /** Only on the first page of a profile's notes tab, latest pinned first. */
  pinnedNotes?: notes.Note[];
  /** Only for hashtag timelines. */
  hashtag?: notes.Hashtag;
}

export type TimelineData = InfiniteData<TimelinePage, string>;

export const PAGE_SIZE = 30;

/** The services timelines are read from, as the app's clients. */
export interface TimelineClients {
  notes: ClientSource<typeof notes.NoteService>;
  lists: ClientSource<typeof notes.NoteListService>;
  antennas: ClientSource<typeof notes.AntennaService>;
}

/** Reads one page of a timeline, from `cursor` (`""` = the newest). */
export async function loadTimelinePage(
  clients: TimelineClients,
  source: TimelineSource,
  cursor: string,
  signal?: AbortSignal,
): Promise<TimelinePage> {
  const page = { cursor, limit: PAGE_SIZE };
  const options = { signal };
  const client = clients.notes();
  switch (source.kind) {
    case "home": {
      const response = await client.getHomeTimeline({ page }, options);
      return { entries: response.entries, nextCursor: response.page?.nextCursor ?? "" };
    }
    case "following": {
      const response = await client.getFollowingTimeline({ page }, options);
      return { entries: response.entries, nextCursor: response.page?.nextCursor ?? "" };
    }
    case "global": {
      const response = await client.getGlobalTimeline({ page }, options);
      return { entries: response.entries, nextCursor: response.page?.nextCursor ?? "" };
    }
    case "mentions": {
      const response = await client.getMentionsTimeline({ page }, options);
      return { entries: response.entries, nextCursor: response.page?.nextCursor ?? "" };
    }
    case "user": {
      const response = await client.getUserTimeline(
        { userId: source.userId, filter: source.filter, page },
        options,
      );
      return {
        entries: response.entries,
        nextCursor: response.page?.nextCursor ?? "",
        pinnedNotes: response.pinnedNotes,
      };
    }
    case "hashtag": {
      const response = await client.getHashtagTimeline({ tag: source.tag, page }, options);
      return {
        entries: response.entries,
        nextCursor: response.page?.nextCursor ?? "",
        hashtag: response.hashtag,
      };
    }
    case "list": {
      const response = await clients
        .lists()
        .getListTimeline({ listId: source.listId, page }, options);
      return { entries: response.entries, nextCursor: response.page?.nextCursor ?? "" };
    }
    case "antenna": {
      const response = await clients
        .antennas()
        .getAntennaTimeline({ antennaId: source.antennaId, page }, options);
      return { entries: response.entries, nextCursor: response.page?.nextCursor ?? "" };
    }
  }
}

/**
 * The query of a timeline, newest first, paged. It never goes stale by
 * itself: a refetch would read every loaded page again. New notes are put on
 * top instead (`lookForNewEntries`). Its reads go through the journal, so a
 * push made while a page is read is applied to it (`docs/domains/realtime.md#client-contract`).
 */
export function timelineQuery(clients: TimelineClients, source: TimelineSource) {
  return {
    queryKey: notesKeys.timeline(source),
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      loadTimelinePage(clients, source, pageParam, signal),
    initialPageParam: "",
    getNextPageParam: (last: TimelinePage) => last.nextCursor || undefined,
    staleTime: Number.POSITIVE_INFINITY,
    persister: journal,
  };
}

/**
 * Reads the newest page of a timeline. The rows on screen that it covers become what it says at
 * once (`withHeldRefreshed`); its new rows go on top (`withFreshEntries`) once `take` agrees: at
 * once (`true`), not at all (`false`), or when the promise it returns settles (the "new notes"
 * word). `take` is called as soon as the page is read, with how many of its rows are new
 * (`countNewEntries`) and whether they go on top at once: when the reader `asked` for them (a pull, the
 * page's refresh), and where that moves nothing (`showsAtOnce`). Wherever else somebody stands in the list,
 * its very top too, they wait behind the word: what is there is being read.
 *
 * A look is a read that writes the timeline (`pushAfter`): what was pushed
 * from its start until its rows go on top — a person forgotten, a note's
 * counters — is applied after them again, so a page read before a removal
 * brings nothing back.
 */
export async function lookForNewEntries(
  queryClient: QueryClient,
  source: TimelineSource,
  read: () => Promise<TimelinePage>,
  take: (count: number | undefined, atOnce: boolean) => boolean | Promise<boolean>,
  { asked = false } = {},
): Promise<void> {
  const key = notesKeys.timeline(source);
  const reading = read();
  await Promise.all([
    pushAfter<TimelineData>(queryClient, key, async () => {
      const page = await reading;
      return (current) => withHeldRefreshed(current, page);
    }),
    pushAfter<TimelineData>(queryClient, key, async () => {
      const page = await reading;
      const current = queryClient.getQueryData<TimelineData>(key);
      const count = countNewEntries(current, page);
      const empty = !current?.pages.some(({ entries }) => entries.length > 0);
      const atOnce = asked || count === 0 || showsAtOnce({ own: false, empty, below: false });
      if (!(await take(count, atOnce))) return undefined;
      return (current) => withFreshEntries(current, page);
    }),
  ]);
}

/** Identity of a timeline row: the note, plus the renote that put it there. */
export function entryKey(entry: notes.TimelineEntry): string {
  const renotedAt = entry.renote?.renotedAt;
  return `${entry.note?.id ?? ""}:${entry.renote?.user?.id ?? ""}:${renotedAt ? `${renotedAt.seconds}.${renotedAt.nanos}` : ""}`;
}

/**
 * How many rows of `fresh` (the newest page, just read) come before the
 * first one already on screen. `undefined` when none of them is on screen:
 * more arrived than one page holds.
 */
export function countNewEntries(
  current: TimelineData | undefined,
  fresh: TimelinePage,
): number | undefined {
  const held = new Set(current?.pages.flatMap((page) => page.entries.map(entryKey)));
  if (held.size === 0) return fresh.entries.length;
  const index = fresh.entries.findIndex((entry) => held.has(entryKey(entry)));
  return index === -1 ? undefined : index;
}

/**
 * The rows on screen as `fresh` has them, where it reaches: a row it holds is its copy, and one
 * missing between those it holds is gone (deleted, or no longer the viewer's to see). A row that
 * moved up stays in its old place until the new rows go on top. Nothing changes when `fresh` does
 * not reach the rows on screen.
 */
function withHeldRefreshed(current: TimelineData, fresh: TimelinePage): TimelineData {
  if (countNewEntries(current, fresh) === undefined) return current;
  const copies = new Map(fresh.entries.map((entry) => [entryKey(entry), entry]));
  const moved = new Set(fresh.entries.map((entry) => entry.note?.id));
  const rows = current.pages.flatMap((page) => page.entries);
  // Without a next page `fresh` is the whole timeline.
  const reach = fresh.nextCursor
    ? rows.reduce((last, row, index) => (copies.has(entryKey(row)) ? index : last), -1)
    : rows.length;
  let index = -1;
  return {
    ...current,
    pages: current.pages.map((page) => ({
      ...page,
      entries: page.entries.flatMap((row) => {
        index++;
        const copy = copies.get(entryKey(row));
        if (copy) return [copy];
        return index > reach || moved.has(row.note?.id) ? [row] : [];
      }),
    })),
  };
}

/**
 * The timeline with the rows of `fresh` that are new put on top. A note
 * shows once per timeline, so a row that moved up (it was renoted again)
 * leaves its old place. When `fresh` does not reach the rows on screen, the
 * list starts over from it rather than hiding a gap.
 */
export function withFreshEntries(
  current: TimelineData | undefined,
  fresh: TimelinePage,
): TimelineData {
  const count = countNewEntries(current, fresh);
  if (!current || current.pages.length === 0 || count === undefined)
    return { pages: [fresh], pageParams: [""] };
  if (count === 0) {
    // Nothing new on top; the first page still learns what only it carries (the pinned note).
    return {
      ...current,
      pages: current.pages.map((page, index) =>
        index === 0
          ? { ...page, pinnedNotes: fresh.pinnedNotes, hashtag: fresh.hashtag ?? page.hashtag }
          : page,
      ),
    };
  }
  const added = fresh.entries.slice(0, count);
  const addedIds = new Set(added.map((entry) => entry.note?.id));
  return {
    ...current,
    pages: current.pages.map((page, index) => {
      const kept = page.entries.filter((entry) => !addedIds.has(entry.note?.id));
      return index === 0
        ? {
            ...page,
            pinnedNotes: fresh.pinnedNotes,
            hashtag: fresh.hashtag ?? page.hashtag,
            entries: [...added, ...kept],
          }
        : { ...page, entries: kept };
    }),
  };
}

/**
 * Whether the viewer's own note just came on top of a timeline that was on
 * screen: then the list goes to its top to show it. `before` holds the keys of
 * the entries as they were drawn last (`undefined`: not drawn yet). An older
 * note of the viewer's that is first because the one above it was deleted is
 * not a new one.
 */
export function ownNoteOnTop(
  before: readonly string[] | undefined,
  entries: readonly notes.TimelineEntry[],
  myId: string | undefined,
): boolean {
  const top = entries[0];
  return (
    before !== undefined &&
    top !== undefined &&
    Boolean(myId) &&
    top.note?.author?.id === myId &&
    !before.includes(entryKey(top))
  );
}

/** The timelines of the notes home, in the order both clients show them; it opens on the first. */
export const NOTES_TABS = ["home", "following", "global", "mentions"] as const;
export type NotesTab = (typeof NOTES_TABS)[number];
