import { useQueryClient } from "@tanstack/react-query";
import { useElementScrollRestoration } from "@tanstack/react-router";
import { useVirtualizer, type VirtualItem } from "@tanstack/react-virtual";
import type { notes } from "@tokuly/api";
import {
  entryKey,
  type FollowedTimeline,
  followTimeline,
  notesKeys,
  ownNoteOnTop,
  type TimelineSource,
  type WaitingNotes,
} from "@tokuly/core/notes";
import {
  type ReactNode,
  type Ref,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { ArrivedPill, STARTS_NEWEST } from "#/components/ui/arrivals";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { useScroller } from "#/components/ui/scroller";
import { errorMessage } from "#/lib/errors";
import { placesKey } from "#/lib/scroll-places";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { freshPage, useDeletedNotes, useTimeline } from "./api";
import { NoteCard } from "./note-card";
import { RemoteNoteCard } from "./remote-note-card";

/** What a page holding a timeline can ask of it. */
export interface TimelineHandle {
  /** Reads the newest notes and puts them on top. */
  refresh(): Promise<void>;
}

export interface TimelineProps {
  source: TimelineSource;
  /** What stands over the notes, under the line that says that new ones wait: they are what it leads to. */
  leading?: ReactNode;
  /** Shown when the timeline has no notes. */
  empty: ReactNode;
  ref?: Ref<TimelineHandle>;
}

export function TimelineSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-2.5" aria-busy>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex gap-3 rounded-[1.25rem] border-2 border-line bg-surface p-3.5"
        >
          <Skeleton className="size-11 shrink-0 rounded-[0.85rem]" />
          <div className="flex flex-1 flex-col gap-2 pt-1">
            <Skeleton className="h-3.5 w-1/3 rounded-full" />
            <Skeleton className="h-3.5 w-11/12 rounded-full" />
            <Skeleton className="h-3.5 w-2/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * A timeline of notes: paged as the reader scrolls, only the rows near the
 * screen in the page, counters live, and new notes arriving on top without
 * a reload.
 */
export function Timeline({ source, leading, empty, ref }: TimelineProps) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const { element: scroller } = useScroller();
  const query = useTimeline(source);
  const myId = useMe()?.user?.id;
  const me = useRef(myId);
  useEffect(() => {
    me.current = myId;
  }, [myId]);
  const deleted = useDeletedNotes((state) => state.ids);
  const [fresh, setFresh] = useState<WaitingNotes | null>(null);
  const loaded = query.isSuccess;
  const followed = useRef<FollowedTimeline>(undefined);
  const key = notesKeys.timeline(source).join("|");
  const follow = useEffectEvent(() =>
    followTimeline({
      queryClient,
      source,
      viewerId: () => me.current,
      read: () => freshPage(queryClient, source),
      onWaiting: setFresh,
    }),
  );
  useEffect(() => {
    const now = follow();
    followed.current = now;
    return () => now.end();
  }, [key]);
  // The first page is there: a hint that came while it was on its way is answered now.
  useEffect(() => {
    if (loaded) followed.current?.loaded();
  }, [loaded, key]);

  useImperativeHandle(ref, () => ({
    refresh: async () => {
      // Nothing was read yet: there is no page to put new notes on top of.
      if (!loaded) {
        await query.refetch();
        return;
      }
      try {
        await followed.current?.refresh();
      } catch (error) {
        toast.error(errorMessage(error, { namespace: "notes" }));
      }
    },
  }));

  const pinned = (query.data?.pages[0]?.pinnedNotes ?? []).filter((note) => !deleted.has(note.id));
  const pinnedIds = new Set(pinned.map((note) => note.id));
  const seen = new Set<string>();
  const entries = (query.data?.pages.flatMap((page) => page.entries) ?? []).filter((entry) => {
    const id = entry.note?.id;
    if (!id || seen.has(id) || deleted.has(id) || pinnedIds.has(id)) return false;
    seen.add(id);
    return true;
  });

  // The note just posted goes on top, which may be far above where they are reading: show it.
  const drawn = useRef<string[] | undefined>(undefined);
  const start = useRef<HTMLDivElement>(null);
  const lead = useRef<HTMLDivElement>(null);
  const newest = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!loaded) return;
    if (ownNoteOnTop(drawn.current, entries, query.data)) {
      if (lead.current?.offsetHeight) newest.current?.scrollIntoView();
      else scroller?.scrollTo({ top: 0 });
    }
    drawn.current = entries.map(entryKey);
  });

  return (
    <div>
      <ArrivedPill
        start={start}
        newest={newest}
        drawn={query.data}
        testId="timeline-new"
        label={
          fresh !== null &&
          (fresh.count === undefined
            ? t("timeline.newMany")
            : t("timeline.new", { count: fresh.count }))
        }
        onShow={() => fresh?.show()}
      />
      <div ref={lead}>{leading}</div>
      <div ref={newest} className={STARTS_NEWEST} />
      {notRead(query) ? (
        <NotRead query={query} loading={<TimelineSkeleton />} namespace="notes" />
      ) : (
        <div data-testid="timeline">
          {pinned.length > 0 && (
            <ul>
              {pinned.map((note) => (
                <li key={note.id}>
                  <NoteCard note={note} showPinned className="mb-2.5" />
                </li>
              ))}
            </ul>
          )}
          {entries.length === 0 && pinned.length === 0 ? (
            empty
          ) : (
            <VirtualRows entries={entries} storeKey={key} />
          )}
          {entries.length > 0 && <LoadMore query={query} showEnd />}
        </div>
      )}
    </div>
  );
}

