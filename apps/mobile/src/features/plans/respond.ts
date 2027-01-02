import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { plans } from "@tokuly/api";
import { myPart, respondToPlan, rsvpAnswer, rsvpChoices } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { useTranslation } from "react-i18next";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { asViewer, showPlanError } from "./actions";

/** The viewer among a plan's people. */
export const useMyPart = (plan: plans.Plan) => myPart(plan, useMe()?.user?.id);

/** Answers a plan (`respondToPlan`). Without a `comment` the one given stays. */
export function useMyAnswer(plan: plans.Plan, onAnswered?: (comment: string | undefined) => void) {
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const mine = useMyPart(plan);
  const respond = useMutation({
    mutationFn: ({ rsvp, comment = mine?.comment }: { rsvp: plans.Rsvp; comment?: string }) =>
      asViewer((service) => respondToPlan(queryClient, service, plan.id, { rsvp, comment })),
    onSuccess: (answer, { rsvp: asked, comment }) => {
      if (!answer) return;
      onAnswered?.(comment);
      say(PLANS_ANSWERS, rsvpAnswer(asked, answer.rsvp), {
        position: answer.plan?.myWaitlistPosition,
      });
    },
    onError: showPlanError,
  });
  return {
    give: respond.mutate,
    isPending: respond.isPending,
    choices: rsvpChoices(t, plan).map((choice) => ({
      ...choice,
      box: choice.tint ? TINT_CLASS[choice.tint] : "bg-surface-3",
    })),
  };
}
