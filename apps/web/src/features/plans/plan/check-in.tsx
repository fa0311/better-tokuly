import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type community, plans } from "@tokuly/api";
import { typedDigits } from "@tokuly/core/format";
import { checkInOpen, planOffers, planQueries, runsPlan } from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { CHECK_IN_DIGITS, checkInCodeRule } from "@tokuly/core/plans/rules";
import { QrCode } from "lucide-react";
import { useState } from "react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead } from "#/components/ui/not-read";
import { SteadyText } from "#/components/ui/steady-text";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { answerPlan, planClient } from "../api";
import { planTimeZone } from "../dates";

/**
 * Check-in: whoever runs the plan shows a code that changes every minute; whoever is going types
 * it in. It stands for everybody who can answer, before they say they are going and after they
 * checked in too: what is under it stays where it is.
 */
export function CheckIn({
  plan,
  community: c,
}: {
  plan: plans.Plan;
  community: community.Community | undefined;
}) {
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
  const [slot] = planOffers(plan, c, { surface: "page", client: "web" }).own;
  const answers = !c || (slot !== undefined && slot.id !== "joinCommunity");
  if (!checkInOpen(plan, planTimeZone()) || !(runsPlan(plan) || answers)) return null;
  const done = Boolean(plan.myCheckedInAt);
  const waits = plan.myRsvp === plans.Rsvp.GOING && !done;
  const hints = [t("checkIn.codeHint"), t("checkIn.codeWaits"), t("checkIn.done")];
  return (
    <section className="rounded-card bg-surface p-4" data-testid="plan-check-in">
      <Heading level={3}>{t("checkIn.title")}</Heading>
      {answers && (
        <form.AppForm>
          <form.Form className="mt-2">
            <div className="flex items-end gap-2">
              <form.AppField name="code" validators={{ onChange: checkInCodeRule }}>
                {(field) => (
                  <field.TextField
                    kind="code"
                    className="min-w-0 flex-1"
                    namespace="plans"
                    label={t("checkIn.code")}
                    hint={
                      <SteadyText others={hints}>
                        {t(
                          done ? "checkIn.done" : waits ? "checkIn.codeHint" : "checkIn.codeWaits",
                        )}
                      </SteadyText>
                    }
                    disabled={!waits}
                    maxLength={CHECK_IN_DIGITS}
                    input={typedDigits}
                  />
                )}
              </form.AppField>
              <form.Subscribe selector={(state) => state.values.code.length < CHECK_IN_DIGITS}>
                {(short) => (
                  <form.SubmitButton className="mb-6" disabled={short || !waits}>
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
        <NotRead compact query={query} loading={null} namespace="plans" />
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