/** Measured row heights of timelines that left the screen, so coming back lands on the same note. */
const measurements = new Map<string, { firstKey: string; items: VirtualItem[] }>();
const ROW_GAP = 10;

function VirtualRows({ entries, storeKey }: { entries: notes.TimelineEntry[]; storeKey: string }) {
  // The virtualizer changes without changing identity; the compiler's memoization would freeze the rows.
  "use no memo";
  const { element: scroller, id: scrollId } = useScroller();
  const list = useRef<HTMLUListElement>(null);
  // Unknown until measured: the virtualizer waits for it, or it would keep the restored place for a list starting at 0
  // and move the page down by the margin once it is known.
  const [margin, setMargin] = useState<number | null>(null);
  const keys = entries.map(entryKey);
  const restored = useElementScrollRestoration({ id: scrollId, getKey: placesKey });
  const [saved] = useState(() => {
    const kept = measurements.get(storeKey);
    return kept && kept.firstKey === keys[0] ? kept.items : undefined;
  });

  // Where the list starts inside the scrolling page: whatever sits above it (tabs, stories, a pinned note) may change height.
  useLayoutEffect(() => {
    const element = list.current;
    if (!element || !scroller) return;
    const measure = () => {
      const offset = Math.round(
        element.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top +
          scroller.scrollTop,
      );
      setMargin((current) =>
        current === null || Math.abs(current - offset) > 1 ? offset : current,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const child of scroller.children) observer.observe(child);
    return () => observer.disconnect();
  }, [scroller]);

  // What comes or goes on top by itself (a note written on another device) moves nothing for who reads further
  // down; who is at the start sees it there.
  const firstKey = keys[0] ?? "";
  const first = useRef(firstKey);
  const further = (scroller?.scrollTop ?? 0) > (margin ?? 0);

  const virtualizer = useVirtualizer({
    anchorTo: first.current !== firstKey && further ? "end" : "start",
    count: entries.length,
    getScrollElement: () => scroller,
    estimateSize: () => 180,
    overscan: 4,
    gap: ROW_GAP,
    enabled: margin !== null,
    scrollMargin: margin ?? 0,
    getItemKey: (index) => keys[index] ?? index,
    initialOffset: restored?.scrollY,
    initialMeasurementsCache: saved,
  });

  useEffect(() => {
    first.current = firstKey;
  }, [firstKey]);
  useEffect(
    () => () => {
      measurements.set(storeKey, { firstKey, items: virtualizer.measurementsCache });
    },
    [storeKey, firstKey, virtualizer],
  );

  return (
    <ul ref={list} className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
      {virtualizer.getVirtualItems().map((item) => {
        const entry = entries[item.index];
        if (!entry?.note) return null;
        return (
          <li
            key={item.key}
            data-index={item.index}
            ref={virtualizer.measureElement}
            className="absolute top-0 left-0 w-full"
            style={{ transform: `translateY(${item.start - virtualizer.options.scrollMargin}px)` }}
          >
            {entry.note.remote ? (
              <RemoteNoteCard note={entry.note} />
            ) : (
              <NoteCard note={entry.note} renote={entry.renote} />
            )}
          </li>
        );
      })}
    </ul>
  );
}
