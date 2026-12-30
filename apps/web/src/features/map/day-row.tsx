import { useState } from "react";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Held } from "#/components/ui/held";
import { useDayRow } from "#/features/stories/day";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * The row of ノート over the map: the same people, the same rings and the same player (`useDayRow`),
 * smaller. It has only who posted something today, so nobody knows whether it is there before that is
 * read: what is under it is held until then. What has to be pressed now is seen at once instead (`urgent`:
 * an SOS, or that friends still see where this device was), and the row stays away while it is there,
 * since it would push it down.
 */
export function DayRow({ urgent }: { urgent: boolean }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  // Unread is quiet: over the map the row only adds who posted; ノート has the same row and says it there.
  const { reels, isPending, play } = useDayRow();
  const [shown, setShown] = useState(false);
  const some = reels.length > 0;
  if (some && !isPending && !urgent && !shown) setShown(true);
  if (isPending && !urgent && !shown) return <Held />;
  // Once there the row keeps its room, also when the last of it leaves: nothing below it moves.
  if (!shown) return null;
  return (
    <ul
      className={cn(
        // As wide as its faces: beside them the map takes the tap.
        "scrollbar-none -mx-4 flex min-h-20 w-fit max-w-[calc(100%+2rem)] gap-2.5 overflow-x-auto px-4 py-1",
        some && "pointer-events-auto",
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
