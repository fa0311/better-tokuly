import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { answerPlan, planKeys, showMyRsvp } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { asViewer, showPlanError } from "./actions";

/** The three answers to a plan, in their one order. */
export const RSVP_CHOICES = [
  { rsvp: plans.Rsvp.GOING, key: "going", emoji: "🙌", box: "bg-lime" },
  { rsvp: plans.Rsvp.MAYBE, key: "maybe", emoji: "🤔", box: "bg-sun" },
  { rsvp: plans.Rsvp.DECLINED, key: "declined", emoji: "🙏", box: "bg-surface-3" },
] as const;

/** The viewer among a plan's people. */
export function useMyPart(plan: plans.Plan): plans.PlanParticipant | undefined {
  const me = useMe();
  return plan.participants.find((participant) => participant.user?.id === me?.user?.id);
}

/** Answers a plan: shown at once, confirmed by the server. Without a `comment` the one given stays. */
export function useRespond(plan: plans.Plan, onAnswered?: () => void) {
  const queryClient = useQueryClient();
  const mine = useMyPart(plan);
  return useMutation({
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
      if (asked === plans.Rsvp.GOING && response.rsvp === plans.Rsvp.WAITLISTED)
        say(PLANS_ANSWERS, "rsvp.waitlistedToast");
      else
        say(
          PLANS_ANSWERS,
          asked === plans.Rsvp.GOING
            ? "rsvp.toast.going"
            : asked === plans.Rsvp.MAYBE
              ? "rsvp.toast.maybe"
              : "rsvp.toast.declined",
        );
    },
    onError: (error, _asked, context) => {
      // Only the answer goes back: whatever else arrived meanwhile stays.
      if (context?.before !== undefined) showMyRsvp(queryClient, plan.id, context.before);
      void queryClient.invalidateQueries({ queryKey: planKeys.plan(plan.id) });
      showPlanError(error);
    },
  });
}
