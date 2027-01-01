import { ROW_UNKNOWN, rowStands } from "@tokuly/core/map";
import type { DayReel } from "@tokuly/core/stories";
import { type RefObject, useLayoutEffect, useState } from "react";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Held } from "#/components/ui/held";
import { useDayRow, useInPlace } from "#/features/stories/day";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { useCoveredInset } from "./sheet";

/**
 * The row of ノート over the map: the same people, the same rings and the same player (`useDayRow`),
 * smaller. It has only who posted something today, so nobody knows whether it is there before that is
 * read: what is under it is held until then. What has to be pressed now is seen at once instead (`urgent`:
 * an SOS, or that friends still see where this device was). Later it moves nothing that is seen
 * (`rowStands`): what was posted then waits at the end of the status line (`onArrived`) until it is `asked` for.
 */
export function DayRow({
  urgent,
  line,
  asked,
  onArrived,
}: {
  urgent: boolean;
  /** The status line under it. */
  line: RefObject<HTMLElement | null>;
  asked: boolean;
  /** How many posts wait. */
  onArrived(posts: number): void;
}) {
  // Unread is quiet: over the map the row only adds who posted; ノート has the same row and says it there.
  const { reels, isPending } = useDayRow();
  const myId = useMe()?.user?.id;
  const [{ stands }, setRow] = useState(ROW_UNKNOWN);
  const posts = reels.reduce((sum, reel) => sum + reel.posts.length, 0);
  const own = reels.some((reel) => reel.user.id === myId);
  // Before it is drawn, so what is under it is never seen in the wrong place.
  useLayoutEffect(() => {
    setRow((before) =>
      rowStands(before, { posts, own, isPending, urgent, asked }, () => ({
        empty: !line.current?.childElementCount && !line.current?.nextElementSibling,
        // The page is not on screen: it is not seen moving.
        below: document.hidden,
      })),
    );
  }, [posts, own, isPending, urgent, asked, line]);
  const arrived = stands === "waits" ? posts : 0;
  useLayoutEffect(() => onArrived(arrived), [arrived, onArrived]);
  if (stands === "unknown") return <Held />;
  if (stands !== "there") return null;
  return <Faces reels={reels} />;
}

function Faces({ reels: read }: { reels: DayReel[] }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const { reels, play } = useInPlace({ reels: read, isPending: false });
  const covers = useCoveredInset<HTMLUListElement>("piece");
  return (
    <ul
      ref={covers}
      className={cn(
        // As wide as its faces: beside them the map takes the tap.
        "scrollbar-none -mx-4 flex min-h-20 w-fit max-w-[calc(100%+2rem)] gap-2.5 overflow-x-auto px-4 py-1",
        reels.length > 0 && "pointer-events-auto",
      )}
      data-testid="day-row"
      aria-label={t("stories.today")}
    >
      {reels.map((reel) => (
        <li key={reel.user.id} className="shrink-0">
          <button
            type="button"
            data-unseen={reel.unseen}
            onClick={() => play(reel)}
            className="pressable flex w-14 shrink-0 flex-col items-center gap-0.5"
            aria-label={t("stories.play", { name: nameOf(reel), count: reel.posts.length })}
            data-testid="day-reel"
          >
            <span
              className={cn(
                "rounded-[1.1rem] p-[3px]",
                reel.unseen ? "bg-linear-to-br from-brand via-pink to-sun" : "bg-line",
              )}
            >
              <span className="block rounded-[0.95rem] bg-surface p-[2px]">
                <Avatar user={reel.user} size="md" />
              </span>
            </span>
            <span className="glass w-full truncate rounded-full px-1 text-center text-[10px] font-black">
              <UserName user={reel.user} link={false} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
