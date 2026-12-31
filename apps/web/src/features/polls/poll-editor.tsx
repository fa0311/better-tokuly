import {
  checkPoll,
  POLL_MIN_CHOICES,
  POLL_RESULTS,
  type PollDraft,
  type PollPlace,
  pollDuration,
} from "@tokuly/core/polls";
import { Plus, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { FieldMessage, TextField } from "#/components/ui/field";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";

/**
 * A poll being written, the same wherever one is asked (`docs/develop/ui.md`, "Polls"): what the
 * place takes (`PollPlace`) says which of its parts are there. In a composer it is a box that can be
 * taken off again (`onRemove`); alone in a dialog it is `PollDialog`.
 */
export function PollEditor({
  place,
  poll,
  onChange,
  onRemove,
  note,
}: {
  place: PollPlace;
  poll: PollDraft;
  onChange(poll: PollDraft): void;
  onRemove?(): void;
  /** What the place says under it. */
  note?: ReactNode;
}) {
  const { t } = useTranslation("polls");
  const { questionProblem, choiceProblems } = checkPoll(poll, place);
  const wrong = choiceProblems.find(Boolean);
  const set = (change: Partial<PollDraft>) => onChange({ ...poll, ...change });
  const durations = place.durations.map((seconds) => {
    const { key, count } = pollDuration(seconds);
    return { value: seconds, label: t(`duration.${key}`, { count }) };
  });
  return (
    <fieldset
      aria-label={t("title")}
      data-testid="poll-editor"
      className={
        onRemove
          ? "flex flex-col gap-2 rounded-2xl border-2 border-line p-3"
          : "flex flex-col gap-2"
      }
    >
      {onRemove && (
        <div className="flex items-center gap-2">
          <span className="flex-1 text-sm font-black">📊 {t("title")}</span>
          <Button variant="ghost" size="icon-sm" aria-label={t("remove")} onClick={onRemove}>
            <X className="size-4" />
          </Button>
        </div>
      )}
      {place.question && (
        <TextField
          label={t(place.question.required ? "editor.question" : "editor.questionOptional")}
          value={poll.question}
          error={questionProblem && t("editor.tooLong", { max: place.question.max })}
          onChange={(event) => set({ question: event.target.value })}
        />
      )}
      {poll.choices.map((choice, index) => (
        <TextField
          key={index}
          aria-label={t("editor.choice", { index: index + 1 })}
          placeholder={t("editor.choice", { index: index + 1 })}
          value={choice}
          aria-invalid={choiceProblems[index] ? true : undefined}
          onChange={(event) =>
            set({
              choices: poll.choices.map((each, at) => (at === index ? event.target.value : each)),
            })
          }
          trailing={
            poll.choices.length > POLL_MIN_CHOICES && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("editor.removeChoice", { index: index + 1 })}
                onClick={() => set({ choices: poll.choices.filter((_, at) => at !== index) })}
              >
                <Trash2 className="size-4" />
              </Button>
            )
          }
        />
      ))}
      <FieldMessage error={wrong && t(`editor.${wrong}`, { max: place.choiceMax })} />
      {poll.choices.length < place.maxChoices && (
        <Button
          variant="ghost"
          size="sm"
          className="self-start"
          icon={<Plus className="size-4" />}
          onClick={() => set({ choices: [...poll.choices, ""] })}
        >
          {t("editor.addChoice")}
        </Button>
      )}
      {place.multiple && (
        <SwitchRow
          label={t("editor.multiple")}
          checked={poll.multiple}
          onChange={(multiple) => set({ multiple })}
        />
      )}
      <p className="px-1 text-sm font-bold text-ink-soft">{t("editor.duration")}</p>
      <ChoiceChips
        wrap
        label={t("editor.duration")}
        value={poll.seconds}
        onChange={(seconds) => set({ seconds })}
        options={durations}
      />
      {place.results && (
        <SelectField
          label={t("editor.results")}
          value={poll.results}
          onChange={(results) => set({ results })}
          options={POLL_RESULTS.map((value) => ({ value, label: t(`editor.${value}`) }))}
        />
      )}
      {note}
    </fieldset>
  );
}
