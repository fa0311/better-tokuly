import { type community, plans } from "@tokuly/api";
import type { Slot } from "@tokuly/core/actions";
import { checkInOpen, planOffers } from "@tokuly/core/plans";
import { ANSWER_COMMENT_MAX } from "@tokuly/core/plans/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { FitText } from "#/components/fit-text";
import { RelationButton } from "#/components/relation-button";
import { SteadyText } from "#/components/steady-text";
import { FieldRow, TextField } from "#/components/text-field";
import { useJoin } from "#/features/community/membership";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { usePlanZone } from "./data";
import { useMyAnswer, useMyPart } from "./respond";

/**
 * The answer slot: the viewer's answer to a plan in one tap (shown at once, confirmed by the
 * server), and a few words to go with it. Who is not a member of the community whose plan it is
 * joins it here instead.
 */
export function RsvpCard({
  plan,
  community: c,
}: {
  plan: plans.Plan;
  community: community.Community | undefined;
}) {
  const [slot] = planOffers(plan, c, { surface: "page", client: "app" }).own;
  if (c && slot?.id === "joinCommunity") return <JoinFirst community={c} slot={slot} />;
  // Put out of the community: nobody asks them.
  if (c && !slot) return null;
  return <Answer plan={plan} community={c} />;
}

/** A request on its way is its state. */
function JoinFirst({ community: c, slot }: { community: community.Community; slot: Slot }) {
  const { t } = useTranslation("community");
  const { colors } = useTheme();
  const joining = useJoin(c);
  const Icon = ACTION_ICONS[slot.icon];
  return (
    <View className="gap-3 rounded-card bg-surface p-4" style={sticker(colors)}>
      <Text className="font-bold text-ink">{t("plan.joinFirst")}</Text>
      {joining.requested ? (
        <RelationButton
          testID="plan-join-community"
          kind="join"
          state="requested"
          loading={joining.busy}
          onPress={joining.press}
        />
      ) : (
        <Button
          testID="plan-join-community"
          icon={<Icon size={16} color={colors["on-brand"]} />}
          loading={joining.busy}
          onPress={joining.press}
        >
          {t(slot.label)}
        </Button>
      )}
      {joining.sheet}
    </View>
  );
}

