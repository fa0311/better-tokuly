import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { admin, type Timestamp, toDate } from "@tokuly/api";
import {
  APPEAL_TEXT_MAX,
  decisionKeys,
  decisionState,
  decisionTitleKey,
  withDecision,
} from "@tokuly/core/decisions";
import { formatterLocale } from "@tokuly/i18n/language";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { FormError, useAppForm } from "#/components/ui/form";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { decisionClient } from "./api";

const NS = "decisions";

/** A date with its time, in the reader's language and this device's time zone. */
export function useMoment(): (at: Timestamp | undefined) => string {
  const { i18n } = useTranslation(NS);
  return (at) => {
    const date = toDate(at);
    if (!date) return "";
    return new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };
}

/**
 * A decision of the team about the reader: what was decided and why, and the one appeal against it
 * with its answer. `appealToken` for a suspended account, which has no session.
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
    <article data-testid="decision" className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h2 className="text-xl leading-snug font-black">{t(decisionTitleKey(decision))}</h2>
        <p data-testid="decision-state" className="text-sm font-bold text-ink-soft">
          {t(`states.${state}`)}
        </p>
      </header>
      <dl className="flex flex-col gap-3 rounded-card border-2 border-line p-4 text-sm">
        {decision.subjectTitle && <Fact label={t("facts.subject")}>{decision.subjectTitle}</Fact>}
        {decision.reason && <Fact label={t("facts.reason")}>{decision.reason}</Fact>}
        <Fact label={t("facts.decidedAt")}>{moment(decision.createdAt)}</Fact>
        {decision.expiresAt && <Fact label={t("facts.until")}>{moment(decision.expiresAt)}</Fact>}
      </dl>
      {decision.kind === admin.ModerationActionKind.HOLD && state !== "released" && (
        <p className="text-sm leading-relaxed text-ink-soft">{t("held")}</p>
      )}
      <Link
        to="/rules"
        target="_blank"
        className="self-start text-sm font-bold text-brand underline-offset-4 hover:underline"
      >
        {t("rules")}
      </Link>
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
    </article>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-bold text-ink-faint">{label}</dt>
      <dd className="whitespace-pre-wrap break-words leading-relaxed">{children}</dd>
    </div>
  );
}

function AppealForm({ decision, appealToken }: { decision: admin.Decision; appealToken?: string }) {
  const { t } = useTranslation(NS);
  const moment = useMoment();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string>();
  const form = useAppForm({
    defaultValues: { text: "" },
    onSubmit: async ({ value }) => {
      setError(undefined);
      try {
        const { decision: appealed } = await decisionClient().appealDecision({
          decisionId: decision.id,
          text: value.text.trim(),
          appealToken,
        });
        if (!appealed) return;
        queryClient.setQueryData(decisionKeys.one(decision.id), appealed);
        queryClient.setQueryData<InfiniteData<admin.ListMyDecisionsResponse, string>>(
          decisionKeys.list(appealToken),
          withDecision(appealed),
        );
        toast.success(t("appeal.sent"));
      } catch (refusal) {
        setError(errorMessage(refusal, { namespace: NS }));
      }
    },
  });
  return (
    <section aria-label={t("appeal.title")} className="flex flex-col gap-3">
      <h3 className="text-base font-black">{t("appeal.title")}</h3>
      <p className="text-sm leading-relaxed text-ink-soft">
        {t("appeal.lead", { time: moment(decision.appealUntil) })}
      </p>
      <form.AppForm>
        <form.Form className="flex flex-col gap-3">
          <form.AppField
            name="text"
            validators={{
              onChange: ({ value }) => (value.trim() ? undefined : "APPEAL_TEXT_INVALID"),
            }}
          >
            {(field) => (
              <field.TextArea
                namespace={NS}
                label={t("appeal.field")}
                hint={t("appeal.hint", { max: APPEAL_TEXT_MAX })}
                rows={5}
                maxLength={APPEAL_TEXT_MAX}
              />
            )}
          </form.AppField>
          <FormError error={error} />
          <form.SubmitButton block>{t("appeal.submit")}</form.SubmitButton>
        </form.Form>
      </form.AppForm>
    </section>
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
  const answered = appeal.state === admin.AppealState.ANSWERED;
  return (
    <section aria-label={t("appeal.title")} className="flex flex-col gap-3">
      <Words title={t("appeal.yours")} at={t("appeal.sentAt", { time: moment(appeal.createdAt) })}>
        {appeal.text}
      </Words>
      {answered ? (
        <Words
          marked
          title={t("appeal.answer")}
          at={t("appeal.answeredAt", { time: moment(appeal.answeredAt) })}
        >
          <AnswerWords decision={decision} appeal={appeal} />
        </Words>
      ) : (
        <p className="text-sm leading-relaxed text-ink-soft">
          {t(byMail ? "appeal.waitingByMail" : "appeal.waiting")}
        </p>
      )}
    </section>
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
  const more: string[] = [];
  if (appeal.outcome === admin.AppealOutcome.CHANGED)
    more.push(
      appeal.changedTo === admin.ModerationActionKind.WARN
        ? t("appeal.changedToWarning")
        : t("appeal.changedToSuspension", { time: moment(appeal.changedUntil) }),
    );
  if (
    appeal.outcome === admin.AppealOutcome.REVERSED &&
    decision.kind === admin.ModerationActionKind.REMOVE_CONTENT
  )
    more.push(t(appeal.contentLost ? "appeal.contentLost" : "appeal.contentBack"));
  return (
    <>
      <p className="font-bold">{t(`states.${decisionState(decision)}`)}</p>
      {more.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {appeal.answer && <p className="whitespace-pre-wrap break-words">{appeal.answer}</p>}
    </>
  );
}

function Words({
  title,
  at,
  marked = false,
  children,
}: {
  title: string;
  at: string;
  marked?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-card p-4 text-sm leading-relaxed",
        marked ? "border-2 border-brand bg-brand-soft" : "bg-surface-2",
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="font-black">{title}</h3>
        <span className="text-xs text-ink-soft">{at}</span>
      </div>
      {typeof children === "string" ? (
        <p className="whitespace-pre-wrap break-words">{children}</p>
      ) : (
        children
      )}
    </div>
  );
}
