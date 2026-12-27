import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { plans } from "@tokuly/api";
import { answerPlan, canInvite, rsvpKey } from "@tokuly/core/plans";
import { router } from "expo-router";
import { UserPlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { UserFace, UserName } from "#/components/identity";
import { toast } from "#/components/toast";
import { FriendPicker } from "#/features/friends/friend-picker";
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
      toast.success(
        response.invitedCount > 0
          ? t("people.invited", { count: response.invitedCount })
          : t("people.invitedNone"),
      );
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
              <Pressable
                key={participant.user?.id}
                accessibilityRole="button"
                onPress={() => participant.user && router.push(`/u/${participant.user.handle}`)}
                className="flex-row items-center gap-3"
              >
                <UserFace link={false} user={participant.user} size="sm" />
                <View className="flex-1">
                  {/* As high as the word of who is on their way, which stands here and not beside the
                      comment: there it would wrap that anew and move the rows below. */}
                  <View className="h-7 flex-row items-center gap-1.5">
                    <UserName
                      link={false}
                      user={participant.user}
                      size="md"
                      className="font-black text-ink"
                    />
                    {participant.role === plans.PlanRole.HOST && (
                      <Text className="text-xs font-black text-brand">{t("people.host")}</Text>
                    )}
                    {participant.role === plans.PlanRole.CO_HOST && (
                      <Text className="text-xs font-black text-brand">{t("people.coHost")}</Text>
                    )}
                    {trip && (
                      <View className="ml-auto shrink-0">
                        <OnTheWay trip={trip} />
                      </View>
                    )}
                  </View>
                  {participant.comment ? (
                    <Text className="text-sm text-ink-soft">「{participant.comment}」</Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
      <FriendPicker
        testID="plan-friend"
        visible={picking}
        title={t("people.inviteTitle")}
        lead={t("people.inviteLead")}
        initial={[]}
        taken={plan.participants.flatMap((participant) =>
          participant.user ? [participant.user.id] : [],
        )}
        confirmLabel={t("people.inviteConfirm")}
        busy={invite.isPending}
        onConfirm={(people) => (people.length > 0 ? invite.mutate(people) : setPicking(false))}
        onClose={() => setPicking(false)}
      />
    </Card>
  );
}
