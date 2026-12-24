import { useMutation, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import {
  checkPoll,
  POLL_DURATION_DEFAULT,
  POLL_DURATIONS,
  POLL_RULES,
  type PollProblem,
  storePoll,
} from "@tokuly/core/live";
import { Plus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { Sheet } from "#/components/sheet";
import { Field, FieldRow, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";

/**
 * Starts a poll on a stream: a question, two to five options, how long it runs. For the streamer
 * and the channel's moderators; mounted for one poll, it starts empty for the next.
 */
export function PollSheet({ streamId, onClose }: { streamId: string; onClose(): void }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [question, setQuestion] = useState("");
  // Each row keeps its own key: taking one out must not hand its words to the next.
  const [rows, setRows] = useState([
    { key: 0, text: "" },
    { key: 1, text: "" },
  ]);
  const [duration, setDuration] = useState<number>(POLL_DURATION_DEFAULT);
  // The server's rules, checked as the streamer types.
  const check = checkPoll(
    question,
    rows.map((row) => row.text),
  );
  const problem = (kind: PollProblem | undefined, max: number) =>
    kind === "tooLong" ? t("poll.tooLong", { max }) : kind ? t(`poll.${kind}`) : undefined;
  const create = useMutation({
    mutationFn: (asked: { question: string; options: string[]; durationSeconds: number }) =>
      asAccount((account) =>
        account.api.service(live.LivePollService).createPoll({ streamId, ...asked }),
      ),
    onSuccess: (answer) => {
      onClose();
      if (!answer) return;
      storePoll(queryClient, answer.poll);
      toast.success(t("poll.created"));
    },
  });
  const busy = create.isPending;
  return (
    <Sheet visible onClose={onClose} dismissible={!busy} testID="poll-sheet">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-4 pt-1 pb-4"
      >
        <View className="gap-1">
          <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
            {t("poll.createTitle")}
          </Text>
          <Text className="text-center text-sm text-ink-soft">{t("poll.createLead")}</Text>
        </View>
        <View pointerEvents={busy ? "none" : "auto"} className="gap-4">
          <TextField
            testID="poll-question"
            editable={!busy}
            label={t("poll.question")}
            value={question}
            error={problem(check.questionProblem, POLL_RULES.maxQuestion)}
            onChangeText={setQuestion}
          />
          {rows.map((row, index) => (
            <FieldRow key={row.key}>
              <View className="min-w-0 flex-1">
                <TextField
                  testID={`poll-option-text-${index + 1}`}
                  editable={!busy}
                  label={t("poll.option", { number: index + 1 })}
                  value={row.text}
                  error={problem(check.optionProblems[index], POLL_RULES.maxOption)}
                  onChangeText={(text) =>
                    setRows((all) =>
                      all.map((one) => (one.key === row.key ? { ...one, text } : one)),
                    )
                  }
                />
              </View>
              {rows.length > POLL_RULES.minOptions && (
                <View className="pb-1">
                  <IconButton
                    testID={`poll-option-remove-${index + 1}`}
                    icon={<X size={18} color={colors["ink-soft"]} />}
                    label={t("poll.removeOption", { number: index + 1 })}
                    onPress={() => setRows((all) => all.filter((one) => one.key !== row.key))}
                  />
                </View>
              )}
            </FieldRow>
          ))}
          {rows.length < POLL_RULES.maxOptions && (
            <View className="items-start">
              <Button
                testID="poll-option-add"
                variant="ghost"
                size="sm"
                icon={<Plus size={16} color={colors.ink} />}
                onPress={() =>
                  setRows((all) => [
                    ...all,
                    { key: Math.max(...all.map((one) => one.key)) + 1, text: "" },
                  ])
                }
              >
                {t("poll.addOption")}
              </Button>
            </View>
          )}
          <Field label={t("poll.duration")}>
            <ChoiceChips
              testID="poll-for"
              label={t("poll.duration")}
              value={duration}
              onChange={setDuration}
              options={POLL_DURATIONS.map((seconds) => ({
                value: seconds,
                label:
                  seconds < 60
                    ? t("poll.seconds", { count: seconds })
                    : t("poll.minutes", { count: seconds / 60 }),
              }))}
            />
          </Field>
        </View>
        {create.isError && (
          // Above the button, not a toast: one is drawn under an open sheet.
          <Text
            testID="poll-error"
            accessibilityLiveRegion="polite"
            className="text-center text-sm font-bold text-danger"
          >
            {errorMessage(create.error, { namespace: "live" })}
          </Text>
        )}
        <Button
          testID="poll-start"
          block
          loading={busy}
          disabled={!check.ready}
          onPress={() =>
            create.mutate({
              question: check.question,
              options: check.options,
              durationSeconds: duration,
            })
          }
        >
          {t("poll.start")}
        </Button>
      </ScrollView>
    </Sheet>
  );
}
