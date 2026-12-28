import type { quest } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { friendStreak, milestoneProgress } from "@tokuly/core/quest";
import { MessageCircle } from "lucide-react";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { StreakCard } from "#/components/ui/streak-card";
import { openDirectChat } from "#/features/chat";
import { useAccountTimeZone } from "#/lib/account-time";
import { useStreakEnds } from "#/lib/remaining";
import { useTranslation } from "#/lib/use-translation";

/**
 * A running streak with a friend: whose turn it is, until when, the way to the next milestone, and the chat.
 * Own layout, not UserRow or UserByline: the face and the name are parts of the streak's card.
 */
export function FriendStreak({
  as,
  streak,
  now,
  className,
}: {
  as?: "section" | "li";
  streak: quest.Streak;
  now: number;
  className?: string;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("quest");
  const zone = useAccountTimeZone();
  const ends = useStreakEnds();
  const friend = streak.friend;
  if (!friend) return null;
  const name = nameOf({ user: friend });
  const read = friendStreak(streak, now, zone);
  const milestone = milestoneProgress(streak);
  const todo = read.tone === "todo";
  return (
    <StreakCard
      as={as}
      className={className}
      data-status={read.turn}
      label={t("streaks.rowLabel", { name, count: streak.days })}
      look={read.look}
      face={<UserFace user={friend} besideName outlined />}
      title={<UserName user={friend} />}
      keep={
        read.turn === "done" ? t("common:streak.done") : t(`streaks.turn.${read.turn}`, { name })
      }
      tone={read.tone}
      ends={ends(read, now)}
      days={streak.days}
      best={streak.bestDays}
      next={
        milestone && {
          fraction: milestone.fraction,
          label: t("streaks.milestoneBar", { name }),
          text: t("streaks.toMilestone", { count: milestone.left, days: milestone.next }),
        }
      }
    >
      {messageTo(friend, streak.reach, "web") ? (
        <Button
          size="sm"
          variant={todo ? "primary" : "secondary"}
          icon={<MessageCircle className="size-4" />}
          onClick={() => void openDirectChat(friend.id)}
        >
          {todo ? t("streaks.keepGoing") : t("streaks.message")}
        </Button>
      ) : null}
    </StreakCard>
  );
}
