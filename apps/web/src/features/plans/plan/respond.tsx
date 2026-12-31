import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { plans } from "@tokuly/api";
import { myPart, respondToPlan, rsvpAnswer, rsvpChoices } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { toast } from "sonner";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { planClient } from "../api";

/** The caller among a plan's people. */
export const useMyPart = (plan: plans.Plan) => myPart(plan, useMe()?.user?.id);

/** Answers a plan (`respondToPlan`). Without a `comment` the one given stays. */
export function useMyAnswer(plan: plans.Plan) {
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const mine = useMyPart(plan);
  const respond = useMutation({
    // One after the other: the last one given is the answer.
    scope: { id: `answer ${plan.id}` },
    mutationFn: ({ rsvp, comment = mine?.comment }: { rsvp: plans.Rsvp; comment?: string }) =>
      respondToPlan(queryClient, planClient(), plan.id, { rsvp, comment }),
    onSuccess: (answer, { rsvp: asked }) =>
      say(PLANS_ANSWERS, rsvpAnswer(asked, answer.rsvp), {
        position: answer.plan?.myWaitlistPosition,
      }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "plans" })),
  });
  return {
    give: respond.mutate,
    giveNow: respond.mutateAsync,
    choices: rsvpChoices(t, plan).map((choice) => ({
      ...choice,
      tone: choice.tint ? `${TINT_CLASS[choice.tint]} text-[#17122b]` : "bg-surface-3 text-ink",
    })),
  };
}
