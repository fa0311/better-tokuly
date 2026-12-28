import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { answerPlan, planKeys, rsvpAnswer, showMyRsvp } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { useTranslation } from "react-i18next";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { asViewer, showPlanError } from "./actions";

/** The four answers to a plan, in their one order, whoever's plan it is. */
const RSVP_CHOICES = [
  { rsvp: plans.Rsvp.GOING, key: "going", emoji: "🙌", box: "bg-lime" },
  { rsvp: plans.Rsvp.MAYBE, key: "maybe", emoji: "🤔", box: "bg-sun" },
  { rsvp: plans.Rsvp.DECLINED, key: "declined", emoji: "🙏", box: "bg-surface-3" },
  { rsvp: plans.Rsvp.INTERESTED, key: "interested", emoji: "⭐", box: "bg-mint" },
] as const;

/** The viewer among a plan's people. */
export function useMyPart(plan: plans.Plan): plans.PlanParticipant | undefined {
  const me = useMe();
  return plan.participants.find((participant) => participant.user?.id === me?.user?.id);
}

/**
 * Answers a plan: shown at once, confirmed by the server. Without a `comment` the one given stays. A
 * full plan's 「行く」 says that it is its waitlist one joins.
 */
export function useMyAnswer(plan: plans.Plan, onAnswered?: () => void) {
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const mine = useMyPart(plan);
  const respond = useMutation({
    mutationFn: ({ rsvp, comment }: { rsvp: plans.Rsvp; comment?: string }) =>
      asViewer((service) =>
        answerPlan(
          queryClient,
          plan.id,
          service.respondToPlan({
            planId: plan.id,
            rsvp,
            comment: (comment ?? mine?.comment ?? "").trim(),
          }),
        ),
      ),
    onMutate: async ({ rsvp }) => {
      // A read on its way would put the old answer back over this one.
      await queryClient.cancelQueries({ queryKey: planKeys.plan(plan.id) });
      return { before: showMyRsvp(queryClient, plan.id, rsvp) };
    },
    onSuccess: (response, { rsvp: asked }) => {
      if (!response) return;
      onAnswered?.();
      say(PLANS_ANSWERS, rsvpAnswer(asked, response.rsvp), {
        position: response.plan?.myWaitlistPosition,
      });
    },
    onError: (error, _asked, context) => {
      // Only the answer goes back: whatever else arrived meanwhile stays.
      if (context?.before !== undefined) showMyRsvp(queryClient, plan.id, context.before);
      void queryClient.invalidateQueries({ queryKey: planKeys.plan(plan.id) });
      showPlanError(error);
    },
  });
  const isIn = plan.myRsvp === plans.Rsvp.GOING || plan.myRsvp === plans.Rsvp.WAITLISTED;
  const waits = plan.placesLeft === 0 && !isIn;
  return {
    give: respond.mutate,
    isPending: respond.isPending,
    choices: RSVP_CHOICES.map((choice) => ({
      ...choice,
      label: t(choice.key === "going" && waits ? "rsvp.joinWaitlist" : `rsvp.${choice.key}`),
    })),
  };
}
