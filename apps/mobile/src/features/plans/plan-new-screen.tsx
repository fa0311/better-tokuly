import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, common, engagement } from "@tokuly/api";
import { storeCreated } from "@tokuly/core/chat";
import { mayNamePlace } from "@tokuly/core/places";
import {
  draftFromStart,
  formFromDraft,
  formProblem,
  namesInLine,
  type PlanFormValue,
  type PlanStart,
  rememberPlan,
  startPeople,
  toCreateRequest,
} from "@tokuly/core/plans";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { nameOf } from "#/components/identity";
import { Page, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { noteMade } from "#/features/engagement/next-step";
import { useFriends } from "#/features/friends/data";
import { usePlace } from "#/features/places/data";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { asViewer, showPlanError } from "./actions";
import { usePlanZone } from "./data";
import { takePlanDraft } from "./draft";
import { PlanForm } from "./plan-form";

/**
 * A new plan, empty or with whom, where and what day it was started from filled in (`start`, from
 * the address; `draft.ts`, what an address cannot carry: the day and place of a friend's ひま). Sent,
 * it opens in place of the form.
 */
export function PlanNewScreen({ start }: { start: PlanStart }) {
  const { t } = useTranslation("plans");
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  // The handle finds one friend among more than a page holds.
  const friends = useFriends(start.handle ?? "");
  const place = usePlace(start.placeId ?? "");
  const people = useQuery(startPeople(api, start, myId));
  const [toGroup, setToGroup] = useState(false);
  const [draft] = useState(takePlanDraft);
  const [edited, setEdited] = useState<PlanFormValue | null>(null);
  const [tried, setTried] = useState(false);

  // Until the person types, the form follows the draft.
  const friendUsers =
    people.data?.friends ??
    (friends.data?.friends ?? []).flatMap((friend) => (friend.user ? [friend.user] : []));
  const others = people.data?.others ?? [];
  const found = place.data?.place;
  // Someone else's place for friends stays between them: whoever is asked would read it here.
  const placeLeftOut = Boolean(start.placeId && !(found && mayNamePlace(found, myId)));
  const value =
    edited ??
    formFromDraft(
      draftFromStart(start, {
        draft,
        people: people.data,
        place: found,
        viewerId: myId,
        unnamed: t("plan.start.spot"),
        zone,
      }),
      friendUsers,
      zone,
    );
  const problem = formProblem(value, zone);

  const tellGroup = async (conversationId: string, id: string) => {
    try {
      const answer = await asAccount(async (account) => {
        const { url } = await account.api.service(engagement.EngagementService).recordShare({
          subject: { type: common.SubjectType.PLAN, id },
          target: engagement.ShareTarget.CHAT,
        });
        return account.api
          .service(chat.MessageService)
          .sendMessage({ conversationId, clientId: randomUUID(), text: url });
      });
      if (answer?.message) storeCreated(queryClient, answer.message);
    } catch {
      toast.error(t("plan.start.notShared"));
    }
  };

  const createPlan = useMutation({
    mutationFn: () => asViewer((service) => service.createPlan(toCreateRequest(value, zone))),
    onSuccess: async (response) => {
      const plan = response?.plan;
      if (!plan) return;
      rememberPlan(queryClient, plan);
      if (start.group && toGroup) await tellGroup(start.group, plan.id);
      // Its screen says that it was made, with what can be done next.
      noteMade(plan.id);
      router.replace(`/plans/${plan.id}`);
    },
    onError: showPlanError,
  });

  // The form opens with what it was started from in it: nothing comes in under the finger.
  if ((start.inviteeIds.length > 0 && friends.isLoading) || place.isLoading || people.isLoading)
    return <Spinner />;
  return (
    <Page testID="plan-new">
      {placeLeftOut && (
        <Text
          testID="plan-place-left-out"
          className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft"
        >
          {t("plan.start.placeLeftOut")}
        </Text>
      )}
      {others.length > 0 && (
        <Text
          testID="plan-not-friends"
          className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft"
        >
          {t("plan.start.notFriends", {
            names: namesInLine(
              others.map((user) => nameOf({ user })),
              {
                between: t("plan.start.between"),
                more: (count) => t("plan.start.notFriendsMore", { count }),
              },
            ),
          })}
        </Text>
      )}
      <PlanForm
        value={value}
        onChange={setEdited}
        withInvitees
        problem={tried && problem ? t(`plan.form.errors.${problem}`) : null}
      />
      {start.group && (
        <SwitchRow
          testID="plan-to-group"
          label={t("plan.start.share")}
          hint={t("plan.start.shareHint")}
          value={toGroup}
          onChange={setToGroup}
        />
      )}
      <Button
        testID="plan-create"
        size="lg"
        block
        loading={createPlan.isPending}
        onPress={() => {
          setTried(true);
          if (!problem) createPlan.mutate();
        }}
      >
        {t("plan.create")}
      </Button>
    </Page>
  );
}
