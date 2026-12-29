import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, common, community, engagement } from "@tokuly/api";
import { storeCreated } from "@tokuly/core/chat";
import { can } from "@tokuly/core/community";
import { mayNamePlace } from "@tokuly/core/places";
import {
  draftFromStart,
  formFromDraft,
  namesInLine,
  type PlanFormValue,
  type PlanStart,
  rememberPlan,
  startPeople,
  toCreateRequest,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { PLAN_FIELD_OF_REASON } from "@tokuly/core/plans/rules";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { useNameOf } from "#/components/identity";
import { useUnsavedGuard } from "#/components/leave-guard";
import { NotRead, notRead, Page, Section, Spinner } from "#/components/page";
import { useCommunity } from "#/features/community/data";
import { noteMade } from "#/features/engagement/next-step";
import { useAllFriends } from "#/features/map/data";
import { endMeet } from "#/features/map/meet-store";
import { usePlace } from "#/features/places/data";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { say } from "#/lib/say";
import { asViewer } from "./actions";
import { usePlanZone } from "./data";
import { takePlanDraft } from "./draft";
import { PlanFields } from "./plan-form";

/**
 * A new plan, empty or with whom, where and what day it was started from filled in (`start`, from
 * the address; `draft.ts`, what an address cannot carry: the day and place of a friend's ひま). Sent,
 * it opens in place of the form.
 */
export function PlanNewScreen({ start }: { start: PlanStart }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("plans");
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  // Unread is quiet: the form opens with nobody chosen, and its picker reads the friends itself.
  const friends = useAllFriends();
  const place = usePlace(start.placeId ?? "");
  const people = useQuery(startPeople(api, start, myId));
  const from = useCommunity(start.community ?? "");
  // Whose plan it is can be chosen where the viewer may plan for the community it was started from.
  const offered =
    from.data && can(from.data, community.Permission.CREATE_EVENT)
      ? { id: from.data.id, handle: from.data.handle, name: from.data.name }
      : undefined;
  const [busy, setBusy] = useState(false);
  const [toGroup, setToGroup] = useState(false);
  const [draft] = useState(takePlanDraft);

  // Until the person types, the form follows the draft: an untouched form takes new default values.
  const friendUsers =
    people.data?.friends ??
    (friends.data ?? []).flatMap((friend) => (friend.user ? [friend.user] : []));
  const others = people.data?.others ?? [];
  const found = place.data?.place;
  // Someone else's place for friends stays between them: whoever is asked would read it here.
  const placeLeftOut = Boolean(start.placeId && !(found && mayNamePlace(found, myId)));
  const startsWith = formFromDraft(
    draftFromStart(start, {
      draft,
      people: people.data,
      place: found,
      circle: offered,
      viewerId: myId,
      unnamed: t("plan.start.spot"),
      zone,
    }),
    friendUsers,
    zone,
  );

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
      say(PLANS_ANSWERS, "plan.start.notShared");
    }
  };

  const createPlan = useMutation({
    mutationFn: (value: PlanFormValue) =>
      asViewer((service) => service.createPlan(toCreateRequest(value, zone))),
    onSuccess: async (response) => {
      const plan = response?.plan;
      if (!plan) return;
      rememberPlan(queryClient, plan);
      if (start.group && toGroup) await tellGroup(start.group, plan.id);
      // Its screen says that it was made, with what can be done next.
      noteMade(plan.id);
      // Whoever was picked on the map for it is asked now.
      endMeet();
      guard.leave(() => router.replace(`/plans/${plan.id}`));
    },
  });
  const form = useAppForm({
    defaultValues: startsWith,
    onSubmit: async ({ value, formApi }) => {
      try {
        await createPlan.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, PLAN_FIELD_OF_REASON, "plans");
      }
    },
  });
  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useUnsavedGuard(changed || toGroup);

  // The form opens with what it was started from in it: nothing comes in under the finger.
  if ((start.inviteeIds.length > 0 && friends.isLoading) || place.isLoading || people.isLoading)
    return <Spinner />;
  // Without its community it would be sent to friends instead: the form waits for it.
  if (start.community && notRead(from)) return <NotRead query={from} namespace="community" />;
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
      <form.AppForm>
        <PlanFields form={form} withInvitees offered={offered} cover={undefined} onBusy={setBusy} />
      </form.AppForm>
      {people.data?.tellsGroup && (
        <Section>
          <SwitchRow
            testID="plan-to-group"
            label={t("plan.start.share")}
            hint={t("plan.start.shareHint")}
            value={toGroup}
            onChange={setToGroup}
          />
        </Section>
      )}
      <form.AppForm>
        <form.Subscribe selector={(state) => Boolean(state.values.circle)}>
          {(forCommunity) => (
            <form.SubmitButton testID="plan-create" size="lg" block disabled={busy}>
              {t(forCommunity ? "plan.createIn" : "plan.create")}
            </form.SubmitButton>
          )}
        </form.Subscribe>
      </form.AppForm>
    </Page>
  );
}
