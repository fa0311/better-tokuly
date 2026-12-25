import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toMillis } from "@tokuly/api";
import { reelAt, reelQuery } from "@tokuly/core/happenings";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Held } from "#/components/ui/held";
import { Skeleton } from "#/components/ui/page";
import { useOpenPath } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { compactAge } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useFlyTo } from "./camera";
import { mapKeys } from "./data";
import { useHappenings } from "./happenings-store";
import { MapSheet } from "./sheet";
import { mapStoryClient, useStoryTray } from "./stories-api";
import { useMapUi } from "./ui-store";

/** How long one story item stays up before the reel moves on. */
const ITEM_MS = 6000;

/** The row of friends with recent located activity: tap a face to play their reel along the map. */
export function StoryTray() {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const { data, isLoading } = useStoryTray();
  const open = useMapUi((state) => state.open);
  const [shown, setShown] = useState(false);
  const some = Boolean(data?.entries.length);
  if (some && !shown) setShown(true);
  if (isLoading) return <Held />;
  // Once there the row keeps its room, also when the last of it leaves: nothing below it moves.
  if (!data || !shown) return null;
  return (
    <ul
      className={cn(
        "scrollbar-none -mx-4 flex min-h-20 gap-2.5 overflow-x-auto px-4 py-1",
        some && "pointer-events-auto",
      )}
      data-testid="story-tray"
      aria-label={t("stories.title")}
    >
      {data.entries.map((entry) => {
        const user = entry.user;
        if (!user) return null;
        const unseen = entry.unseenCount > 0;
        return (
          <li key={user.id} className="shrink-0">
            <button
              type="button"
              data-unseen={unseen || undefined}
              onClick={() => open({ kind: "story", userId: user.id })}
              className="pressable flex w-14 shrink-0 flex-col items-center gap-0.5"
              aria-label={t("stories.play", { name: nameOf({ user }), count: entry.itemCount })}
            >
              <span
                className={cn(
                  "rounded-[1.1rem] p-[3px]",
                  unseen ? "bg-linear-to-br from-brand via-pink to-sun" : "bg-line",
                )}
              >
                <span className="block rounded-[0.95rem] bg-surface p-[2px]">
                  <Avatar user={user} size="md" />
                </span>
              </span>
              <span className="glass w-full truncate rounded-full px-1 text-center text-[10px] font-black">
                <UserName user={user} link={false} />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** One person's reel: each item in turn, with the map flying to where it happened. */
export function StoryPanel({ userId }: { userId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const flyTo = useFlyTo();
  const openPath = useOpenPath();
  const { stack, back, close, open } = useMapUi();
  const tray = useStoryTray();
  const { data: reel, isPending } = useQuery(reelQuery(mapStoryClient, userId, myId));
  const [playing, setPlaying] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const seen = useRef(new Set<string>());

  // Whoever leaves the map takes their reel along; one opened of somebody without a pin plays on.
  const there = useHappenings(({ layer }) => layer.pinned[userId] !== undefined);
  const wasThere = useRef(false);
  useEffect(() => {
    if (wasThere.current && !there && userId !== myId) close();
    wasThere.current = there;
  }, [there, userId, myId, close]);

  const items = reel?.items ?? [];
  const at = reelAt(items, playing);
  const current = at ?? 0;
  const activity = at === undefined ? undefined : items[at]?.activity;
  if (playing === null && activity) setPlaying(activity.id);

  // What plays left the map: its reel leaves with it, before the next frame, and what was below is back.
  const gone = at === undefined;
  useLayoutEffect(() => {
    if (gone) back();
  }, [gone, back]);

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
  const lat = activity?.where?.point?.lat;
  const lng = activity?.where?.point?.lng;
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

  const user = reel?.user;
  // The happenings layer stands them where the item that plays happened.
  const label = activity?.kindLabel ?? "";
  useEffect(() => {
    if (!user || lat === undefined || lng === undefined) return;
    useHappenings.setState({ playing: { user, lat, lng, label } });
    return () => useHappenings.setState({ playing: null });
  }, [user, lat, lng, label]);

  if (gone) return null;
  return (
    <MapSheet
      testId="story-panel"
      title={nameOf({ user }) || t("stories.title")}
      subtitle={t("stories.subtitle")}
      leading={user && <Avatar user={user} size="md" outlined />}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      {isPending ? (
        <Skeleton className="h-32" />
      ) : !activity ? (
        <p className="py-8 text-center text-sm text-ink-soft">{t("stories.empty")}</p>
      ) : (
        <div>
          <div className="flex gap-1" aria-hidden>
            {items.map((entry, position) => (
              <span
                key={entry.activity?.id ?? position}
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
                          animation: paused ? undefined : `story-progress ${ITEM_MS}ms linear both`,
                        }
                      : undefined
                  }
                />
              </span>
            ))}
          </div>
          <style>{"@keyframes story-progress { from { width: 0% } to { width: 100% } }"}</style>

          <article className="mt-3" data-testid="story-item" aria-live="polite">
            <p className="flex items-center gap-2 text-[11px] font-black text-ink-soft">
              <span className="rounded-full bg-brand-soft px-2 py-0.5 text-brand">
                {activity.kindLabel}
              </span>
              <span>{compactAge(toMillis(activity.occurredAt))}</span>
              <span className="ml-auto tabular-nums">
                {current + 1} / {items.length}
              </span>
            </p>
            {activity.imageUrl && (
              <img
                src={activity.imageUrl}
                alt=""
                className="mt-2 aspect-video w-full rounded-2xl object-cover"
              />
            )}
            <p className="mt-2 text-base leading-snug font-black">{activity.summary}</p>
            {activity.withUsers.length > 0 && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-ink-soft">
                <span className="flex -space-x-1.5">
                  {activity.withUsers.slice(0, 4).map((other) => (
                    <Avatar key={other.id} user={other} size="xs" outlined />
                  ))}
                </span>
                {t("stories.with", {
                  names: activity.withUsers.map((other) => nameOf({ user: other })).join("、"),
                })}
              </p>
            )}
            {activity.path && (
              <button
                type="button"
                onClick={() => openPath(activity.path)}
                className="mt-2 inline-block text-sm font-bold text-brand"
              >
                {t("stories.open")} →
              </button>
            )}
          </article>

          <div className="mt-3 flex items-center justify-between">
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
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={t("stories.next")}
              className="pressable grid size-11 place-items-center rounded-full bg-brand text-on-brand"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      )}
    </MapSheet>
  );
}
