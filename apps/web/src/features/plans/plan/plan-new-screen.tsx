import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { common, community, geo } from "@tokuly/api";
import { can, communityQueries } from "@tokuly/core/community";
import { mayNamePlace, placeQueries } from "@tokuly/core/places";
import {
  draftFromStart,
  formFromDraft,
  namesInLine,
  type PlanStart,
  startPeople,
  toCreateRequest,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { PLAN_FIELD_OF_REASON } from "@tokuly/core/plans/rules";
import { useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { useLeaveGuard } from "#/components/leave-guard";
import { refuseFields, useAppForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { SwitchRow } from "#/components/ui/switch";
import { communityClient } from "#/features/community/api";
import { noteMade } from "#/features/engagement/next-step";
import { endMeet } from "#/features/map/meet-store";
import { api } from "#/lib/api";
import { loadNow } from "#/lib/load-module";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { planClient, rememberPlan, useFriends } from "../api";
import { planTimeZone } from "../dates";
import { type PlanDraft, takePlanDraft } from "../draft";
import { PlanFields } from "./plan-form";

/**
 * `/plans/new`: a new plan, empty or with whom, where and what day it was started from filled in
 * (`start`, from the address; `takePlanDraft`, what an address cannot carry: a friend's ひま).
 */
export function PlanNewScreen({ start }: { start: PlanStart }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("plans");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useMe();
  const [draft] = useState<PlanDraft | null>(takePlanDraft);
  // Unread is quiet: the form opens with nobody chosen, and its picker reads the friends itself.
  const friends = useFriends();
  const place = useQuery({
    ...placeQueries.place(() => api().service(geo.PlaceService), start.placeId ?? ""),
    enabled: Boolean(start.placeId),
  });
  const people = useQuery(startPeople(api, start, me?.user?.id));
  const from = useQuery({
    ...communityQueries.community(communityClient, start.community ?? ""),
    enabled: Boolean(start.community),
  });
  // Whose plan it is can be chosen where the viewer may plan for the community it was started from.
  const offered =
    from.data && can(from.data, community.Permission.CREATE_EVENT)
      ? { id: from.data.id, handle: from.data.handle, name: from.data.name }
      : undefined;
  const [busy, setBusy] = useState(false);
  const [toGroup, setToGroup] = useState(false);
  const zone = planTimeZone();
  const found = place.data?.place;
  const filled = draftFromStart(start, {
    draft,
    people: people.data,
    place: found,
    circle: offered,
    viewerId: me?.user?.id,
    unnamed: t("plan.start.spot"),
    zone,
  });
  // Someone else's place for friends stays between them: whoever is asked would read it here.
  const placeLeftOut = Boolean(
    start.placeId && !place.isPending && !(found && mayNamePlace(found, me?.user?.id)),
  );

  // Until the person types, the form follows the draft (its invitees appear once the friends are
  // known): an untouched form takes new default values.
  const friendUsers =
    people.data?.friends ??
    (friends.data ?? []).flatMap((friend) => (friend.user ? [friend.user] : []));
  const others = people.data?.others ?? [];
  const form = useAppForm({
    defaultValues: formFromDraft(filled, friendUsers, zone),
    onSubmit: async ({ value, formApi }) => {
      try {
        const { plan } = await planClient().createPlan(toCreateRequest(value, zone));
        rememberPlan(queryClient, plan);
        if (!plan) return;
        if (start.group && toGroup) await tellGroup(start.group, plan.id);
        // Its page says that it was made, with what can be done next.
        noteMade(plan.id);
        // Whoever was picked on the map for it is asked now.
        endMeet();
        await guard.leave(() =>
          navigate({ to: "/plans/$planId", params: { planId: plan.id }, replace: true }),
        );
      } catch (error) {
        const text = refuseFields(formApi, error, PLAN_FIELD_OF_REASON, "plans");
        if (text) toast.error(text);
      }
    },
  });

  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useLeaveGuard(changed || toGroup);

  const tellGroup = async (group: string, id: string) => {
    try {
      const { shareInto } = await loadNow(() => import("#/features/chat"));
      const share = { subject: { type: common.SubjectType.PLAN, id } };
      const { refusal } = await shareInto(queryClient, share, [group]);
      if (refusal) throw refusal;
    } catch {
      say(PLANS_ANSWERS, "plan.start.notShared");
    }
  };

  // Without its community it would be sent to friends instead: the form waits for it.
  if (start.community && notRead(from))
    return (
      <Page title={t("plan.newTitle")} back="/plans">
        <NotRead query={from} namespace="community" />
      </Page>
    );
  return (
    <Page title={t("plan.newTitle")} back="/plans">
      {guard.question}
      {/* What it starts with: a form does not change its answers under the person's hands. */}
      {(friends.isLoading || place.isLoading || people.isLoading) && (
        <Held>
          <PaneSpinner />
        </Held>
      )}
      <form.AppForm>
        <form.Form className="flex flex-col gap-6">
          {placeLeftOut && (
            <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
              {t("plan.start.placeLeftOut")}
            </p>
          )}
          {others.length > 0 && (
            <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
              {t("plan.start.notFriends", {
                names: namesInLine(
                  others.map((user) => nameOf({ user })),
                  {
                    between: t("plan.start.between"),
                    more: (count) => t("plan.start.notFriendsMore", { count }),
                  },
                ),
              })}
            </p>
          )}
          <PlanFields
            form={form}
            withInvitees
            offered={offered}
            cover={undefined}
            onBusy={setBusy}
          />
          {people.data?.tellsGroup && (
            <SwitchRow
              label={t("plan.start.share")}
              hint={t("plan.start.shareHint")}
              checked={toGroup}
              onChange={setToGroup}
            />
          )}
          <form.Subscribe selector={(state) => Boolean(state.values.circle)}>
            {(forCommunity) => (
              <form.SubmitButton size="lg" block disabled={busy}>
                {t(forCommunity ? "plan.createIn" : "plan.create")}
              </form.SubmitButton>
            )}
          </form.Subscribe>
        </form.Form>
      </form.AppForm>
    </Page>
  );
}
