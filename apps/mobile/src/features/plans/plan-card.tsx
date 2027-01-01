import { plans } from "@tokuly/api";
import { planDay, planTimeText, untilText } from "@tokuly/core/plans";
import { router } from "expo-router";
import { CheckSquare, MapPin, MessageCircle, Receipt, Video } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Chip } from "#/components/card";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { sticker, useTheme } from "#/lib/theme";
import { AvatarStack, MyAnswerChip, PlanEmoji } from "./parts";
import { PlanActionRow } from "./plan-actions";

/** A plan in a list: when, what, where, who goes, the viewer's own answer, and what can be done with it. */
export function PlanCard({
  plan,
  zone,
  named = true,
}: {
  plan: plans.Plan;
  zone: string;
  /** Says which community's it is; not on that community's own page. */
  named?: boolean;
}) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const emojiText = useEmojiText();
  const cancelled = plan.status === plans.PlanStatus.CANCELLED;
  const until = !cancelled && !plan.over ? untilText(i18n, plan.time, zone) : undefined;
  const people = plan.participants.flatMap((participant) =>
    participant.user ? [participant.user] : [],
  );
  return (
    <View className="gap-3 rounded-card bg-surface p-4" style={sticker(colors)}>
      <Pressable
        testID={`plan-card-${plan.id}`}
        accessibilityRole="button"
        onPress={() => router.push(`/plans/${plan.id}`)}
        className={`flex-row gap-3 active:opacity-70 ${cancelled || plan.over ? "opacity-75" : ""}`}
      >
        <PlanEmoji emoji={plan.emoji} day={planDay(plan.time, zone)} size="md" />
        <View className="flex-1 gap-1">
          {named && plan.community && (
            <Text numberOfLines={1} className="text-xs font-black text-brand">
              {emojiText(plan.community.name, 12)}
            </Text>
          )}
          <View className="flex-row items-center gap-2">
            <Text
              numberOfLines={1}
              className={`flex-1 text-lg font-black text-ink ${cancelled ? "line-through" : ""}`}
            >
              {emojiText(plan.title, 18)}
            </Text>
            {cancelled ? (
              <Chip tone="danger">{t("plan.cancelled")}</Chip>
            ) : (
              <MyAnswerChip plan={plan} />
            )}
          </View>
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="text-sm font-bold text-ink-soft">
              {planTimeText(i18n, plan.time, zone)}
            </Text>
            {until && <Chip tone="brandSoft">{until}</Chip>}
          </View>
          {plan.online && (
            <View className="flex-row items-center gap-1">
              <Video size={14} color={colors["ink-soft"]} />
              <Text className="text-sm text-ink-soft">{t("plan.online")}</Text>
            </View>
          )}
          {plan.place?.name ? (
            <View className="flex-row items-center gap-1">
              <MapPin size={14} color={colors["ink-soft"]} />
              <Text numberOfLines={1} className="flex-1 text-sm text-ink-soft">
                {plan.place.name}
              </Text>
            </View>
          ) : null}
          <View className="mt-1 flex-row flex-wrap items-center gap-x-3 gap-y-1">
            <AvatarStack users={people} total={plan.counts?.going ?? people.length} />
            <Text className="text-xs font-bold text-ink-soft">
              {t("plan.goingCount", { count: plan.counts?.going ?? 0 })}
            </Text>
            {plan.placesLeft !== undefined && !cancelled && !plan.over && (
              <Text className="text-xs font-bold text-ink-soft">
                {plan.placesLeft > 0
                  ? t("plan.placesLeft", { count: plan.placesLeft })
                  : t("plan.full")}
              </Text>
            )}
            {plan.checklistCount > 0 && (
              <Count
                testID="plan-card-checklist"
                icon={<CheckSquare size={14} color={colors["ink-soft"]} />}
                count={`${plan.checklistDoneCount}/${plan.checklistCount}`}
              />
            )}
            {plan.expenseCount > 0 && (
              <Count
                testID="plan-card-expenses"
                icon={<Receipt size={14} color={colors["ink-soft"]} />}
                count={`${plan.expenseCount}`}
              />
            )}
            {plan.commentCount > 0 && (
              <Count
                testID="plan-card-comments"
                icon={<MessageCircle size={14} color={colors["ink-soft"]} />}
                count={`${plan.commentCount}`}
              />
            )}
          </View>
        </View>
      </Pressable>
      <PlanActionRow plan={plan} />
    </View>
  );
}

/** How much of something the plan has, as its icon and a number. */
function Count({ icon, count, testID }: { icon: ReactNode; count: string; testID: string }) {
  return (
    <View testID={testID} className="flex-row items-center gap-0.5">
      {icon}
      <Text className="text-xs font-bold text-ink-soft">{count}</Text>
    </View>
  );
}
