import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans, toDate } from "@tokuly/api";
import { checkInOpen, runsPlan } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { Check, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { keys, planClient } from "../api";
import { formatTime, planTimeZone } from "../dates";

/** Beside somebody going, for whoever runs the plan: when they checked in, or doing it for them by hand. */
export function CheckedIn({
  plan,
  participant,
}: {
  plan: plans.Plan;
  participant: plans.PlanParticipant;
}) {
  const { t, i18n } = useTranslation("plans");
  const queryClient = useQueryClient();
  const userId = participant.user?.id ?? "";
  const checkIn = useMutation({
    mutationFn: () => planClient().checkInParticipant({ planId: plan.id, userId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.peopleLists(plan.id) });
      void queryClient.invalidateQueries({ queryKey: keys.plan(plan.id) });
      say(PLANS_ANSWERS, "checkIn.byHandDone");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "plans" })),
  });
  const at = toDate(participant.checkedInAt);
  if (at)
    return (
      <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-success">
        <Check className="size-4" aria-hidden />
        {t("checkIn.at", { time: formatTime(at, i18n.language) })}
      </span>
    );
  const waits = participant.rsvp === plans.Rsvp.GOING;
  if (!waits || !runsPlan(plan) || !checkInOpen(plan, planTimeZone())) return null;
  return (
    <Button
      variant="secondary"
      size="sm"
      icon={<UserCheck className="size-4" />}
      disabled={checkIn.isPending}
      onClick={() => checkIn.mutate()}
    >
      {t("checkIn.byHand")}
    </Button>
  );
}
