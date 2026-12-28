import { useStore } from "@tanstack/react-form";
import { plans } from "@tokuly/api";
import { ANSWER_COMMENT_MAX, answerCommentRule } from "@tokuly/core/plans/rules";
import type { ReactNode } from "react";
import { Card } from "#/components/ui/card";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { FieldRow } from "#/components/ui/field";
import { useAppForm } from "#/components/ui/form";
import { useReason } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { planOffers } from "./actions";
import { RSVP_CHOICES, useMyPart, useRespond } from "./respond";

/**
 * The caller's answer to a plan: going, maybe or no in one tap (shown at
 * once, confirmed by the server), and a few words to go with it.
 */
export function RsvpCard({ plan }: { plan: plans.Plan }) {
  const { t } = useTranslation("plans");
  const mine = useMyPart(plan);
  const isHost = plan.myRole === plans.PlanRole.HOST;
  // A plan that is off or over keeps its card: nobody answers any more, and it says why.
  const closed = plan.status !== plans.PlanStatus.ACTIVE || plan.over;
  const answer = planOffers(plan, "page").own;
  const reasonOf = useReason(answer);
  const refused = answer.map(reasonOf).find(Boolean);
  const respond = useRespond(plan);
  const form = useAppForm({
    defaultValues: { comment: mine?.comment ?? "" },
    // The answer says itself what the server has against it (a toast).
    onSubmit: ({ value }) =>
      respond
        .mutateAsync({
          rsvp: plan.myRsvp === plans.Rsvp.WAITLISTED ? plans.Rsvp.GOING : plan.myRsvp,
          comment: value.comment,
        })
        .catch(() => undefined),
  });

  const current = plan.myRsvp === plans.Rsvp.WAITLISTED ? plans.Rsvp.GOING : plan.myRsvp;
  const counts: Record<number, number> = {
    [plans.Rsvp.GOING]: plan.counts?.going ?? 0,
    [plans.Rsvp.MAYBE]: plan.counts?.maybe ?? 0,
    [plans.Rsvp.DECLINED]: plan.counts?.declined ?? 0,
  };
  const commentChanged = useStore(
    form.store,
    (state) => state.values.comment.trim() !== (mine?.comment ?? ""),
  );
  const answered = plan.myRsvp !== plans.Rsvp.INVITED && plan.myRsvp !== plans.Rsvp.UNSPECIFIED;

  return (
    <Card className={cn(!answered && !closed && "bg-brand-soft")}>
      <p className="text-lg font-black">{answered || closed ? t("rsvp.title") : t("rsvp.ask")}</p>
      {plan.myRsvp === plans.Rsvp.WAITLISTED && (
        <p className="mt-1 text-sm font-bold text-ink-soft">
          {t("rsvp.waitlisted", { position: mine?.waitlistPosition ?? 1 })}
        </p>
      )}
      {plan.capacity > 0 && (
        <p className="mt-1 text-sm font-bold text-ink-soft">
          {t("rsvp.capacity", {
            count: plan.capacity,
            going: plan.counts?.going ?? 0,
            capacity: plan.capacity,
          })}
        </p>
      )}
      <ChoiceGroup
        label={t("rsvp.title")}
        value={current}
        onChange={(rsvp) => respond.mutate({ rsvp, comment: form.state.values.comment })}
        disabled={respond.isPending || closed}
        className="mt-3 grid grid-cols-3 gap-2"
      >
        {RSVP_CHOICES.map((choice) => (
          <RsvpChoice
            key={choice.key}
            rsvp={choice.rsvp}
            tone={choice.tone}
            emoji={choice.emoji}
            count={counts[choice.rsvp] ?? 0}
            disabled={isHost && choice.rsvp !== plans.Rsvp.GOING}
          >
            {t(`rsvp.${choice.key}`)}
          </RsvpChoice>
        ))}
      </ChoiceGroup>
      {refused && <p className="mt-2 text-sm font-bold text-ink-soft">{refused}</p>}
      {isHost && !closed && (
        <p className="mt-2 text-xs font-bold text-ink-soft">{t("rsvp.hostHint")}</p>
      )}
      {answered && (
        <form.AppForm>
          <form.Form className="mt-3">
            <FieldRow className="flex items-end gap-2">
              <form.AppField name="comment" validators={{ onChange: answerCommentRule }}>
                {(field) => (
                  <field.TextField
                    className="min-w-0 flex-1"
                    namespace="plans"
                    aria-label={t("rsvp.comment")}
                    placeholder={t("rsvp.commentPlaceholder")}
                    maxLength={ANSWER_COMMENT_MAX}
                    disabled={closed}
                  />
                )}
              </form.AppField>
              {commentChanged && (
                <form.SubmitButton variant="secondary" className="h-12 shrink-0">
                  {t("rsvp.saveComment")}
                </form.SubmitButton>
              )}
            </FieldRow>
          </form.Form>
        </form.AppForm>
      )}
    </Card>
  );
}

function RsvpChoice({
  rsvp,
  tone,
  emoji,
  count,
  disabled,
  children,
}: {
  rsvp: plans.Rsvp;
  tone: string;
  emoji: string;
  count: number;
  disabled: boolean;
  children: ReactNode;
}) {
  return (
    <Choice
      value={rsvp}
      disabled={disabled}
      className={(checked) =>
        cn(
          "pressable flex min-h-20 flex-col items-center justify-center gap-0.5 rounded-2xl border-[2.5px] px-1 py-2 text-center font-black data-[disabled]:opacity-50",
          checked ? cn("border-ink shadow-pop", tone) : "border-line bg-surface text-ink-soft",
        )
      }
    >
      <span className="text-2xl" aria-hidden>
        {emoji}
      </span>
      <span className="text-sm leading-tight">{children}</span>
      <span className="text-xs opacity-70">{count}</span>
    </Choice>
  );
}
