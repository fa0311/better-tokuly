import { useQueryClient } from "@tanstack/react-query";
import type { notes } from "@tokuly/api";
import {
  entryKey,
  lookForNewEntries,
  notesKeys,
  ownNoteOnTop,
  type TimelineSource,
} from "@tokuly/core/notes";
import {
  type ReactElement,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ArrivedPill } from "#/components/arrivals";
import { FlashList, type FlashListRef } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { ListSkeleton, NotRead, notRead } from "#/components/page";
import { toast } from "#/components/toast";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { freshPage, useDeletedNotes, useTimeline } from "./data";
import { onTimelineHint } from "./live";
import { NoteCard } from "./note-card";
import { RemoteNoteCard } from "./remote-note-card";
import { reportViewed, VIEWABILITY } from "./views";

/** A timeline row whose note is there (a row without one has nothing to show). */
type Entry = notes.TimelineEntry & { note: notes.Note };

/** Hints closer together than this lead to one look, not several. */
const LOOK_GAP_MS = 2500;

export type TimelineRow =
  | { kind: "pinned"; note: notes.Note }
  /** Above the timeline's own notes (`leading`), which may hold it again. */
  | { kind: "leading"; note: notes.Note }
  | { kind: "entry"; entry: Entry };
type Row = TimelineRow;

export const rowKey = (row: Row) =>
  row.kind === "entry" ? entryKey(row.entry) : `${row.kind}:${row.note.id}`;

/**
 * The rows of a timeline's pages: the pinned notes first, then the entries. A note shows once:
 * not again under its pinned copy, nor when a later page repeats it (notes posted meanwhile push
 * rows down a page), and never once deleted.
 */
export function timelineRows(
  pages: readonly { pinnedNotes?: notes.Note[]; entries: notes.TimelineEntry[] }[],
  deleted: ReadonlySet<string>,
): Row[] {
  const pinned = (pages[0]?.pinnedNotes ?? []).filter((note) => !deleted.has(note.id));
  const shown = new Set(pinned.map((note) => note.id));
  const entries = pages
    .flatMap((page) => page.entries)
    .filter((entry): entry is Entry => {
      const id = entry.note?.id;
      if (!id || shown.has(id) || deleted.has(id)) return false;
      shown.add(id);
      return true;
    });
  return [
    ...pinned.map((note): Row => ({ kind: "pinned", note })),
    ...entries.map((entry): Row => ({ kind: "entry", entry })),
  ];
}

/** One row of a timeline: a pinned note, a note from another server, or a note (maybe renoted). */
export function TimelineRowView({ row }: { row: Row }) {
  if (row.kind === "pinned") return <NoteCard note={row.note} pinned />;
  if (row.kind === "leading") return <NoteCard note={row.note} />;
  if (row.entry.note.remote) return <RemoteNoteCard note={row.entry.note} />;
  return <NoteCard note={row.entry.note} renote={row.entry.renote} />;
}

export interface TimelineProps {
  source: TimelineSource;
  /** Drawn when the read came back empty. */
  empty: ReactElement;
  /** Above the first note, from the start: also while the notes are read, and when they could not be. */
  header?: ReactElement;
  /** Notes between the header and the timeline's own (what is talked about right now), and their heading. */
  leading?: { heading: ReactElement; notes: readonly notes.Note[] };
  /** Read again with a pull, beside the timeline: what `header` and `leading` come from. */
  alsoRefresh?(): Promise<unknown>;
  testID?: string;
  ref?: Ref<TimelineHandle>;
}

/** What a control outside the timeline does with it. */
export interface TimelineHandle {
  /** What a pull does: what is new goes on top. */
  refresh(): Promise<void>;
}

/**
 * A timeline, newest first, paged as it scrolls. It never reads its pages
 * again by itself: when something new may be there (a hint from realtime,
 * the app coming back) the newest page is read and a word on a line of its
 * own over the first note says how many wait; a pull, or the word, puts them
 * on top.
 */
