import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { plans } from "@tokuly/api";
import { quoted } from "@tokuly/core/format";
import {
  answerPlan,
  canInvite,
  type ParticipantAction,
  participantActions,
  RSVP_ORDER,
  rsvpKey,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { Crown, ShieldCheck, ShieldMinus, UserMinus, UserPlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Card, Chip } from "#/components/card";
import { UserRow, useNameOf } from "#/components/identity";
import { Section } from "#/components/page";
import { PeoplePickerSheet } from "#/components/people-picker";
import { useMe } from "#/features/session/store";
import { useWrite } from "#/features/session/use-write";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asViewer, showPlanError } from "./actions";
import { CheckedIn } from "./checked-in";
import { OnTheWay, usePlanTrips } from "./on-the-way";

/**
 * The people of a plan grouped by their answer, with their few words and what a host can do about
 * each of them; inviting more friends.
 */
export function Participants({ plan }: { plan: plans.Plan }) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const trips = usePlanTrips(plan);
  const [picking, setPicking] = useState(false);
  const nameOf = useNameOf();
  const me = useMe()?.user?.id;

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

  const setRole = useWrite({
    scope: `plan-people-${plan.id}`,
    namespace: "plans",
    once: true,
    send: (account, { userId, role }: { userId: string; role: plans.PlanRole }) =>
      answerPlan(
        queryClient,
        plan.id,
        account.api.service(plans.PlanService).setPlanRole({ planId: plan.id, userId, role }),
      ),
    done: () => {},
  });
  const remove = useWrite({
    scope: `plan-people-${plan.id}`,
    namespace: "plans",
    once: true,
    send: (account, userId: string) =>
      answerPlan(
        queryClient,
        plan.id,
        account.api.service(plans.PlanService).removePlanParticipant({ planId: plan.id, userId }),
      ),
    done: () => say(PLANS_ANSWERS, "people.removed"),
  });
  const entriesFor = (participant: plans.PlanParticipant): SheetAction[] => {
    const userId = participant.user?.id ?? "";
    const name = nameOf({ user: participant.user });
    const entries: Record<ParticipantAction, SheetAction> = {
      makeGuest: {
        key: "make-guest",
        label: t("people.makeGuest"),
        icon: <ShieldMinus size={20} color={colors.ink} />,
        onPress: () => setRole.write({ userId, role: plans.PlanRole.GUEST }),
      },
      makeCoHost: {
        key: "make-co-host",
        label: t("people.makeCoHost"),
        icon: <ShieldCheck size={20} color={colors.ink} />,
        onPress: () => setRole.write({ userId, role: plans.PlanRole.CO_HOST }),
      },
      handOver: {
        key: "hand-over",
        label: t("people.handOver"),
        icon: <Crown size={20} color={colors.ink} />,
        onPress: () =>
          setRole.ask(
            {
              title: t("people.handOverTitle", { name }),
              description: t("people.handOverBody"),
              confirmLabel: t("people.handOver"),
            },
            { userId, role: plans.PlanRole.HOST },
          ),
      },
      remove: {
        key: "remove",
        label: t("people.remove"),
        icon: <UserMinus size={20} color={colors.danger} />,
        destructive: true,
        onPress: () =>
          remove.ask(
            {
              title: t("people.removeTitle", { name }),
              description: t("people.removeBody"),
              confirmLabel: t("people.remove"),
              danger: true,
            },
            userId,
          ),
      },
    };
    return participantActions(plan, participant, me).map((action) => entries[action]);
  };

  const groups = RSVP_ORDER.map((rsvp) => ({
    rsvp,
    people: plan.participants
      .filter((participant) => participant.rsvp === rsvp)
      .sort((a, b) => a.waitlistPosition - b.waitlistPosition),
  })).filter((group) => group.people.length > 0);

  return (
    <Card testID="plan-participants" className="gap-3 p-4">
      <View className="flex-row items-center">
        <Heading inLine="fills">{t("people.title", { count: plan.participants.length })}</Heading>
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
          <Section>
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
                      {participant.rsvp === plans.Rsvp.WAITLISTED && (
                        <Text className="text-xs font-black text-ink-soft">
                          #{participant.waitlistPosition}
                        </Text>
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
                      <Text className="text-sm text-ink-soft">
                        {quoted(i18n.language, participant.comment)}
                      </Text>
                    ) : undefined
                  }
                  menu={entriesFor(participant)}
                  menuBusy={setRole.isPending || remove.isPending}
                >
                  <CheckedIn plan={plan} participant={participant} />
                </UserRow>
              );
            })}
          </Section>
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
