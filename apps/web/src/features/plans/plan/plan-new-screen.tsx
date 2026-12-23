import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { geo } from "@tokuly/api";
import { mayNamePlace, placeQueries } from "@tokuly/core/places";
import { draftFromStart, formFromDraft, type PlanStart, toCreateRequest } from "@tokuly/core/plans";
import { useState } from "react";
import { toast } from "sonner";
import { refuseFields, useAppForm } from "#/components/ui/form";
import { Page } from "#/components/ui/page";
import { noteMade } from "#/features/engagement/next-step";
import { api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { planClient, rememberPlan, useFriends } from "../api";
import { planTimeZone } from "../dates";
import { type PlanDraft, takePlanDraft } from "../draft";
import { PLAN_FIELD_OF_REASON, PlanFields } from "./plan-form";

/**
 * `/plans/new`: a new plan, empty or with whom, where and what day it was started from filled in
 * (`start`, from the address; `takePlanDraft`, what an address cannot carry: a friend's ひま).
 */
export function PlanNewScreen({ start }: { start: PlanStart }) {
  const { t } = useTranslation("plans");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useMe();
  const [draft] = useState<PlanDraft | null>(takePlanDraft);
  const friends = useFriends();
  const place = useQuery({
    ...placeQueries.place(() => api().service(geo.PlaceService), start.placeId ?? ""),
    enabled: Boolean(start.placeId),
  });
  const zone = planTimeZone();
  const found = place.data?.place;
  const filled = draftFromStart(start, {
    draft,
    place: found,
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
  const friendUsers = (friends.data ?? []).flatMap((friend) => (friend.user ? [friend.user] : []));
  const form = useAppForm({
    defaultValues: formFromDraft(filled, friendUsers, zone),
    onSubmit: async ({ value, formApi }) => {
      try {
        const { plan } = await planClient().createPlan(toCreateRequest(value, zone));
        rememberPlan(queryClient, plan);
        if (!plan) return;
        // Its page says that it was made, with what can be done next.
        noteMade(plan.id);
        void navigate({ to: "/plans/$planId", params: { planId: plan.id }, replace: true });
      } catch (error) {
        const text = refuseFields(formApi, error, PLAN_FIELD_OF_REASON, "plans");
        if (text) toast.error(text);
      }
    },
  });

  return (
    <Page title={t("plan.newTitle")} back="/plans" waitFor={[friends, place]}>
      <form.AppForm>
        <form.Form className="flex flex-col gap-6">
          {placeLeftOut && (
            <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
              {t("plan.start.placeLeftOut")}
            </p>
          )}
          <PlanFields form={form} withInvitees />
          <form.SubmitButton size="lg" block>
            {t("plan.create")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>
    </Page>
  );
}
