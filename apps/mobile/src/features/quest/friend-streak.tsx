import type { quest } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { DEFAULT_TIME_ZONE } from "@tokuly/core/format";
import { friendStreak, milestoneProgress } from "@tokuly/core/quest";
import { MessageCircle } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { UserFace, useNameOf } from "#/components/identity";
import { StreakCard } from "#/components/streak-card";
import { useMe } from "#/features/session/store";
import { useStreakEnds } from "#/lib/remaining";
import { useTheme } from "#/lib/theme";
import { chatWith } from "./actions";

/** A running streak with a friend: whose turn it is, until when, the way to the next milestone, and the chat. */
export function FriendStreak({ streak, now }: { streak: quest.Streak; now: number }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("quest");
  const { colors } = useTheme();
  const zone = useMe()?.timeZone || DEFAULT_TIME_ZONE;
  const ends = useStreakEnds();
  const friend = streak.friend;
  if (!friend) return null;
  const name = nameOf({ user: friend });
  const read = friendStreak(streak, now, zone);
  const milestone = milestoneProgress(streak);
  const todo = read.tone === "todo";
  return (
    <StreakCard
      testID={`streak-${friend.handle}`}
      label={t("streaks.rowLabel", { name, count: streak.days })}
      look={read.look}
      face={<UserFace user={friend} outlined />}
      title={name}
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
      {messageTo(friend, streak.reach, "app") ? (
        <Button
          size="sm"
          variant={todo ? "primary" : "secondary"}
          icon={<MessageCircle size={16} color={todo ? colors["on-brand"] : colors.ink} />}
          onPress={() => void chatWith(friend.id)}
        >
          {todo ? t("streaks.keepGoing") : t("streaks.message")}
        </Button>
      ) : null}
    </StreakCard>
  );
}
