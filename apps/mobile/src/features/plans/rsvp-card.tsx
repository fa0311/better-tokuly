import { plans } from "@tokuly/api";
import { ANSWER_COMMENT_MAX } from "@tokuly/core/plans/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { TextField } from "#/components/text-field";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { planOffers } from "./plan-actions";
import { RSVP_CHOICES, useMyPart, useRespond } from "./respond";

/**
 * The viewer's answer: going, maybe or no in one tap (shown at once,
 * confirmed by the server), and a few words to go with it.
 */
export function RsvpCard({ plan }: { plan: plans.Plan }) {
  const { t } = useTranslation(["plans", "errors"]);
  const { colors } = useTheme();
  const mine = useMyPart(plan);
  const [comment, setComment] = useState<string | null>(null);
  const text = comment ?? mine?.comment ?? "";
  const isHost = plan.myRole === plans.PlanRole.HOST;

  // A plan that is off or over keeps its card: nobody answers any more, and it says why.
  const closed = plan.status !== plans.PlanStatus.ACTIVE || plan.over;
  const refused = planOffers(plan, "page").own.find(({ dimmed }) => dimmed)?.dimmed;
  const respond = useRespond(plan, () => setComment(null));

  const current = plan.myRsvp === plans.Rsvp.WAITLISTED ? plans.Rsvp.GOING : plan.myRsvp;
  const counts: Record<number, number> = {
    [plans.Rsvp.GOING]: plan.counts?.going ?? 0,
    [plans.Rsvp.MAYBE]: plan.counts?.maybe ?? 0,
    [plans.Rsvp.DECLINED]: plan.counts?.declined ?? 0,
  };
  const answered = plan.myRsvp !== plans.Rsvp.INVITED && plan.myRsvp !== plans.Rsvp.UNSPECIFIED;
  const commentChanged = text.trim() !== (mine?.comment ?? "");

  return (
    <View
      testID="plan-rsvp"
      className={`gap-3 rounded-card p-4 ${answered || closed ? "bg-surface" : "bg-brand-soft"}`}
      style={sticker(colors)}
    >
      <Text className="text-lg font-black text-ink">
        {answered || closed ? t("rsvp.title") : t("rsvp.ask")}
      </Text>
      {plan.myRsvp === plans.Rsvp.WAITLISTED && (
        <Text className="-mt-2 text-sm font-bold text-ink-soft">
          {t("rsvp.waitlisted", { position: mine?.waitlistPosition ?? 1 })}
        </Text>
      )}
      {plan.capacity > 0 && (
        <Text className="-mt-2 text-sm font-bold text-ink-soft">
          {t("rsvp.capacity", {
            count: plan.capacity,
            going: plan.counts?.going ?? 0,
            capacity: plan.capacity,
          })}
        </Text>
      )}
      <View accessibilityRole="radiogroup" className="flex-row gap-2">
        {RSVP_CHOICES.map((choice) => {
          const active = current === choice.rsvp;
          const disabled =
            closed || respond.isPending || (isHost && choice.rsvp !== plans.Rsvp.GOING);
          return (
            <Pressable
              key={choice.key}
              testID={`plan-rsvp-${choice.key}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: active, disabled }}
              disabled={disabled}
              onPress={() => respond.mutate({ rsvp: choice.rsvp, comment: text })}
              className={`min-h-20 flex-1 items-center justify-center gap-0.5 rounded-2xl px-1 py-2 ${active ? choice.box : "bg-surface-2"} ${disabled && !active ? "opacity-50" : ""}`}
              style={active ? sticker(colors, "sm") : undefined}
            >
              <Text className="text-2xl leading-8">{choice.emoji}</Text>
              <Text
                className="text-sm font-black"
                style={{
                  color: active && choice.box !== "bg-surface-3" ? INK_ON_BRIGHT : colors.ink,
                }}
              >
                {t(`rsvp.${choice.key}`)}
              </Text>
              <Text className="text-xs text-ink-soft">{counts[choice.rsvp] ?? 0}</Text>
            </Pressable>
          );
        })}
      </View>
      {refused && (
        <Text testID="plan-rsvp-closed" className="text-sm font-bold text-ink-soft">
          {t(refused.key)}
        </Text>
      )}
      {isHost && !closed && (
        <Text className="text-xs font-bold text-ink-soft">{t("rsvp.hostHint")}</Text>
      )}
      {answered && (
        <View className="gap-2">
          <TextField
            testID="plan-rsvp-comment"
            label={t("rsvp.comment")}
            placeholder={t("rsvp.commentPlaceholder")}
            value={text}
            maxLength={ANSWER_COMMENT_MAX}
            editable={!closed}
            onChangeText={setComment}
          />
          {commentChanged && (
            <Button
              testID="plan-rsvp-save-comment"
              variant="secondary"
              size="sm"
              loading={respond.isPending}
              onPress={() => respond.mutate({ rsvp: current, comment: text })}
            >
              {t("rsvp.saveComment")}
            </Button>
          )}
        </View>
      )}
    </View>
  );
}
