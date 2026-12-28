import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { showMyRsvp } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { toast } from "sonner";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useMe } from "#/stores/session";
import { answerPlan, keys, planClient } from "../api";

/** The three answers to a plan, in their one order. */
export const RSVP_CHOICES = [
  { rsvp: plans.Rsvp.GOING, key: "going", emoji: "🙌", tone: "bg-lime text-[#17122b]" },
  { rsvp: plans.Rsvp.MAYBE, key: "maybe", emoji: "🤔", tone: "bg-sun text-[#17122b]" },
  { rsvp: plans.Rsvp.DECLINED, key: "declined", emoji: "🙏", tone: "bg-surface-3 text-ink" },
] as const;

/** The caller among a plan's people. */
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
      answerPlan(
        queryClient,
        plan.id,
        planClient().respondToPlan({
          planId: plan.id,
          rsvp,
          comment: (comment ?? mine?.comment ?? "").trim(),
        }),
      ),
    onMutate: async ({ rsvp }) => {
      // A read that is on its way would put the old answer back over this one.
      await queryClient.cancelQueries({ queryKey: keys.plan(plan.id) });
      return { before: showMyRsvp(queryClient, plan.id, rsvp) };
    },
    onSuccess: (response, { rsvp: asked }) => {
      void queryClient.invalidateQueries({ queryKey: keys.split(plan.id) });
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
      // Only the answer goes back: whatever else arrived meanwhile (a new item, someone else's answer) stays.
      if (context?.before !== undefined) showMyRsvp(queryClient, plan.id, context.before);
      void queryClient.invalidateQueries({ queryKey: keys.plan(plan.id) });
      toast.error(errorMessage(error, { namespace: "plans" }));
    },
  });
}