function Answer({
  plan,
  community: c,
}: {
  plan: plans.Plan;
  community: community.Community | undefined;
}) {
  const { t } = useTranslation(["plans", "errors"]);
  const { colors } = useTheme();
  const mine = useMyPart(plan);
  const [comment, setComment] = useState<string | null>(null);
  const text = comment ?? mine?.comment ?? "";
  // The host of a plan among friends is coming; a community's may give any answer.
  const staysGoing = !plan.community && plan.myRole === plans.PlanRole.HOST;

  // A plan that is off or over keeps its card: nobody answers any more, and it says why.
  const closed = plan.status !== plans.PlanStatus.ACTIVE || plan.over;
  const refused = planOffers(plan, c, { surface: "page", client: "app" }).own.find(
    ({ dimmed }) => dimmed,
  )?.dimmed;
  const answers = useMyAnswer(plan, (sent) =>
    // What was typed since stays, for another answer.
    setComment((now) => (now === sent ? null : now)),
  );

  const current = plan.myRsvp === plans.Rsvp.WAITLISTED ? plans.Rsvp.GOING : plan.myRsvp;
  const counts: Record<number, number> = {
    [plans.Rsvp.GOING]: plan.counts?.going ?? 0,
    [plans.Rsvp.MAYBE]: plan.counts?.maybe ?? 0,
    [plans.Rsvp.DECLINED]: plan.counts?.declined ?? 0,
    [plans.Rsvp.INTERESTED]: plan.counts?.interested ?? 0,
  };
  const places = t("rsvp.capacity", {
    count: plan.capacity,
    going: plan.counts?.going ?? 0,
    capacity: plan.capacity,
  });
  const waiting = `${places} · ${t("rsvp.waitlisted", { position: plan.myWaitlistPosition || 1 })}`;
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
      {plan.capacity > 0 && (
        // As high from the start as with one's place in the queue: an answer moves nothing under it.
        <SteadyText others={[waiting]} className="-mt-2 text-sm font-bold text-ink-soft">
          {plan.myRsvp === plans.Rsvp.WAITLISTED ? waiting : places}
        </SteadyText>
      )}
      <PlanNumbers plan={plan} />
      <View accessibilityRole="radiogroup" className="flex-row gap-1.5">
        {answers.choices.map((choice) => {
          const active = current === choice.rsvp;
          const disabled =
            Boolean(refused) ||
            closed ||
            answers.isPending ||
            (staysGoing && choice.rsvp !== plans.Rsvp.GOING);
          return (
            <Pressable
              key={choice.key}
              testID={`plan-rsvp-${choice.key}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: active, disabled }}
              disabled={disabled}
              onPress={() => answers.give({ rsvp: choice.rsvp, comment: text })}
              className={`min-h-20 flex-1 items-center justify-center gap-0.5 rounded-2xl px-1.5 py-2 ${active ? choice.box : "border-2 border-transparent bg-surface-2"} ${disabled && !active ? "opacity-50" : ""}`}
              style={active ? sticker(colors, "sm") : undefined}
            >
              <Text className="text-2xl leading-8">{choice.emoji}</Text>
              <AnswerLabel
                others={choice.others}
                color={active && choice.box !== "bg-surface-3" ? INK_ON_BRIGHT : colors.ink}
              >
                {choice.label}
              </AnswerLabel>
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
      {staysGoing && !closed && (
        <Text className="text-xs font-bold text-ink-soft">{t("rsvp.hostHint")}</Text>
      )}
      <FieldRow>
        <View className="flex-1">
          <TextField
            testID="plan-rsvp-comment"
            label={t("rsvp.comment")}
            placeholder={t("rsvp.commentPlaceholder")}
            value={text}
            maxLength={ANSWER_COMMENT_MAX}
            editable={!closed && !refused}
            onChangeText={setComment}
          />
        </View>
        {/* There from the start: nothing moves with the first letter. Before an answer the words go with it. */}
        <View>
          <Button
            testID="plan-rsvp-save-comment"
            variant="secondary"
            disabled={!answered || !commentChanged || closed || Boolean(refused)}
            loading={answers.isPending}
            onPress={() => answers.give({ rsvp: current, comment: text })}
          >
            {t("rsvp.saveComment")}
          </Button>
        </View>
      </FieldRow>
    </View>
  );
}

/** How full a plan is and who waits or came, as far as there is anything to say. */
function PlanNumbers({ plan }: { plan: plans.Plan }) {
  const { t } = useTranslation("plans");
  const zone = usePlanZone();
  const { waitlisted = 0, attended = 0 } = plan.counts ?? {};
  const left = plan.placesLeft;
  // From the start of check-in on: the first one to check in moves nothing.
  const checksIn = attended > 0 || checkInOpen(plan, zone);
  if (left === undefined && waitlisted === 0 && !checksIn) return null;
  return (
    <View className="flex-row flex-wrap gap-1.5">
      {left !== undefined &&
        (left > 0 ? (
          <Chip>{t("plan.placesLeft", { count: left })}</Chip>
        ) : (
          <Chip tone="sun">{t("plan.full")}</Chip>
        ))}
      {waitlisted > 0 && <Chip>{t("plan.waitlist", { count: waitlisted })}</Chip>}
      {checksIn && <Chip>{t("plan.attended", { count: attended })}</Chip>}
    </View>
  );
}

/** What an answer says, in the room of what it says once it is pressed: the answers stay as high. */
function AnswerLabel({
  children,
  others,
  color,
}: {
  children: string;
  others: readonly string[];
  color: string;
}) {
  const label = { wraps: true, size: 12, smallest: 9, className: "text-center text-xs font-black" };
  return (
    <View className="w-full flex-row items-center">
      <View className="w-full shrink-0">
        <FitText {...label} style={{ color }}>
          {children}
        </FitText>
      </View>
      {others
        .filter((other) => other !== children)
        .map((other) => (
          <View
            key={other}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            className="w-full shrink-0 opacity-0"
            style={{ marginLeft: "-100%" }}
          >
            <FitText {...label}>{other}</FitText>
          </View>
        ))}
    </View>
  );
}
