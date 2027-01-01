import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type community, plans } from "@tokuly/api";
import { typedDigits } from "@tokuly/core/format";
import {
  answerPlan,
  checkInOpen,
  planKeys,
  planOffers,
  planQueries,
  runsPlan,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { CHECK_IN_DIGITS, checkInCodeRule } from "@tokuly/core/plans/rules";
import { QrCode } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { Sheet } from "#/components/sheet";
import { useWrite } from "#/features/session/use-write";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { planClient, usePlanZone } from "./data";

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
  const { colors } = useTheme();
  const zone = usePlanZone();
  const [showing, setShowing] = useState(false);
  const [slot] = planOffers(plan, c, { surface: "page", client: "app" }).own;
  const answers = !c || (slot !== undefined && slot.id !== "joinCommunity");
  if (!checkInOpen(plan, zone) || !(runsPlan(plan) || answers)) return null;
  return (
    <View
      testID="plan-check-in"
      className="gap-3 rounded-card bg-surface p-4"
      style={sticker(colors, "sm")}
    >
      <Heading>{t("checkIn.title")}</Heading>
      {answers && <CodeForm plan={plan} />}
      {runsPlan(plan) && (
        <Button
          testID="check-in-show"
          variant="secondary"
          icon={<QrCode size={16} color={colors.ink} />}
          onPress={() => setShowing(true)}
        >
          {t("checkIn.show")}
        </Button>
      )}
      <Sheet visible={showing} onClose={() => setShowing(false)}>
        {showing && <Code planId={plan.id} />}
      </Sheet>
    </View>
  );
}

function CodeForm({ plan }: { plan: plans.Plan }) {
  const planId = plan.id;
  const done = Boolean(plan.myCheckedInAt);
  const waits = plan.myRsvp === plans.Rsvp.GOING && !done;
  const { t } = useTranslation("plans");
  const queryClient = useQueryClient();
  const send = useWrite({
    scope: `plan-check-in-${planId}`,
    namespace: "plans",
    send: (account, code: string) =>
      answerPlan(
        queryClient,
        planId,
        account.api.service(plans.PlanService).checkIn({ planId, code }),
      ),
    done: () => {
      void queryClient.invalidateQueries({ queryKey: planKeys.peopleLists(planId) });
      say(PLANS_ANSWERS, "checkIn.welcome");
    },
  });
  const form = useAppForm({
    defaultValues: { code: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await send.send(value.code);
        formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, { CODE_INVALID: "code" }, "plans");
      }
    },
  });
  return (
    <View className="gap-1">
      <form.AppField name="code" validators={{ onChange: checkInCodeRule }}>
        {(field) => (
          <field.TextField
            kind="code"
            namespace="plans"
            sends
            testID="check-in-code"
            label={t("checkIn.code")}
            hint={t(done ? "checkIn.done" : waits ? "checkIn.codeHint" : "checkIn.codeWaits")}
            otherHints={[t("checkIn.codeHint"), t("checkIn.codeWaits"), t("checkIn.done")]}
            hintGood={done}
            editable={waits}
            maxLength={CHECK_IN_DIGITS}
            input={typedDigits}
          />
        )}
      </form.AppField>
      <form.Subscribe selector={(state) => state.values.code.length < CHECK_IN_DIGITS}>
        {(short) => (
          <form.AppForm>
            <form.SubmitButton testID="check-in-send" block disabled={short || !waits}>
              {t("checkIn.action")}
            </form.SubmitButton>
          </form.AppForm>
        )}
      </form.Subscribe>
    </View>
  );
}

/** The code on show, and the next one as this one ends. Mounted while the sheet is open. */
function Code({ planId }: { planId: string }) {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const query = useQuery(planQueries.checkInCode(planClient, planId));
  return (
    <View className="items-center gap-4 px-2 pb-4">
      <Heading level={1} centered>
        {t("checkIn.showTitle")}
      </Heading>
      <Text className="text-center text-sm leading-5 text-ink-soft">{t("checkIn.showBody")}</Text>
      {query.error ? (
        <Text className="text-center text-sm font-bold text-danger">
          {errorMessage(query.error, { namespace: "plans" })}
        </Text>
      ) : (
        <Text
          testID="check-in-shown-code"
          accessibilityLabel={`${t("checkIn.code")} ${query.data?.code ?? ""}`}
          className="overflow-hidden rounded-card bg-lime px-8 py-6 text-center font-black text-5xl"
          style={{
            ...sticker(colors, "sm"),
            color: INK_ON_BRIGHT,
            letterSpacing: 8,
            fontVariant: ["tabular-nums"],
          }}
        >
          {query.data?.code ?? "······"}
        </Text>
      )}
    </View>
  );
}
