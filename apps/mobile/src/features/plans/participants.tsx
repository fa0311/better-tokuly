import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { plans } from "@tokuly/api";
import { answerPlan, canInvite, rsvpKey } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { UserPlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card, Chip } from "#/components/card";
import { UserRow } from "#/components/identity";
import { PeoplePickerSheet } from "#/components/people-picker";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asViewer, showPlanError } from "./actions";
import { OnTheWay, usePlanTrips } from "./on-the-way";

/** Who is in the plan, by answer: going first, then maybe, waiting, not answered, declined. */
const ORDER = [
  plans.Rsvp.GOING,
  plans.Rsvp.MAYBE,
  plans.Rsvp.WAITLISTED,
  plans.Rsvp.INVITED,
  plans.Rsvp.DECLINED,
];

/** The people of a plan grouped by their answer, with their few words; inviting more friends. */
export function Participants({ plan }: { plan: plans.Plan }) {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const trips = usePlanTrips(plan);
  const [picking, setPicking] = useState(false);

  const invite = useMutation({
    mutationFn: (people: common.UserSummary[]) =>
      asViewer((service) =>
        answerPlan(
          queryClient,
          plan.id,
          service.inviteToPlan({ planId: plan.id, userIds: people.map((user) => user.id) }),
        ),
      ),
    onSuccess: (response) => {
      if (!response) return;
      setPicking(false);
      say(PLANS_ANSWERS, response.invitedCount > 0 ? "people.invited" : "people.invitedNone", {
        count: response.invitedCount,
      });
    },
    onError: showPlanError,
  });

  const groups = ORDER.map((rsvp) => ({
    rsvp,
    people: plan.participants
      .filter((participant) => participant.rsvp === rsvp)
      .sort((a, b) => a.waitlistPosition - b.waitlistPosition),
  })).filter((group) => group.people.length > 0);

  return (
    <Card testID="plan-participants" className="gap-3 p-4">
      <View className="flex-row items-center">
        <Text className="flex-1 text-lg font-black text-ink">
          {t("people.title", { count: plan.participants.length })}
        </Text>
        {canInvite(plan) && !plan.over && (
          <Button
            testID="plan-invite"
            variant="secondary"
            size="sm"
            icon={<UserPlus size={16} color={colors.ink} />}
            onPress={() => setPicking(true)}
          >
            {t("people.invite")}
          </Button>
        )}
      </View>
      {groups.map((group) => (
        <View key={group.rsvp} className="gap-2">
          <Text className="text-xs font-black text-ink-soft">
            {t(`rsvp.group.${rsvpKey(group.rsvp)}`)} · {group.people.length}
          </Text>
          {group.people.map((participant) => {
            const trip = trips.find(({ user }) => user?.id === participant.user?.id);
            return (
              <UserRow
                key={participant.user?.id}
                user={participant.user}
                size="sm"
                hideHandle
                badges={
                  // As high as the word of who is on their way, which stands here and not beside the
                  // comment: there it would wrap that anew and move the rows below.
                  <View className="h-7 grow flex-row items-center gap-1.5">
                    {participant.role === plans.PlanRole.HOST && <Chip>{t("people.host")}</Chip>}
                    {participant.role === plans.PlanRole.CO_HOST && (
                      <Chip>{t("people.coHost")}</Chip>
                    )}
                    {trip && (
                      <View className="ml-auto shrink-0">
                        <OnTheWay trip={trip} />
                      </View>
                    )}
                  </View>
                }
                note={
                  participant.comment ? (
                    <Text className="text-sm text-ink-soft">「{participant.comment}」</Text>
                  ) : undefined
                }
              />
            );
          })}
        </View>
      ))}
      <PeoplePickerSheet
        testID="plan-friend"
        visible={picking}
        title={t("people.inviteTitle")}
        description={t("people.inviteLead")}
        taken={plan.participants.flatMap((participant) =>
          participant.user ? [participant.user.id] : [],
        )}
        confirmLabel={t("people.inviteConfirm")}
        loading={invite.isPending}
        onConfirm={(people) => (people.length > 0 ? invite.mutate(people) : setPicking(false))}
        onClose={() => setPicking(false)}
      />
    </Card>
  );
}
