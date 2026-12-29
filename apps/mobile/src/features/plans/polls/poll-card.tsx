import { plans, toDate } from "@tokuly/api";
import { deadlineText, slotText } from "@tokuly/core/plans";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Chip } from "#/components/card";
import { useNameOf } from "#/components/identity";
import { sticker, useTheme } from "#/lib/theme";

/** Where a poll is: taking answers, closed, or decided. */
export function PollStatusChip({ poll }: { poll: plans.Poll }) {
  const { t } = useTranslation("plans");
  if (poll.status === plans.PollStatus.FINALIZED)
    return <Chip tone="lime">{t("poll.status.finalized")}</Chip>;
  if (poll.status === plans.PollStatus.CLOSED)
    return <Chip tone="gray">{t("poll.status.closed")}</Chip>;
  return <Chip tone="sky">{t("poll.status.open")}</Chip>;
}

/** A date poll in a list: how far along it is, its best day, and whether the viewer still has to answer. */
export function PollCard({ poll, zone }: { poll: plans.Poll; zone: string }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const open = poll.status === plans.PollStatus.OPEN;
  const best = poll.slots.find((slot) => slot.id === (poll.finalSlotId || poll.bestSlotId));
  const deadline = toDate(poll.deadline);
  return (
    <Pressable
      testID={`poll-card-${poll.id}`}
      accessibilityRole="button"
      onPress={() => router.push(`/plans/polls/${poll.shortId || poll.id}`)}
      className={`flex-row gap-3 rounded-card bg-surface p-4 ${open ? "" : "opacity-80"}`}
      style={sticker(colors)}
    >
      <View className="size-14 items-center justify-center rounded-2xl border-2 border-ink bg-sky">
        <Text className="text-3xl leading-10">🗳️</Text>
      </View>
      <View className="flex-1 gap-0.5">
        <View className="flex-row items-center gap-2">
          <Text numberOfLines={1} className="flex-1 text-lg font-black text-ink">
            {poll.title}
          </Text>
          {open && !poll.answeredByMe ? (
            <Chip tone="pink">{t("poll.needsAnswer")}</Chip>
          ) : (
            <PollStatusChip poll={poll} />
          )}
        </View>
        <Text numberOfLines={1} className="text-sm font-bold text-ink-soft">
          {t("poll.cardMeta", {
            count: poll.slots.length,
            slots: poll.slots.length,
            answered: poll.answeredCount,
            total: poll.participantCount,
          })}
          {poll.mine ? "" : ` · ${nameOf({ user: poll.creator })}`}
        </Text>
        {best && (
          <Text numberOfLines={1} className="mt-0.5 text-sm font-bold text-ink">
            {poll.finalSlotId ? "🎉" : "👑"} {slotText(best, i18n.language, zone)}
          </Text>
        )}
        {open && deadline && (
          <Text numberOfLines={1} className="text-xs font-bold text-ink-faint">
            {t("poll.deadline", { time: deadlineText(deadline, i18n.language, zone) })}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
