import { useQueryClient } from "@tanstack/react-query";
import { plans, toDate } from "@tokuly/api";
import { checkInOpen, formatTime, planKeys, runsPlan } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { Check, UserCheck } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { useWrite } from "#/features/session/use-write";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { usePlanZone } from "./data";

/** Beside somebody going, for whoever runs the plan: when they checked in, or doing it for them by hand. */
export function CheckedIn({
  plan,
  participant,
}: {
  plan: plans.Plan;
  participant: plans.PlanParticipant;
}) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const checkIn = useWrite({
    scope: `plan-check-in-${plan.id}`,
    namespace: "plans",
    send: (account, userId: string) =>
      account.api.service(plans.PlanService).checkInParticipant({ planId: plan.id, userId }),
    done: () => {
      void queryClient.invalidateQueries({ queryKey: planKeys.peopleLists(plan.id) });
      void queryClient.invalidateQueries({ queryKey: planKeys.plan(plan.id) });
      say(PLANS_ANSWERS, "checkIn.byHandDone");
    },
  });
  const { user } = participant;
  const at = toDate(participant.checkedInAt);
  if (at)
    return (
      <View className="flex-row items-center gap-1">
        <Check size={16} color={colors["word-success"]} />
        <Text className="text-xs font-bold text-success">
          {t("checkIn.at", { time: formatTime(at, i18n.language, zone) })}
        </Text>
      </View>
    );
  const waits = participant.rsvp === plans.Rsvp.GOING;
  if (!user || !waits || !runsPlan(plan) || !checkInOpen(plan, zone)) return null;
  return (
    <Button
      testID={`check-in-${user.handle}`}
      size="sm"
      variant="secondary"
      icon={<UserCheck size={16} color={colors.ink} />}
      disabled={checkIn.isPending}
      onPress={() => checkIn.write(user.id)}
    >
      {t("checkIn.byHand")}
    </Button>
  );
}
