import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { admin } from "@tokuly/api";
import {
  decisionKeys,
  decisionState,
  decisionTitleKey,
  waitsForCheck,
  withDecision,
} from "@tokuly/core/decisions";
import {
  APPEAL_FIELD_OF_REASON,
  APPEAL_TEXT_MAX,
  appealTextRule,
} from "@tokuly/core/decisions/rules";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Panel } from "#/components/card";
import { refuseFields, SentFields, useAppForm, useSubmitting } from "#/components/form";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { openLegal } from "#/lib/legal";
import { decisionClient, NS, useMoment } from "./data";

/**
 * A decision of the team about the reader, as on the web: what was decided and why, and the one
 * appeal against it with its answer. `appealToken` for a suspended account, which has no session.
 */
export function DecisionView({
  decision,
  appealToken,
}: {
  decision: admin.Decision;
  appealToken?: string;
}) {
  const { t } = useTranslation(NS);
  const moment = useMoment();
  const state = decisionState(decision);
  return (
    <View testID="decision" className="gap-5">
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-xl leading-snug font-black text-ink">
          {t(decisionTitleKey(decision))}
        </Text>
        <Text testID="decision-state" className="text-sm font-bold text-ink-soft">
          {t(`states.${state}`)}
        </Text>
      </View>
      <Panel className="gap-3">
        {!!decision.subjectTitle && <Fact label={t("facts.subject")}>{decision.subjectTitle}</Fact>}
        {!!decision.reason && <Fact label={t("facts.reason")}>{decision.reason}</Fact>}
        <Fact label={t("facts.decidedAt")}>{moment(decision.createdAt)}</Fact>
        {decision.expiresAt && <Fact label={t("facts.until")}>{moment(decision.expiresAt)}</Fact>}
      </Panel>
      {waitsForCheck(decision) && (
        <Text className="text-sm leading-5 text-ink-soft">{t("held")}</Text>
      )}
      <Pressable
        testID="decision-rules"
        accessibilityRole="link"
        hitSlop={12}
        onPress={() => openLegal("rules")}
        className="self-start"
      >
        <Text className="text-sm font-bold text-brand">{t("rules")}</Text>
      </Pressable>
      {state === "appealable" ? (
        <AppealForm decision={decision} appealToken={appealToken} />
      ) : (
        decision.appeal && (
          <SentAppeal
            decision={decision}
            appeal={decision.appeal}
            byMail={appealToken !== undefined}
          />
        )
      )}
    </View>
  );
}

function Fact({ label, children }: { label: string; children: string }) {
  return (
    <View className="gap-0.5">
      <Text className="text-xs font-bold text-ink-faint">{label}</Text>
      <Text selectable className="text-sm leading-5 text-ink">
        {children}
      </Text>
    </View>
  );
}

function AppealForm({ decision, appealToken }: { decision: admin.Decision; appealToken?: string }) {
  const { t } = useTranslation(NS);
  const moment = useMoment();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string>();
  const appeal = useMutation({
    mutationFn: (text: string) =>
      decisionClient().appealDecision({ decisionId: decision.id, text, appealToken }),
    onSuccess: ({ decision: appealed }) => {
      if (!appealed) return;
      queryClient.setQueryData(decisionKeys.one(decision.id), appealed);
      queryClient.setQueryData<InfiniteData<admin.ListMyDecisionsResponse, string>>(
        decisionKeys.list(appealToken),
        withDecision(appealed),
      );
      toast.success(t("appeal.sent"));
    },
  });
  const form = useAppForm({
    defaultValues: { text: "" },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        await appeal.mutateAsync(value.text.trim());
      } catch (refusal) {
        setError(refuseFields(formApi, refusal, APPEAL_FIELD_OF_REASON, NS));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="text-base font-black text-ink">
        {t("appeal.title")}
      </Text>
      <Text className="text-sm leading-5 text-ink-soft">
        {t("appeal.lead", { time: moment(decision.appealUntil) })}
      </Text>
      <SentFields sending={submitting}>
        <form.AppField name="text" validators={{ onChange: appealTextRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="appeal-text"
              multiline
              label={t("appeal.field")}
              hint={t("appeal.hint", { max: APPEAL_TEXT_MAX })}
              maxLength={APPEAL_TEXT_MAX}
            />
          )}
        </form.AppField>
      </SentFields>
      <FormError>{error}</FormError>
      <form.AppForm>
        <form.SubmitButton testID="appeal-submit" block>
          {t("appeal.submit")}
        </form.SubmitButton>
      </form.AppForm>
    </View>
  );
}

function SentAppeal({
  decision,
  appeal,
  byMail,
}: {
  decision: admin.Decision;
  appeal: admin.DecisionAppeal;
  byMail: boolean;
}) {
  const { t } = useTranslation(NS);
  const moment = useMoment();
  return (
    <View className="gap-3">
      <Words title={t("appeal.yours")} at={t("appeal.sentAt", { time: moment(appeal.createdAt) })}>
        <Line>{appeal.text}</Line>
      </Words>
      {appeal.state === admin.AppealState.ANSWERED ? (
        <Words
          marked
          testID="appeal-answer"
          title={t("appeal.answer")}
          at={t("appeal.answeredAt", { time: moment(appeal.answeredAt) })}
        >
          <AnswerWords decision={decision} appeal={appeal} />
        </Words>
      ) : (
        <Text className="text-sm leading-5 text-ink-soft">
          {t(byMail ? "appeal.waitingByMail" : "appeal.waiting")}
        </Text>
      )}
    </View>
  );
}

/** What the answer came to, and the moderator's own words. */
function AnswerWords({
  decision,
  appeal,
}: {
  decision: admin.Decision;
  appeal: admin.DecisionAppeal;
}) {
  const { t } = useTranslation(NS);
  const moment = useMoment();
  return (
    <>
      <Text className="text-sm leading-5 font-bold text-ink">
        {t(`states.${decisionState(decision)}`)}
      </Text>
      {appeal.outcome === admin.AppealOutcome.CHANGED && (
        <Line>
          {appeal.changedTo === admin.ModerationActionKind.WARN
            ? t("appeal.changedToWarning")
            : t("appeal.changedToSuspension", { time: moment(appeal.changedUntil) })}
        </Line>
      )}
      {appeal.outcome === admin.AppealOutcome.REVERSED &&
        decision.kind === admin.ModerationActionKind.REMOVE_CONTENT && (
          <Line>{t(appeal.contentLost ? "appeal.contentLost" : "appeal.contentBack")}</Line>
        )}
      {!!appeal.answer && <Line>{appeal.answer}</Line>}
    </>
  );
}

const Line = ({ children }: { children: string }) => (
  <Text selectable className="text-sm leading-5 text-ink">
    {children}
  </Text>
);

function Words({
  title,
  at,
  marked = false,
  children,
  testID,
}: {
  title: string;
  at: string;
  marked?: boolean;
  children: ReactNode;
  testID?: string;
}) {
  return (
    <View
      testID={testID}
      className={`gap-2 rounded-card p-4 ${marked ? "border-2 border-brand bg-brand-soft" : "bg-surface-2"}`}
    >
      <View className="flex-row flex-wrap items-baseline justify-between gap-x-3">
        <Text className="text-sm font-black text-ink">{title}</Text>
        <Text className="text-xs text-ink-soft">{at}</Text>
      </View>
      {children}
    </View>
  );
}
