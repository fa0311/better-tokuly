import { useQuery, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { checkInOpen, planQueries, runsPlan } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { CHECK_IN_DIGITS, checkInCodeRule } from "@tokuly/core/plans/rules";
import { QrCode } from "lucide-react";
import { useState } from "react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { LoadFailed } from "#/components/ui/load-failed";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { answerPlan, planClient } from "../api";
import { planTimeZone } from "../dates";

const digitsOnly = (text: string) => text.replace(/\D/g, "");

/** Check-in: whoever runs the plan shows a code that changes every minute; whoever is going types it in. */
export function CheckIn({ plan }: { plan: plans.Plan }) {
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const [showing, setShowing] = useState(false);
  const form = useAppForm({
    defaultValues: { code: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await answerPlan(
          queryClient,
          plan.id,
          planClient().checkIn({ planId: plan.id, code: value.code }),
        );
        formApi.reset();
        say(PLANS_ANSWERS, "checkIn.welcome");
      } catch (error) {
        showRefusal(formApi, error, { CODE_INVALID: "code" }, "plans");
      }
    },
  });
  const waits = plan.myRsvp === plans.Rsvp.GOING && !plan.myCheckedInAt;
  if (!checkInOpen(plan, planTimeZone()) || !(runsPlan(plan) || waits)) return null;
  return (
    <section className="rounded-card bg-surface p-4" data-testid="plan-check-in">
      <Heading level={3}>{t("checkIn.title")}</Heading>
      {waits && (
        <form.AppForm>
          <form.Form className="mt-2">
            <div className="flex items-end gap-2">
              <form.AppField name="code" validators={{ onChange: checkInCodeRule }}>
                {(field) => (
                  <field.TextField
                    className="min-w-0 flex-1"
                    namespace="plans"
                    label={t("checkIn.code")}
                    hint={t("checkIn.codeHint")}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={CHECK_IN_DIGITS}
                    input={digitsOnly}
                  />
                )}
              </form.AppField>
              <form.Subscribe selector={(state) => state.values.code.length < CHECK_IN_DIGITS}>
                {(short) => (
                  <form.SubmitButton className="mb-6" disabled={short}>
                    {t("checkIn.action")}
                  </form.SubmitButton>
                )}
              </form.Subscribe>
            </div>
          </form.Form>
        </form.AppForm>
      )}
      {runsPlan(plan) && (
        <Button
          className="mt-2"
          variant="secondary"
          icon={<QrCode className="size-4" />}
          onClick={() => setShowing(true)}
        >
          {t("checkIn.show")}
        </Button>
      )}
      {showing && <CodeDialog planId={plan.id} onClose={() => setShowing(false)} />}
    </section>
  );
}

function CodeDialog({ planId, onClose }: { planId: string; onClose(): void }) {
  const { t } = useTranslation("plans");
  const query = useQuery(planQueries.checkInCode(planClient, planId));
  return (
    <Dialog
      open
      onOpenChange={(next) => !next && onClose()}
      title={t("checkIn.showTitle")}
      description={t("checkIn.showBody")}
    >
      {query.error ? (
        <LoadFailed
          compact
          error={query.error}
          retry={() => void query.refetch()}
          namespace="plans"
        />
      ) : (
        <output
          aria-label={t("checkIn.code")}
          className="sticker mx-auto block w-fit rounded-card bg-lime px-8 py-6 text-center font-mono text-5xl font-black tracking-[0.2em] text-[#17122b]"
        >
          {query.data?.code ?? "······"}
        </output>
      )}
    </Dialog>
  );
}
