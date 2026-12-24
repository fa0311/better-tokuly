import { admin } from "@tokuly/api";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { TextArea } from "#/components/ui/field";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { appealOutcomeKey } from "../labels";
import { NOTE_MAX, REASON_MAX } from "../ui/action-dialog";
import { Section } from "../ui/console-page";
import { useDurationLabel } from "../ui/duration";
import { FilterSelect } from "../ui/filters";
import { changesOf } from "./changes";

const Kind = admin.ModerationActionKind;
const Outcome = admin.AppealOutcome;

/** What `AnswerAppeal` is asked to do. */
export interface Answer {
  outcome: admin.AppealOutcome;
  answer: string;
  note: string;
  changeTo: admin.ModerationActionKind;
  suspensionSeconds: number;
}

const OUTCOMES = [Outcome.UPHELD, Outcome.CHANGED, Outcome.REVERSED] as const;
type AnswerOutcome = (typeof OUTCOMES)[number];

/** Answers an open appeal, for good: pick how, say it to the person, confirm. */
export function AnswerPanel({
  appeal,
  action,
  loading,
  onAnswer,
}: {
  appeal: admin.Appeal;
  action: admin.ModerationAction;
  loading: boolean;
  onAnswer(answer: Answer): void;
}) {
  const { t } = useTranslation("admin");
  const durationLabel = useDurationLabel();
  const [outcome, setOutcome] = useState<AnswerOutcome>();
  /** `warn`, or the length of a shorter suspension in seconds. */
  const [change, setChange] = useState("warn");
  const [words, setWords] = useState("");
  const [note, setNote] = useState("");
  const [missing, setMissing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const changes = changesOf(appeal);
  const hold = action.kind === Kind.HOLD;
  const lost = action.kind === Kind.REMOVE_CONTENT && !appeal.contentCanReturn;

  /** What an outcome does to this decision, in a sentence. */
  const effect = (candidate: AnswerOutcome): string => {
    if (candidate === Outcome.CHANGED)
      return t(changes.warn ? "appeals.effects.changed" : "appeals.effects.cannotChange");
    const reversed = candidate === Outcome.REVERSED;
    if (hold) return t(reversed ? "appeals.effects.release" : "appeals.effects.removeHeld");
    const content = action.kind === Kind.REMOVE_CONTENT;
    if (!reversed)
      return t(content && !lost ? "appeals.effects.upheldContent" : "appeals.effects.upheld");
    if (content)
      return t(lost ? "appeals.effects.reversedLost" : "appeals.effects.reversedContent");
    return t(
      action.kind === Kind.WARN ? "appeals.effects.reversedWarning" : "appeals.effects.reversed",
    );
  };

  const review = () => {
    if (!words.trim()) return setMissing(true);
    setConfirming(true);
  };
  const submit = () => {
    if (outcome === undefined) return;
    const changed = outcome === Outcome.CHANGED;
    const seconds = changed && change !== "warn" ? Number(change) : 0;
    onAnswer({
      outcome,
      answer: words.trim(),
      note: note.trim(),
      changeTo: !changed ? Kind.UNSPECIFIED : seconds ? Kind.SUSPEND : Kind.WARN,
      suspensionSeconds: seconds,
    });
    setConfirming(false);
  };

  return (
    <Section title={t("appeals.answer.title")}>
      <div className="flex flex-col gap-4 p-4">
        {appeal.ownDecision && (
          <p role="note" className="rounded-xl bg-sun px-3 py-2 text-sm text-[#17122b]">
            {t("appeals.ownDecision")}
          </p>
        )}
        <ChoiceGroup
          label={t("appeals.answer.title")}
          value={outcome}
          onChange={setOutcome}
          className="flex flex-col gap-1.5"
        >
          {OUTCOMES.map((candidate) => {
            const selected = outcome === candidate;
            return (
              <Choice
                key={candidate}
                value={candidate}
                disabled={candidate === Outcome.CHANGED && !changes.warn}
                className={cn(
                  "flex items-start gap-3 rounded-xl border-2 px-3 py-2 text-left transition-colors data-[disabled]:opacity-50",
                  selected ? "border-brand bg-brand-soft" : "border-line hover:border-ink-faint",
                )}
              >
                <span
                  className={cn(
                    "mt-1 grid size-4 shrink-0 place-items-center rounded-full border-2",
                    selected ? "border-brand" : "border-ink-faint",
                  )}
                >
                  {selected && <span className="size-2 rounded-full bg-brand" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{t(appealOutcomeKey(candidate))}</span>
                  <span className="block text-xs text-ink-soft">{effect(candidate)}</span>
                </span>
              </Choice>
            );
          })}
        </ChoiceGroup>
        {outcome === Outcome.CHANGED && (
          <FilterSelect
            label={t("appeals.answer.changeTo")}
            value={change}
            onChange={setChange}
            options={[
              { value: "warn", label: t("enums.action.WARN") },
              ...changes.seconds.map((seconds) => ({
                value: String(seconds),
                label: t("appeals.answer.suspendFor", { length: durationLabel(seconds) }),
              })),
            ]}
          />
        )}
        <TextArea
          label={t("appeals.answer.words")}
          hint={t("common.reasonHint")}
          error={missing ? t("errors:REASON_REQUIRED") : undefined}
          value={words}
          maxLength={REASON_MAX}
          onChange={(event) => {
            setWords(event.target.value);
            setMissing(false);
          }}
        />
        <TextArea
          label={t("common.note")}
          hint={t("common.noteHint")}
          value={note}
          maxLength={NOTE_MAX}
          onChange={(event) => setNote(event.target.value)}
        />
        <Button block disabled={outcome === undefined} loading={loading} onClick={review}>
          {t("appeals.answer.submit")}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t("appeals.answer.confirmTitle")}
        confirmLabel={t("appeals.answer.submit")}
        loading={loading}
        onConfirm={submit}
      >
        {outcome !== undefined && (
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">
            <li className="font-bold">{t(appealOutcomeKey(outcome))}</li>
            <li>{effect(outcome)}</li>
            <li>{t("appeals.effects.told")}</li>
            <li>{t("appeals.effects.once")}</li>
          </ul>
        )}
      </ConfirmDialog>
    </Section>
  );
}
