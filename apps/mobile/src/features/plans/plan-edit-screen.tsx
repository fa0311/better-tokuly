import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { plans } from "@tokuly/api";
import { answerPlan, formFromPlan, type PlanFormValue, toUpdateRequest } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { PLAN_FIELD_OF_REASON } from "@tokuly/core/plans/rules";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { changedFrom, isUnsaved, savedWhole, showRefusal, useAppForm } from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Gone, NotRead, notRead, Page } from "#/components/page";
import { say } from "#/lib/say";
import { asViewer } from "./actions";
import { usePlan, usePlanZone } from "./data";
import { PlanFields } from "./plan-form";

/**
 * Changes a plan (whoever runs it). Only what changed is sent; a new
 * time or place tells everyone in the plan.
 */
export function PlanEditScreen({ planId }: { planId: string }) {
  const query = usePlan(planId);
  if (notRead(query)) return <NotRead query={query} />;
  const plan = query.data;
  if (!plan) return <Gone />;
  return <EditForm plan={plan} />;
}

function EditForm({ plan }: { plan: plans.Plan }) {
  const { t } = useTranslation("plans");
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [before] = useState(() => formFromPlan(plan, zone));

  const save = useMutation({
    mutationFn: (value: PlanFormValue) =>
      asViewer((service) =>
        answerPlan(
          queryClient,
          plan.id,
          service.updatePlan(toUpdateRequest(plan.id, changedFrom(form, before), value, zone)),
        ),
      ),
    onSuccess: (response) => {
      if (!response) return;
      say(PLANS_ANSWERS, "plan.saved");
    },
  });
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      try {
        if (!(await save.mutateAsync(value))) return;
        if (savedWhole(formApi, value)) guard.leave(() => router.back());
      } catch (error) {
        showRefusal(formApi, error, PLAN_FIELD_OF_REASON, "plans");
      }
    },
  });
  const guard = useUnsavedGuard(useStore(form.store, () => isUnsaved(form)));

  return (
    <Page testID="plan-edit">
      <form.AppForm>
        <PlanFields
          form={form}
          withInvitees={false}
          offered={undefined}
          cover={plan.cover}
          onBusy={setBusy}
        />
        <form.SubmitButton testID="plan-save" size="lg" block disabled={busy}>
          {t("plan.save")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
