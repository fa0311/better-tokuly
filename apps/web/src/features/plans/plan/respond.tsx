import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { rsvpAnswer, showMyRsvp } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { toast } from "sonner";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { answerPlan, keys, planClient } from "../api";

/** The four answers to a plan, in their one order, whoever's plan it is. */
const RSVP_CHOICES = [
  { rsvp: plans.Rsvp.GOING, key: "going", emoji: "🙌", tone: "bg-lime text-[#17122b]" },
  { rsvp: plans.Rsvp.MAYBE, key: "maybe", emoji: "🤔", tone: "bg-sun text-[#17122b]" },
  { rsvp: plans.Rsvp.DECLINED, key: "declined", emoji: "🙏", tone: "bg-surface-3 text-ink" },
  { rsvp: plans.Rsvp.INTERESTED, key: "interested", emoji: "⭐", tone: "bg-mint text-[#17122b]" },
] as const;

/** The caller among a plan's people. */
export function useMyPart(plan: plans.Plan): plans.PlanParticipant | undefined {
  const me = useMe();
  return plan.participants.find((participant) => participant.user?.id === me?.user?.id);
}

/**
 * Answers a plan: shown at once, confirmed by the server. Without a `comment` the one given stays. A
 * full plan's 「行く」 says that it is its waitlist one joins.
 */
export function useMyAnswer(plan: plans.Plan) {
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const mine = useMyPart(plan);
  const respond = useMutation({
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
      say(PLANS_ANSWERS, rsvpAnswer(asked, response.rsvp), {
        position: response.plan?.myWaitlistPosition,
      });
    },
    onError: (error, _asked, context) => {
      // Only the answer goes back: whatever else arrived meanwhile (a new item, someone else's answer) stays.
      if (context?.before !== undefined) showMyRsvp(queryClient, plan.id, context.before);
      void queryClient.invalidateQueries({ queryKey: keys.plan(plan.id) });
      toast.error(errorMessage(error, { namespace: "plans" }));
    },
  });
  const isIn = plan.myRsvp === plans.Rsvp.GOING || plan.myRsvp === plans.Rsvp.WAITLISTED;
  const waits = plan.placesLeft === 0 && !isIn;
  return {
    give: respond.mutate,
    giveNow: respond.mutateAsync,
    isPending: respond.isPending,
    choices: RSVP_CHOICES.map((choice) => ({
      ...choice,
      label: t(choice.key === "going" && waits ? "rsvp.joinWaitlist" : `rsvp.${choice.key}`),
    })),
  };
}
