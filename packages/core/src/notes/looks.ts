import type { QueryClient } from "@tanstack/query-core";
import { onTimelineHint } from "./hints";
import { notesKeys, type TimelineSource } from "./keys";
import { lookForNewEntries, type TimelinePage } from "./timeline";

/** Hints closer together than this lead to one look, not several. */
const LOOK_GAP_MS = 2500;
/** A timeline that was off screen for this long looks for new notes when it returns. */
const RETURN_LOOK_MS = 30_000;

/** New notes behind the "new notes" word: how many (`undefined`: more than one page holds), and what shows them. */
export interface WaitingNotes {
  count: number | undefined;
  show(): void;
}

export interface FollowedTimeline {
  /** The first page is there: looks now if a hint came while it was on its way. */
  loaded(): void;
  /** The reader asks: what is new goes on top at once. Rejects when it cannot be read. */
  refresh(): Promise<void>;
  /** It left the screen, and what waits with it. */
  end(): void;
}

/**
 * Looks for new notes for as long as a timeline is on screen, without moving what is there: on a hint
 * (`onTimelineHint`), and as it comes back after a while. What is found waits (`onWaiting`) until it is asked
 * for, except for the viewer's own, which shows at once. Every timeline of both clients looks this way.
 */
export function followTimeline({
  queryClient,
  source,
  viewerId,
  read,
  onWaiting,
}: {
  queryClient: QueryClient;
  source: TimelineSource;
  /** Who reads it, asked at each look: a page can be drawn before that is known. What they wrote never waits. */
  viewerId(): string | undefined;
  /** Reads the newest page. */
  read(): Promise<TimelinePage>;
  onWaiting(waiting: WaitingNotes | null): void;
}): FollowedTimeline {
  const key = notesKeys.timeline(source);
  let ended = false;
  /** One look at a time, and none before the timeline is there: asked meanwhile, it looks again after. */
  let looking = false;
  let again = false;
  let last = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** What ends the wait of the look behind the word. */
  let settle: ((yes: boolean) => void) | undefined;

  const wait = (count: number | undefined) =>
    new Promise<boolean>((resolve) => {
      const end = (yes: boolean) => {
        if (settle !== end) return;
        settle = undefined;
        onWaiting(null);
        resolve(yes);
      };
      settle = end;
      onWaiting({ count, show: () => end(true) });
    });

  const look = async (): Promise<void> => {
    if (looking || !queryClient.getQueryData(key)) {
      again = true;
      return;
    }
    looking = true;
    const newest = async () => {
      try {
        return await read();
      } finally {
        looking = false;
        // Either may have read too early.
        if (again && !ended) {
          again = false;
          timer = setTimeout(() => void look());
        }
      }
    };
    try {
      await lookForNewEntries(
        queryClient,
        source,
        newest,
        (count, atOnce) => {
          last = Date.now();
          // A newer look replaces the one behind the word.
          settle?.(false);
          return atOnce || (!ended && wait(count));
        },
        { viewerId: viewerId() },
      );
    } catch {
      // Nobody asked: the next hint, or the reader, tries again.
    }
  };

  // A burst of hints (every count that moves on screen is one) leads to one look.
  const off = onTimelineHint(() => {
    clearTimeout(timer);
    timer = setTimeout(() => void look(), Math.max(300, LOOK_GAP_MS - (Date.now() - last)));
  });
  const readAt = queryClient.getQueryState(key)?.dataUpdatedAt ?? 0;
  if (readAt > 0 && Date.now() - readAt > RETURN_LOOK_MS) void look();

  return {
    loaded() {
      if (!again) return;
      again = false;
      void look();
    },
    async refresh() {
      await lookForNewEntries(
        queryClient,
        source,
        read,
        () => {
          last = Date.now();
          settle?.(false);
          return true;
        },
        { asked: true },
      );
    },
    end() {
      ended = true;
      off();
      clearTimeout(timer);
      settle?.(false);
    },
  };
}
