import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { common, notes } from "@tokuly/api";
import { notesKeys } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import {
  MUTED_WORD_FIELD_OF_REASON,
  MUTED_WORD_MAX,
  mutedWordRule,
} from "@tokuly/core/notes/rules";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { UserRow } from "#/components/identity";
import { LoadFailed, Page, Section, Skeleton } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asAccount, muteClient } from "./data";

type Word = Pick<notes.MutedWord, "text" | "regex">;

/** The muted words (plain or patterns) and the people whose renotes are hidden, as `/settings/notes` of the web. */
export function MutesScreen() {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const settings = useQuery({
    queryKey: notesKeys.mutes,
    queryFn: () => muteClient().getMuteSettings({}),
  });
  const [saving, setSaving] = useState(false);

  /** One change, whose refusal is thrown; the timelines are read again without what is hidden now. */
  const change = async (send: () => Promise<unknown>): Promise<boolean> => {
    setSaving(true);
    try {
      if (!(await asAccount(send))) return false;
      void queryClient.invalidateQueries({ queryKey: notesKeys.mutes });
      void queryClient.invalidateQueries({ queryKey: notesKeys.timelines });
      return true;
    } finally {
      setSaving(false);
    }
  };
  const saveWords = async (words: Word[]) => {
    const saved = await change(() => muteClient().updateMutedWords({ words }));
    if (saved) say(NOTES_ANSWERS, "mutes.saved");
    return saved;
  };
  const failed = (error: unknown) => toast.error(errorMessage(error, { namespace: "notes" }));
  const show = (user: common.UserSummary) =>
    change(() => muteClient().showRenotesFrom({ userId: user.id })).catch(failed);
  const words: Word[] = (settings.data?.words ?? []).map(({ text, regex }) => ({ text, regex }));
  const form = useAppForm({
    defaultValues: { word: "", regex: false },
    onSubmit: async ({ value: { word, regex }, formApi }) => {
      try {
        if (await saveWords([...words, { text: word.trim(), regex }]))
          formApi.reset({ word: "", regex }, { keepDefaultValues: true });
      } catch (error) {
        showRefusal(formApi, error, MUTED_WORD_FIELD_OF_REASON, "notes");
      }
    },
  });

  if (settings.isLoadingError)
    return (
      <LoadFailed
        testID="mutes-failed"
        namespace="notes"
        error={settings.error}
        retry={() => void settings.refetch()}
      />
    );
  if (!settings.data)
    return (
      <Page>
        <Skeleton className="h-52 w-full" />
        <Skeleton className="h-24 w-full" />
      </Page>
    );

  const hidden = settings.data.renotesHiddenFrom;
  return (
    <Page testID="mutes-screen" refresh={() => settings.refetch()}>
      <Section title={t("mutes.words")} lead={t("mutes.wordsHint")}>
        <FieldRow className="flex-row items-end gap-2 px-4 pt-3">
          <View className="min-w-0 flex-1">
            <form.AppField name="word" validators={{ onChange: mutedWordRule }}>
              {(field) => (
                <field.TextField
                  sends
                  namespace="notes"
                  testID="mutes-word"
                  label={t("mutes.newWord")}
                  maxLength={MUTED_WORD_MAX}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                />
              )}
            </form.AppField>
          </View>
          {/* In a box of its own, which the row puts at the field's height. */}
          <View>
            <form.AppForm>
              <form.SubmitButton testID="mutes-add" disabled={saving}>
                {t("mutes.add")}
              </form.SubmitButton>
            </form.AppForm>
          </View>
        </FieldRow>
        <form.AppField name="regex">
          {(field) => (
            <field.Control>
              {(regex: boolean, change) => (
                <SwitchRow
                  testID="mutes-regex"
                  label={t("mutes.regex")}
                  value={regex}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        {words.length > 0 && (
          <View testID="muted-words" className="flex-row flex-wrap gap-2 px-4 py-3">
            {words.map((muted, index) => (
              <View
                key={`${muted.regex}:${muted.text}`}
                className="max-w-full flex-row items-center rounded-full bg-surface-2 pl-3"
              >
                <Text className="min-w-0 shrink text-sm font-bold text-ink">
                  {muted.regex ? `/${muted.text}/` : muted.text}
                </Text>
                <Pressable
                  testID={`mutes-remove-${index}`}
                  accessibilityRole="button"
                  accessibilityLabel={t("mutes.remove", { word: muted.text })}
                  disabled={saving}
                  onPress={() => void saveWords(words.filter((_, i) => i !== index)).catch(failed)}
                  className="size-11 items-center justify-center"
                >
                  <X size={16} color={colors["ink-soft"]} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </Section>
      {hidden.length > 0 && (
        <Section title={t("mutes.renotes")} lead={t("mutes.renotesHint")}>
          {hidden.map((user) => (
            <UserRow key={user.id} user={user} size="sm">
              <Button
                testID={`mutes-show-${user.handle}`}
                variant="ghost"
                size="sm"
                disabled={saving}
                onPress={() => void show(user)}
              >
                {t("mutes.showRenotes")}
              </Button>
            </UserRow>
          ))}
        </Section>
      )}
    </Page>
  );
}
