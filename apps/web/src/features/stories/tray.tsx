import type { common } from "@tokuly/api";
import { storyPosts } from "@tokuly/core/stories";
import { type ReactNode, useState } from "react";
import { UserName, useNameOf } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { Avatar } from "#/components/ui/avatar";
import { NotRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useUserStories } from "./api";
import { useDayRow, useInPlace } from "./day";
import { openStoryViewer } from "./viewer-store";

// The faces of a profile and the hub come from here too: the composer comes with the first story made.
const CreateStoryDialog = onDemand(
  () => import("./create").then((module) => module.CreateStoryDialog),
  "toast",
  "nothing",
);

/** The ring around a face with stories: colourful while something is unseen, quiet once everything was watched. */
export function Ring({
  unseen,
  children,
  className,
}: {
  unseen: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block rounded-[1.45rem] p-[3px]",
        unseen ? "bg-gradient-to-tr from-sun via-pink to-brand" : "bg-line",
        className,
      )}
    >
      <span className="grid rounded-[1.25rem] bg-bg p-[2px]">{children}</span>
    </span>
  );
}

/**
 * The row above ともだち: what the viewer and their friends posted today, one ring for each person.
 * The viewer's own comes first (it posts a story while there is nothing), then who has something
 * unseen, then the rest. A tap plays from that person on.
 */
export function DayRow() {
  const nameOf = useNameOf();
  const { t } = useTranslation("stories");
  const me = useMe();
  const day = useDayRow();
  const { reels, isPending, play } = useInPlace(day);
  const [creating, setCreating] = useState(false);
  if (!me?.user) return null;

  const own = reels.find((reel) => reel.user.id === me.user!.id);
  const friends = isPending ? [] : reels.filter((reel) => reel !== own);

  return (
    <section aria-label={t("tray.title")} className="-mx-3 mb-2.5 sm:-mx-4" data-testid="day-row">
      <ul className="scrollbar-none flex gap-2.5 overflow-x-auto px-3 pt-1 pb-1.5 sm:px-4">
        <li className="shrink-0">
          <button
            type="button"
            onClick={() => (own ? play(own) : setCreating(true))}
            aria-label={own ? t("tray.mine") : t("tray.add")}
            className="flex w-[4.75rem] flex-col items-center gap-1"
            data-testid="day-reel-own"
          >
            <Ring unseen={false} className={own ? undefined : "bg-transparent"}>
              <Avatar user={me.user} size="lg" />
            </Ring>
            <span className="w-full truncate text-center text-xs font-bold text-ink-soft">
              {own ? t("tray.mine") : t("tray.add")}
            </span>
          </button>
        </li>
        {isPending &&
          [0, 1, 2].map((index) => (
            <li
              key={index}
              className="flex w-[4.75rem] shrink-0 flex-col items-center gap-1.5 pt-1"
            >
              <Skeleton className="size-[4.25rem] rounded-[1.25rem]" />
              <Skeleton className="h-3 w-12 rounded-full" />
            </li>
          ))}
        {friends.map((reel) => (
          <li key={reel.user.id} className="shrink-0">
            <button
              type="button"
              onClick={() => play(reel)}
              aria-label={t(reel.unseen ? "tray.unseen" : "tray.seen", { name: nameOf(reel) })}
              className="flex w-[4.75rem] flex-col items-center gap-1"
              data-testid="day-reel"
              data-unseen={reel.unseen}
            >
              <Ring unseen={reel.unseen}>
                <Avatar user={reel.user} size="lg" />
              </Ring>
              <span
                className={cn(
                  // As high as the line under one's own ring, whatever a name brings along.
                  "flex h-4 w-full items-center justify-center text-xs",
                  reel.unseen ? "font-black text-ink" : "font-bold text-ink-faint",
                )}
              >
                <UserName user={reel.user} link={false} className="min-w-0 justify-center" />
              </span>
            </button>
          </li>
        ))}
        {!isPending && day.unread.length > 0 && (
          // As tall as the faces beside it: wide enough for its words, and no room kept for a waiting of its own.
          <li className="min-w-72 flex-1">
            <NotRead compact query={day.unread} namespace="stories" loading={null} />
          </li>
        )}
        {!isPending && day.unread.length === 0 && friends.length === 0 && (
          <li className="flex min-w-0 items-center px-2 pb-5 text-sm leading-relaxed font-bold text-ink-faint">
            {t("tray.empty")}
          </li>
        )}
      </ul>
      {creating && <CreateStoryDialog onClose={() => setCreating(false)} />}
    </section>
  );
}

/**
 * Wraps a person's face (on their profile): while they have stories the
 * viewer may see, the face gets the story ring and plays them on tap.
 */
export function StoryRing({ user, children }: { user: common.UserSummary; children: ReactNode }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("stories");
  // Unread is quiet: the face stands without its ring, and the profile is the same.
  const stories = useUserStories(user.id);
  const live = stories.data ?? [];
  if (live.length === 0) return <>{children}</>;
  return (
    <button
      type="button"
      aria-label={t("tray.play", { name: nameOf({ user }) })}
      onClick={() => openStoryViewer([{ user, posts: storyPosts(live) }])}
      // Around the picture, not in its place: the ring comes with the stories and moves nothing.
      className="pressable -m-[7px] block rounded-[2.2rem]"
      data-testid="story-ring"
    >
      <span
        className={cn(
          "block rounded-[2.35rem] p-1",
          live.some((story) => !story.viewed)
            ? "bg-gradient-to-tr from-sun via-pink to-brand"
            : "bg-line",
        )}
      >
        <span className="block rounded-[2.15rem] bg-bg p-[3px]">{children}</span>
      </span>
    </button>
  );
}
