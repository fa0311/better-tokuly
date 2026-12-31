import {
  checkPoll,
  POLL_MIN_CHOICES,
  POLL_RESULTS,
  type PollDraft,
  type PollPlace,
  pollDuration,
} from "@tokuly/core/polls";
import { Plus, Trash2, X } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { Switch } from "#/components/switch";
import { Field, FieldMessage, TextField } from "#/components/text-field";
import { useTheme } from "#/lib/theme";

/**
 * A poll being written, the same wherever one is asked (`docs/develop/ui.md`, "Polls") and as on the
 * web: what the place takes (`PollPlace`) says which of its parts are there. In a composer it is a
 * box that can be taken off again (`onRemove`); alone in a sheet it is `PollSheet`.
 */
export function PollEditor({
  place,
  poll,
  onChange,
  onRemove,
  note,
  editable = true,
}: {
  place: PollPlace;
  poll: PollDraft;
  onChange(poll: PollDraft): void;
  onRemove?(): void;
  /** What the place says under it. */
  note?: ReactNode;
  editable?: boolean;
}) {
  const { t } = useTranslation("polls");
  const { colors } = useTheme();
  const { questionProblem, choiceProblems } = checkPoll(poll, place);
  const wrong = choiceProblems.find(Boolean);
  const set = (change: Partial<PollDraft>) => onChange({ ...poll, ...change });
  return (
    <View testID="poll-editor" className={onRemove ? "gap-3 rounded-card bg-surface p-3" : "gap-3"}>
      {onRemove && (
        <View className="flex-row items-center">
          <Text className="flex-1 font-black text-ink">📊 {t("title")}</Text>
          <IconButton
            testID="poll-remove"
            icon={<X color={colors["ink-soft"]} size={20} />}
            label={t("remove")}
            onPress={onRemove}
          />
        </View>
      )}
      {place.question && (
        <TextField
          testID="poll-question"
          label={t(place.question.required ? "editor.question" : "editor.questionOptional")}
          value={poll.question}
          editable={editable}
          multiline={!place.question.required}
          error={questionProblem && t("editor.tooLong", { max: place.question.max })}
          onChangeText={(question) => set({ question })}
        />
      )}
      <View className="gap-2">
        {poll.choices.map((choice, index) => (
          <View key={index} className="flex-row items-center gap-2">
            <View className="min-w-0 flex-1">
              <TextField
                testID={`poll-input-${index}`}
                labelHidden
                label={t("editor.choice", { index: index + 1 })}
                placeholder={t("editor.choice", { index: index + 1 })}
                value={choice}
                editable={editable}
                onChangeText={(value) =>
                  set({ choices: poll.choices.map((each, at) => (at === index ? value : each)) })
                }
              />
            </View>
            {poll.choices.length > POLL_MIN_CHOICES && (
              <IconButton
                testID={`poll-remove-choice-${index}`}
                icon={<Trash2 size={18} color={colors["ink-soft"]} />}
                label={t("editor.removeChoice", { index: index + 1 })}
                onPress={() => set({ choices: poll.choices.filter((_, at) => at !== index) })}
              />
            )}
          </View>
        ))}
        <FieldMessage error={wrong && t(`editor.${wrong}`, { max: place.choiceMax })} />
      </View>
      {poll.choices.length < place.maxChoices && (
        <View className="items-start">
          <Button
            testID="poll-add-choice"
            variant="ghost"
            size="sm"
            icon={<Plus size={16} color={colors.ink} />}
            onPress={() => set({ choices: [...poll.choices, ""] })}
          >
            {t("editor.addChoice")}
          </Button>
        </View>
      )}
      {place.multiple && (
        <View className="flex-row items-center gap-3 px-1">
          <Text className="flex-1 font-bold text-ink">{t("editor.multiple")}</Text>
          <Switch
            testID="poll-multiple"
            accessibilityLabel={t("editor.multiple")}
            value={poll.multiple}
            onValueChange={(multiple) => set({ multiple })}
          />
        </View>
      )}
      <Field label={t("editor.duration")}>
        <ChoiceChips
          wrap
          testID="poll-for"
          label={t("editor.duration")}
          value={poll.seconds}
          onChange={(seconds) => set({ seconds })}
          options={place.durations.map((seconds) => {
            const { key, count } = pollDuration(seconds);
            return { value: seconds, label: t(`duration.${key}`, { count }) };
          })}
        />
      </Field>
      {place.results && (
        <Field label={t("editor.results")}>
          <ChoiceChips
            wrap
            testID="poll-results"
            label={t("editor.results")}
            value={poll.results}
            onChange={(results) => set({ results })}
            options={POLL_RESULTS.map((value) => ({ value, label: t(`editor.${value}`) }))}
          />
        </Field>
      )}
      {note}
    </View>
  );
}