export function Timeline({
  source,
  empty,
  header,
  leading,
  alsoRefresh,
  testID,
  ref,
}: TimelineProps) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const timeline = useTimeline(source);
  const deleted = useDeletedNotes();
  const myId = useMe()?.user?.id ?? "";
  const list = useRef<FlashListRef<Row>>(null);
  // The look waiting behind the "new notes" pill: `take(true)` puts its notes on top.
  const [waiting, setWaiting] = useState<{
    count: number | undefined;
    take: (yes: boolean) => void;
  } | null>(null);
  const pill = useRef<((yes: boolean) => void) | undefined>(undefined);
  const [refreshing, setRefreshing] = useState(false);
  const key = notesKeys.timeline(source);

  const behindPill = (count: number | undefined) =>
    new Promise<boolean>((resolve) => {
      const take = (yes: boolean) => {
        if (pill.current !== take) return;
        pill.current = undefined;
        setWaiting(null);
        resolve(yes);
      };
      pill.current = take;
      setWaiting({ count, take });
    });

  // Looks for new notes without moving what is on screen. One look at a time, and none before the
  // timeline is there: asked meanwhile, it looks again after, since either may have read too early.
  const looking = useRef(false);
  const lookAgain = useRef(false);
  const lastLook = useRef(0);
  const look = async () => {
    if (looking.current || !queryClient.getQueryData(key)) {
      lookAgain.current = true;
      return;
    }
    looking.current = true;
    const read = async () => {
      try {
        return await freshPage(source);
      } finally {
        looking.current = false;
        if (lookAgain.current) {
          lookAgain.current = false;
          setTimeout(() => void latestLook.current());
        }
      }
    };
    try {
      await lookForNewEntries(queryClient, source, read, (count, atOnce) => {
        lastLook.current = Date.now();
        // A newer look replaces the one behind the pill.
        pill.current?.(false);
        return atOnce || behindPill(count);
      });
    } catch {
      // Nobody asked: the next hint, or a pull, tries again.
    }
  };
  const latestLook = useRef(look);
  useEffect(() => {
    latestLook.current = look;
  });
  // The first page is there: look now if a hint came while it was on its way.
  const loaded = timeline.data !== undefined;
  useEffect(() => {
    if (!loaded || !lookAgain.current) return;
    lookAgain.current = false;
    void latestLook.current();
  }, [loaded]);
  // A burst of hints (every count that moves on screen is one) leads to one look.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const off = onTimelineHint(() => {
      clearTimeout(timer);
      timer = setTimeout(
        () => void latestLook.current(),
        Math.max(300, LOOK_GAP_MS - (Date.now() - lastLook.current)),
      );
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, []);

  // A look still behind the pill ends with the screen.
  useEffect(() => () => pill.current?.(false), []);

  // To what is above the first note. The list holds the note being read in its place when others go
  // in above it, and would undo a plain scroll to 0 made meanwhile; `scrollToIndex` holds that back.
  const toTop = (animated: boolean) => {
    const at = list.current;
    if (!at) return;
    void at.scrollToIndex({ index: 0, animated, viewOffset: -at.getFirstItemOffset() });
  };

  /** To the newest of the timeline's own notes, also as more are put on top of them. */
  const toNewest = () => {
    if (above.length === 0) toTop(false);
    else void list.current?.scrollToIndex({ index: above.length, animated: false });
  };

  const refresh = async () => {
    setRefreshing(true);
    const beside = alsoRefresh?.();
    try {
      // Nothing was read yet: there is no page to put new notes on top of.
      if (!loaded) await timeline.refetch();
      else
        await lookForNewEntries(
          queryClient,
          source,
          () => freshPage(source),
          () => {
            pill.current?.(false);
            return true;
          },
          { asked: true },
        );
      await beside;
      toTop(true);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setRefreshing(false);
    }
  };

  useImperativeHandle(ref, () => ({ refresh }));

  const pages = timeline.data?.pages ?? [];
  const above = (leading?.notes ?? []).filter((note) => !deleted.has(note.id));
  const rows: Row[] = loaded
    ? [...above.map((note): Row => ({ kind: "leading", note })), ...timelineRows(pages, deleted)]
    : [];
  const entries = rows.flatMap((row) => (row.kind === "entry" ? [row.entry] : []));

  // The viewer's own new note goes on top, which may be far above where they are reading: show it.
  // It arrives while the composer covers this screen. A scroll made then does not last: coming back
  // into view, the list moves by what went in above its old first row. So the list starts afresh,
  // at the timeline's own first note.
  const [starts, setStarts] = useState(0);
  const drawn = useRef<string[] | undefined>(undefined);
  useEffect(() => {
    if (!loaded) return;
    if (ownNoteOnTop(drawn.current, entries, myId)) setStarts((before) => before + 1);
    drawn.current = entries.map(entryKey);
  });

  // The list is there from the first draw, and what the read came to takes its empty place: the
  // header stays the one a person is pressing, or has a sheet open from, when the notes arrive.
  const nothing = notRead(timeline) ? (
    <NotRead
      query={timeline}
      loading={<ListSkeleton testID="timeline-loading" />}
      namespace="notes"
    />
  ) : (
    empty
  );
  return (
    <View className="flex-1" testID={testID}>
      <FlashList
        key={starts}
        ref={list}
        data={rows}
        initialScrollIndex={starts > 0 && above.length > 0 ? above.length : undefined}
        keyExtractor={rowKey}
        renderItem={({ item }) => <TimelineRowView row={item} />}
        ListHeaderComponent={
          <>
            {header}
            <ArrivedPill
              testID="timeline-new"
              label={
                waiting !== null &&
                (waiting.count === undefined
                  ? t("timeline.newMany")
                  : t("timeline.new", { count: waiting.count }))
              }
              className="mb-2"
              onShow={() => {
                waiting?.take(true);
                toNewest();
              }}
            />
            {above.length > 0 && leading?.heading}
          </>
        }
        ListEmptyComponent={nothing}
        ListFooterComponent={
          <>
            {loaded && above.length > 0 && entries.length === 0 && empty}
            <LoadMore query={timeline} />
          </>
        }
        onEndReached={() => loadMore(timeline)}
        onRefresh={() => void refresh()}
        refreshing={refreshing}
        viewabilityConfig={VIEWABILITY}
        onViewableItemsChanged={({ changed }) =>
          reportViewed(
            changed.flatMap((token) =>
              token.isViewable && token.item
                ? [token.item.kind === "entry" ? token.item.entry.note : token.item.note]
                : [],
            ),
            myId,
          )
        }
      />
    </View>
  );
}
