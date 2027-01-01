import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toMillis } from "@tokuly/api";
import { listed } from "@tokuly/core/format";
import {
  NO_HAPPENINGS,
  REEL_LINE,
  REEL_LINES,
  reelAt,
  reelEntry,
  reelPeople,
  reelQuery,
} from "@tokuly/core/happenings";
import { mapSubject } from "@tokuly/core/map";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { useOpenPath } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { compactAge } from "#/lib/format";
import { useMediaQuery } from "#/lib/media-query";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useFlyTo } from "./camera";
import { mapKeys, useFriendName, useFriendsById } from "./data";
import { useHappenings } from "./happenings-store";
import { MapSheet } from "./sheet";
import { mapStoryClient, useStoryTray } from "./stories-api";
import { type LeftReel, useMapUi } from "./ui-store";

/** How long one story item stays up before the reel moves on. */
const ITEM_MS = 6000;

/** From this height of the window on the sheet has room for the most lines. */
const ROOMY = "(min-height: 740px)";
const REM = 16;
/** Everything of the panel but an entry's words: the bar, the line over them, the one below and the buttons. */
const AROUND = 134;

/** One person's reel: each item in turn, with the map flying to where it happened. */
export function StoryPanel({ userId, left }: { userId: string; left?: LeftReel }) {
  const nameOf = useNameOf();
  const friendName = useFriendName();
  const { t, i18n } = useTranslation("map");
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const flyTo = useFlyTo();
  const openPath = useOpenPath();
  const { stack, back, close, open, turn, ask } = useMapUi();
  const tray = useStoryTray();
  const read = useQuery(reelQuery(mapStoryClient, userId, myId));
  const reel = read.data;
  const [playing, setPlaying] = useState(left?.entry ?? null);
  const [paused, setPaused] = useState(left?.paused ?? false);
  const seen = useRef(new Set<string>());

  // Whoever leaves the map takes their reel along; one opened of somebody without a pin plays on.
  // A map that has just come (back) has not read its pins yet, which says nothing about them.
  const there = useHappenings(({ layer }) =>
    layer === NO_HAPPENINGS ? undefined : layer.pinned[userId] !== undefined,
  );
  const wasThere = useRef(false);
  useEffect(() => {
    if (there === undefined) return;
    if (wasThere.current && !there && userId !== myId) close();
    wasThere.current = there;
  }, [there, userId, myId, close]);

  const items = reel?.items ?? [];
  const at = reelAt(items, playing);
  const current = at ?? 0;
  const activity = at === undefined ? undefined : items[at]?.activity;
  if (playing === null && activity) setPlaying(activity.id);

  // What plays left the map: its reel leaves with it, before the next frame, and what was below is back.
  const gone = reel !== undefined && at === undefined;
  useLayoutEffect(() => {
    if (gone) back();
  }, [gone, back]);

  /** Opens what an entry is about; the reel waits under it, as it is now. */
  const show = (path: string) => {
    turn({ kind: "story", userId, left: { entry: activityId, paused } });
    const { pathname, searchParams } = new URL(path, window.location.origin);
    const subject = pathname === "/map" && mapSubject(Object.fromEntries(searchParams));
    if (subject) return ask(subject);
    const { stack } = useMapUi.getState();
    openPath(path, () => useMapUi.setState({ stack }));
  };

  const leave = () => {
    void queryClient.invalidateQueries({ queryKey: mapKeys.storyTray });
    // On to the next friend with something new, like a story tray does; otherwise done.
    const entries = tray.data?.entries ?? [];
    const position = entries.findIndex((entry) => entry.user?.id === userId);
    const next = entries.slice(position + 1).find((entry) => entry.unseenCount > 0 && entry.user);
    if (next?.user) open({ kind: "story", userId: next.user.id });
    else if (stack.length > 1) back();
    else close();
  };
  const go = (step: number) => {
    const target = current + step;
    if (target < 0) return;
    if (target >= items.length) leave();
    else setPlaying(items[target]?.activity?.id ?? null);
  };
  const latest = useRef(go);
  useLayoutEffect(() => {
    latest.current = go;
  });

  // Each item: move the map there and remember that it was watched.
  const activityId = activity?.id;
  const entry = activity && reelEntry(activity, myId);
  const { lat, lng } = entry?.at ?? {};
  useEffect(() => {
    if (!activityId) return;
    if (lat !== undefined && lng !== undefined) flyTo(lng, lat, 14.5);
    if (userId === myId || seen.current.has(activityId)) return;
    seen.current.add(activityId);
    void mapStoryClient()
      .markMapStorySeen({ activityIds: [activityId] })
      .catch(() => undefined);
  }, [activityId, lat, lng, userId, myId]);

  useEffect(() => {
    if (paused || !activityId) return;
    const timer = setTimeout(() => latest.current(1), ITEM_MS);
    return () => clearTimeout(timer);
  }, [activityId, paused]);

  const friend = useFriendsById()[userId];
  const user = friend?.user ?? reel?.user;
  // The happenings layer stands them where the item that plays happened.
  const label = activity?.kindLabel ?? "";
  useEffect(() => {
    if (!user || lat === undefined || lng === undefined) return;
    useHappenings.setState({ playing: { user, lat, lng, label } });
    return () => useHappenings.setState({ playing: null });
  }, [user, lat, lng, label]);

  const lines = useMediaQuery(ROOMY) ? REEL_LINES.many : REEL_LINES.few;
  const words = (lines * REEL_LINE) / REM;
  const people =
    entry &&
    reelPeople(
      entry,
      (other) => nameOf({ user: other }),
      (names) => listed(i18n.language, names),
    );

  if (gone) return null;
  return (
    <MapSheet
      testId="story-panel"
      title={friendName(friend, user) || t("stories.title")}
      subtitle={t("stories.subtitle")}
      leading={user && <Avatar user={user} size="md" outlined />}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      {/* One height from before it is read to its last entry, so that no button moves. */}
      <div style={{ minHeight: `${words + AROUND / REM}rem` }}>
        {notRead(read) ? (
          <NotRead compact query={read} namespace="map" loading={<Skeleton className="h-32" />} />
        ) : !activity || !entry ? (
          <p className="py-8 text-center text-sm text-ink-soft">{t("stories.empty")}</p>
        ) : (
          <>
            <div className="flex gap-1" aria-hidden>
              {items.map((item, position) => (
                <span
                  key={item.activity?.id ?? position}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3"
                >
                  <span
                    key={`${activityId}-${paused}`}
                    className={cn(
                      "block h-full rounded-full bg-brand",
                      position < current && "w-full",
                      position > current && "w-0",
                    )}
                    style={
                      position === current
                        ? {
                            width: paused ? "50%" : "100%",
                            animation: paused
                              ? undefined
                              : `story-progress ${ITEM_MS}ms linear both`,
                          }
                        : undefined
                    }
                  />
                </span>
              ))}
            </div>
            <style>{"@keyframes story-progress { from { width: 0% } to { width: 100% } }"}</style>

            <article className="mt-3" data-testid="story-item" aria-live="polite">
              <p className="flex h-6 items-center gap-2 text-[11px] font-black text-ink-soft">
                <span className="rounded-full bg-brand-soft px-2 py-0.5 text-brand">
                  {activity.kindLabel}
                </span>
                <span>{compactAge(i18n, toMillis(activity.occurredAt))}</span>
                <span className="ml-auto tabular-nums">
                  {current + 1} / {items.length}
                </span>
              </p>
              <div className="mt-2 flex gap-3" style={{ height: `${words}rem` }}>
                {entry.picture && (
                  <img
                    src={entry.picture}
                    alt=""
                    data-testid="story-picture"
                    className="aspect-square h-full shrink-0 rounded-2xl object-cover"
                  />
                )}
                <p
                  className={cn(
                    "min-w-0 flex-1 self-start text-base leading-snug font-black break-words",
                    lines === REEL_LINES.many ? "line-clamp-6" : "line-clamp-4",
                  )}
                >
                  {entry.words}
                </p>
              </div>
              <p
                className="mt-2 flex h-5 items-center gap-1.5 text-xs font-bold text-ink-soft"
                data-testid="story-people"
              >
                {people && (
                  <>
                    <span className="flex shrink-0 -space-x-1.5">
                      {entry.people.slice(0, 4).map((other) => (
                        <Avatar key={other.id} user={other} size="xs" outlined />
                      ))}
                    </span>
                    <span className="min-w-0 truncate">{t(people.key, people)}</span>
                  </>
                )}
              </p>
            </article>

            <div className="mt-3 flex items-center gap-4">
              <button
                type="button"
                onClick={() => go(-1)}
                disabled={current === 0}
                aria-label={t("stories.previous")}
                className="pressable grid size-11 place-items-center rounded-full bg-surface-2 disabled:opacity-40"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? t("stories.resume") : t("stories.pause")}
                className="pressable grid size-11 place-items-center rounded-full bg-surface-2"
              >
                {paused ? <Play className="size-5" /> : <Pause className="size-5" />}
              </button>
              <span className="flex-1" />
              {entry.opens && (
                <button
                  type="button"
                  onClick={() => show(entry.opens ?? "")}
                  className="h-11 text-sm font-bold text-brand"
                >
                  {t("stories.open")} →
                </button>
              )}
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t("stories.next")}
                className="pressable grid size-11 place-items-center rounded-full bg-brand text-on-brand"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </>
        )}
      </div>
    </MapSheet>
  );
}
