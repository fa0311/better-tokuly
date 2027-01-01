import { useStore } from "@tanstack/react-form";
import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { admin } from "@tokuly/api";
import {
  contentReturnKey,
  decisionKeys,
  decisionState,
  decisionTitleKey,
  waitsForCheck,
  withDecision,
} from "@tokuly/core/decisions";
import { DECISIONS_ANSWERS } from "@tokuly/core/decisions/answers";
import {
  APPEAL_FIELD_OF_REASON,
  APPEAL_TEXT_MAX,
  appealTextRule,
} from "@tokuly/core/decisions/rules";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Panel } from "#/components/card";
import { Fact, Facts } from "#/components/facts";
import { refuseFields, SentFields, useAppForm, useSubmitting } from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { ReadWhileWriting } from "#/components/reveal";
import { FormError } from "#/components/text-field";
import { openLegal } from "#/lib/legal";
import { say } from "#/lib/say";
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
        <Heading>{t(decisionTitleKey(decision))}</Heading>
        <Text testID="decision-state" className="text-sm font-bold text-ink-soft">
          {t(`states.${state}`)}
        </Text>
      </View>
      <Panel>
        <Facts>
          {!!decision.subjectTitle && (
            <Fact stack selectable label={t("facts.subject")}>
              {decision.subjectTitle}
            </Fact>
          )}
          {!!decision.reason && (
            <Fact stack selectable label={t("facts.reason")}>
              {decision.reason}
            </Fact>
          )}
          <Fact label={t("facts.decidedAt")}>{moment(decision.createdAt)}</Fact>
          {decision.expiresAt && <Fact label={t("facts.until")}>{moment(decision.expiresAt)}</Fact>}
        </Facts>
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
      say(DECISIONS_ANSWERS, "appeal.sent");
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
  useUnsavedGuard(useStore(form.store, (state) => !state.isDefaultValue));
  return (
    <View className="gap-3">
      <Heading level={3}>{t("appeal.title")}</Heading>
      <Text className="text-sm leading-5 text-ink-soft">
        {t("appeal.lead", { time: moment(decision.appealUntil) })}
      </Text>
      <ReadWhileWriting>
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
      </ReadWhileWriting>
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
  const content = contentReturnKey(appeal);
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
      {content && <Line>{t(`appeal.content.${content}`)}</Line>}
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
    // Drawn by hand: somebody's words in the case, with when they were said.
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
