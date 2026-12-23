import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mayNamePlace } from "@tokuly/core/places";
import {
  draftFromStart,
  formFromDraft,
  formProblem,
  type PlanFormValue,
  type PlanStart,
  rememberPlan,
  toCreateRequest,
} from "@tokuly/core/plans";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Button } from "#/components/button";
import { Page, Spinner } from "#/components/page";
import { noteMade } from "#/features/engagement/next-step";
import { useFriends } from "#/features/friends/data";
import { usePlace } from "#/features/places/data";
import { useMe } from "#/features/session/store";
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
  const [draft] = useState(takePlanDraft);
  const [edited, setEdited] = useState<PlanFormValue | null>(null);
  const [tried, setTried] = useState(false);

  // Until the person types, the form follows the draft.
  const friendUsers = (friends.data?.friends ?? []).flatMap((friend) =>
    friend.user ? [friend.user] : [],
  );
  const found = place.data?.place;
  // Someone else's place for friends stays between them: whoever is asked would read it here.
  const placeLeftOut = Boolean(start.placeId && !(found && mayNamePlace(found, myId)));
  const value =
    edited ??
    formFromDraft(
      draftFromStart(start, {
        draft,
        place: found,
        viewerId: myId,
        unnamed: t("plan.start.spot"),
        zone,
      }),
      friendUsers,
      zone,
    );
  const problem = formProblem(value, zone);

  const createPlan = useMutation({
    mutationFn: () => asViewer((service) => service.createPlan(toCreateRequest(value, zone))),
    onSuccess: (response) => {
      const plan = response?.plan;
      if (!plan) return;
      rememberPlan(queryClient, plan);
      // Its screen says that it was made, with what can be done next.
      noteMade(plan.id);
      router.replace(`/plans/${plan.id}`);
    },
    onError: showPlanError,
  });

  // The form opens with what it was started from in it: nothing comes in under the finger.
  if ((start.inviteeIds.length > 0 && friends.isLoading) || place.isLoading) return <Spinner />;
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
      <PlanForm
        value={value}
        onChange={setEdited}
        withInvitees
        problem={tried && problem ? t(`plan.form.errors.${problem}`) : null}
      />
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
