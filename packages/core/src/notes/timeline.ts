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
  /**
   * Only on the first page: the rows (`entryKey`) put on top before it is known what belongs between them
   * and the others, as the viewer's own notes are (`putAhead`).
   */
  ahead?: readonly string[];
  /** Only on the first page: the row (`entryKey`) of the note the viewer posted here last. */
  posted?: string;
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
 * once (`withHeldRefreshed`), and the notes the viewer wrote go on top (`putAhead`); its other new
 * rows join them (`withFreshEntries`) once `take` agrees: at once (`true`), not at all (`false`), or when the promise it returns settles (the "new notes"
 * word). `take` is called as soon as the page is read, with how many of its rows are still to come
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
  { asked = false, viewerId = "" } = {},
): Promise<void> {
  const key = notesKeys.timeline(source);
  const reading = read();
  /** Nothing is listed, or nothing of what was listed is left. */
  let empty = false;
  const refreshed = pushAfter<TimelineData>(queryClient, key, async () => {
    const page = await reading;
    return (current) => {
      const held = withHeldRefreshed(current, page);
      empty = heldKeys(held).size === 0;
      return putAhead(held, newRows(held, page).filter(writtenBy(viewerId)));
    };
  });
  await Promise.all([
    refreshed,
    pushAfter<TimelineData>(queryClient, key, async () => {
      const page = await reading;
      await refreshed;
      const count = countNewEntries(queryClient.getQueryData<TimelineData>(key), page);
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

/** Whether a row is a note `userId` wrote. One that was renoted, by them too, is on top for that alone. */
const writtenBy =
  (userId: string) =>
  ({ note, renote }: notes.TimelineEntry): boolean =>
    userId !== "" && !renote && note?.author?.id === userId;

const heldKeys = (current: TimelineData | undefined): Set<string> =>
  new Set(current?.pages.flatMap((page) => page.entries.map(entryKey)));

/** The rows on screen but those ahead: nothing is missing between two of them. */
function knownKeys(current: TimelineData | undefined): Set<string> {
  const keys = heldKeys(current);
  for (const key of current?.pages[0]?.ahead ?? []) keys.delete(key);
  return keys;
}

/**
 * Where `fresh` (the newest page, just read) meets the rows on screen: the first of its rows that is there
 * and not merely ahead of them. -1 when none is.
 */
function meets(current: TimelineData | undefined, fresh: TimelinePage): number {
  const known = knownKeys(current);
  return fresh.entries.findIndex((entry) => known.has(entryKey(entry)));
}

/** The rows of `fresh` from its start to where it meets those on screen, without what is there already. */
function newRows(current: TimelineData | undefined, fresh: TimelinePage): notes.TimelineEntry[] {
  const at = meets(current, fresh);
  const held = heldKeys(current);
  return fresh.entries
    .slice(0, at === -1 ? undefined : at)
    .filter((entry) => !held.has(entryKey(entry)));
}

/**
 * The timeline with the viewer's own `entries` on top at once, whatever else is new: a note shows once, so
 * an older row of it leaves its place. What belongs between them and the rows below is not known yet, and
 * stays new until it is shown (`ahead`).
 */
export function putAhead(
  current: TimelineData,
  entries: readonly notes.TimelineEntry[],
): TimelineData {
  const [first, ...rest] = current.pages;
  if (!first || entries.length === 0) return current;
  const ids = new Set(entries.map((entry) => entry.note?.id));
  const others = ({ entries: rows }: TimelinePage) => rows.filter(({ note }) => !ids.has(note?.id));
  const keys = entries.map(entryKey);
  return {
    ...current,
    pages: [
      {
        ...first,
        entries: [...entries, ...others(first)],
        ahead: [...keys, ...(first.ahead ?? []).filter((key) => !keys.includes(key))],
      },
      ...rest.map((page) => ({ ...page, entries: others(page) })),
    ],
  };
}

/**
 * How many rows of `fresh` (the newest page, just read) are new. `undefined` when it does not reach the
 * rows on screen: more arrived than one page holds.
 */
export function countNewEntries(
  current: TimelineData | undefined,
  fresh: TimelinePage,
): number | undefined {
  const beyond = knownKeys(current).size > 0 && meets(current, fresh) === -1;
  return beyond ? undefined : newRows(current, fresh).length;
}

/**
 * The rows on screen as `fresh` has them, where it reaches: a row it holds is its copy, and one
 * missing between those it holds is gone (deleted, or no longer the viewer's to see). A row that
 * moved up stays in its old place until the new rows go on top. Nothing changes when `fresh` does
 * not reach the rows on screen: without a next page it is the whole timeline, and always does.
 */
function withHeldRefreshed(current: TimelineData, fresh: TimelinePage): TimelineData {
  if (fresh.nextCursor && countNewEntries(current, fresh) === undefined) return current;
  const copies = new Map(fresh.entries.map((entry) => [entryKey(entry), entry]));
  const moved = new Set(fresh.entries.map((entry) => entry.note?.id));
  const rows = current.pages.flatMap((page) => page.entries);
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
 * The timeline with the rows of `fresh` that are new put on top, among those that were ahead. A note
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
          ? {
              ...page,
              pinnedNotes: fresh.pinnedNotes,
              hashtag: fresh.hashtag ?? page.hashtag,
              ahead: undefined,
            }
          : page,
      ),
    };
  }
  const at = meets(current, fresh);
  const added = fresh.entries.slice(0, at === -1 ? undefined : at);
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
            ahead: undefined,
            entries: [...added, ...kept],
          }
        : { ...page, entries: kept };
    }),
  };
}

/**
 * Whether the note the viewer just posted here came on top of a timeline (`current`) that was on
 * screen: then the list goes to its top to show it. One they wrote elsewhere comes on top too, and takes
 * nobody there who reads further down. `before` holds the keys of the entries as they were drawn last
 * (`undefined`: not drawn yet). An older note of the viewer's that is first because the one above it was
 * deleted is not a new one.
 */
export function ownNoteOnTop(
  before: readonly string[] | undefined,
  entries: readonly notes.TimelineEntry[],
  current: TimelineData | undefined,
): boolean {
  const top = entries[0] && entryKey(entries[0]);
  return (
    before !== undefined &&
    top !== undefined &&
    top === current?.pages[0]?.posted &&
    !before.includes(top)
  );
}

/** The timelines of the notes home, in the order both clients show them; it opens on the first. */
export const NOTES_TABS = ["home", "following", "global", "mentions"] as const;
export type NotesTab = (typeof NOTES_TABS)[number];
