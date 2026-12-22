import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { common, notes } from "@tokuly/api";
import { notesKeys } from "@tokuly/core/notes";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { UserRow } from "#/components/identity";
import { LoadFailed, Page, Section, Skeleton } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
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
  const [word, setWord] = useState("");
  const [regex, setRegex] = useState(false);
  const [saving, setSaving] = useState(false);

  /** One change; the timelines are read again without what is hidden now. */
  const change = async (send: () => Promise<unknown>): Promise<boolean> => {
    setSaving(true);
    try {
      if (!(await asAccount(send))) return false;
      void queryClient.invalidateQueries({ queryKey: notesKeys.mutes });
      void queryClient.invalidateQueries({ queryKey: notesKeys.timelines });
      return true;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
      return false;
    } finally {
      setSaving(false);
    }
  };
  const saveWords = async (words: Word[]) => {
    const saved = await change(() => muteClient().updateMutedWords({ words }));
    if (saved) toast.success(t("mutes.saved"));
    return saved;
  };
  const show = (user: common.UserSummary) =>
    change(() => muteClient().showRenotesFrom({ userId: user.id }));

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

  const words: Word[] = settings.data.words.map(({ text, regex }) => ({ text, regex }));
  const typed = word.trim();
  const add = async () => {
    if (typed && (await saveWords([...words, { text: typed, regex }]))) setWord("");
  };
  const hidden = settings.data.renotesHiddenFrom;
  return (
    <Page testID="mutes-screen" refresh={() => settings.refetch()}>
      <Section title={t("mutes.words")} lead={t("mutes.wordsHint")}>
        <View className="flex-row items-end gap-2 px-4 pt-3">
          <View className="min-w-0 flex-1">
            <TextField
              testID="mutes-word"
              label={t("mutes.newWord")}
              value={word}
              maxLength={100}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onChangeText={setWord}
              onSubmitEditing={() => void add()}
            />
          </View>
          {/* In a box of its own, which the row puts at the field's height. */}
          <View>
            <Button
              testID="mutes-add"
              disabled={!typed || saving}
              loading={saving}
              onPress={() => void add()}
            >
              {t("mutes.add")}
            </Button>
          </View>
        </View>
        <SwitchRow
          testID="mutes-regex"
          label={t("mutes.regex")}
          value={regex}
          onChange={setRegex}
        />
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
                  onPress={() => void saveWords(words.filter((_, i) => i !== index))}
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
