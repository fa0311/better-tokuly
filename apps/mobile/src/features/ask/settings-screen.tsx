import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { ask, type MessageInitShape, toMillis } from "@tokuly/api";
import {
  askKeys,
  BOX_PROMPT_MAX,
  MUTED_WORD_MAX,
  MUTED_WORDS_MAX,
  parseMutedWords,
} from "@tokuly/core/ask";
import { ASK_ANSWERS } from "@tokuly/core/ask/answers";
import {
  BOX_PROMPT_FIELD_OF_REASON,
  boxPromptRule,
  MUTED_WORDS_FIELD_OF_REASON,
  mutedWordsFit,
  mutedWordsRule,
} from "@tokuly/core/ask/rules";
import { compactAge } from "@tokuly/core/format";
import { Plus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import {
  reasonOf,
  SentFields,
  sentFields,
  showRefusal,
  useAppForm,
  useSubmitting,
} from "#/components/form";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { useUnsavedGuard } from "#/components/leave-guard";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Page, Row, Section } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { boxAs, stillActive, useSenderBlocks, useSettings } from "./data";
import { Counter, showAskError } from "./parts";

type SettingsChange = MessageInitShape<typeof ask.UpdateSettingsRequestSchema>;
type Flag = "boxOpen" | "allowSigned" | "allowImages" | "inPolls" | "allowHints";

/**
 * `/ask/settings`: the box (open or not, its line, who may ask, signed questions, pictures), the
 * word filter, compliment polls, and the blocked senders, as the web's settings page. A switch
 * moves at once; the server's answer (or a failure) settles what is shown.
 */
export function SettingsScreen() {
  const { t } = useTranslation("ask");
  const queryClient = useQueryClient();
  const read = useSettings();
  const settings = read.data;

  /**
   * Saves a change as the account in use now: whether it was. A refusal is thrown, once what is
   * shown follows the server again.
   */
  const save = async (change: SettingsChange): Promise<boolean> => {
    const { account, client } = boxAs();
    try {
      const saved = (await client.updateSettings(change)).settings;
      if (!stillActive(account)) return false;
      queryClient.setQueryData(askKeys.settings, saved);
      void queryClient.invalidateQueries({ queryKey: ["ask", "box"] });
      return true;
    } catch (error) {
      if (!stillActive(account)) return false;
      void queryClient.invalidateQueries({ queryKey: askKeys.settings });
      throw error;
    }
  };
  const shown = (change: Partial<ask.Settings>) =>
    queryClient.setQueryData<ask.Settings>(askKeys.settings, (known) =>
      known ? { ...known, ...change } : known,
    );
  const flip = (field: Flag) => (value: boolean) => {
    shown({ [field]: value });
    save({ [field]: value }).catch(showAskError);
  };

  if (!settings) {
    return (
      <Page testID="ask-settings">
        <NotRead query={read} />
      </Page>
    );
  }

  return (
    <Page testID="ask-settings">
      <Section title={t("settings.box")}>
        <SwitchRow
          testID="ask-settings-open"
          label={t("hub.openSwitch")}
          hint={t("hub.openHint")}
          value={settings.boxOpen}
          onChange={flip("boxOpen")}
        />
        <PromptField
          key={settings.boxPrompt}
          saved={settings.boxPrompt}
          onSave={(boxPrompt) => save({ boxPrompt })}
        />
        <SelectField
          testID="ask-settings-audience"
          label={t("settings.audience")}
          hint={t("settings.fewFriends")}
          value={settings.audience === ask.AskerAudience.SIGNED_IN ? "signedIn" : "friends"}
          onChange={(value) => {
            const audience =
              value === "signedIn" ? ask.AskerAudience.SIGNED_IN : ask.AskerAudience.FRIENDS;
            shown({ audience });
            save({ audience }).catch(showAskError);
          }}
          options={[
            {
              value: "friends",
              label: t("settings.audienceFriends"),
              hint: t("settings.audienceFriendsHint"),
            },
            {
              value: "signedIn",
              label: t("settings.audienceSignedIn"),
              hint: t("settings.audienceSignedInHint"),
            },
          ]}
        />
        <SwitchRow
          label={t("settings.allowSigned")}
          hint={t("settings.allowSignedHint")}
          value={settings.allowSigned}
          onChange={flip("allowSigned")}
        />
        <SwitchRow
          label={t("settings.allowImages")}
          hint={t("settings.allowImagesHint")}
          value={settings.allowImages}
          onChange={flip("allowImages")}
        />
      </Section>

      <Section title={t("settings.filter")} lead={t("settings.filterLead")}>
        <MutedWords
          words={settings.mutedWords}
          onChange={(words) => {
            shown({ mutedWords: words });
            return save({ mutedWords: { words } });
          }}
        />
      </Section>

      <Section title={t("settings.polls")}>
        <SwitchRow
          label={t("settings.inPolls")}
          hint={t("settings.inPollsHint")}
          value={settings.inPolls}
          onChange={flip("inPolls")}
        />
        <SwitchRow
          label={t("settings.allowHints")}
          hint={t("settings.allowHintsHint")}
          value={settings.allowHints}
          onChange={flip("allowHints")}
        />
      </Section>

      <SenderBlocks />
    </Page>
  );
}

/** The line above the box: saved with its button, not on every key. */
function PromptField({
  saved,
  onSave,
}: {
  saved: string;
  onSave(prompt: string): Promise<boolean>;
}) {
  const { t } = useTranslation("ask");
  const { t: tc } = useTranslation("common");
  const form = useAppForm({
    defaultValues: { prompt: saved },
    onSubmit: async ({ value, formApi }) => {
      try {
        if (await onSave(value.prompt.trim())) say(ASK_ANSWERS, "settings.promptSaved");
      } catch (error) {
        showRefusal(formApi, error, BOX_PROMPT_FIELD_OF_REASON, "ask");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const typed = useStore(form.store, (state) => state.values.prompt.trim());
  useUnsavedGuard(typed !== saved);
  return (
    <View className="gap-2 border-b border-line px-4 py-3">
      <SentFields sending={submitting}>
        <form.AppField name="prompt" validators={{ onChange: boxPromptRule }}>
          {(field) => (
            <field.TextField
              live
              sends
              namespace="ask"
              testID="ask-settings-prompt"
              label={t("settings.promptLabel")}
              placeholder={t("settings.promptPlaceholder")}
              returnKeyType="done"
              hint={t("settings.promptHint")}
            />
          )}
        </form.AppField>
      </SentFields>
      <View className="flex-row items-center justify-between gap-2">
        <Counter text={typed} max={BOX_PROMPT_MAX} />
        <form.AppForm>
          <form.SubmitButton
            testID="ask-settings-prompt-save"
            size="sm"
            variant="secondary"
            disabled={typed === saved}
          >
            {tc("actions.save")}
          </form.SubmitButton>
        </form.AppForm>
      </View>
    </View>
  );
}

/** The owner's word filter: chips that can be taken out, and a field to add more (several at once, separated by commas). */
function MutedWords({
  words,
  onChange,
}: {
  words: string[];
  onChange(words: string[]): Promise<boolean>;
}) {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const form = useAppForm({
    defaultValues: { words: "" },
    onSubmit: async ({ value, formApi }) => {
      const added = parseMutedWords(value.words).filter((word) => !words.includes(word));
      try {
        if (added.length > 0) await onChange([...words, ...added]);
        sentFields(formApi, value, ["words"]);
      } catch (error) {
        showRefusal(formApi, error, MUTED_WORDS_FIELD_OF_REASON, "ask");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.words.trim() !== "");
  const problem = (text: string) => {
    if (reasonOf(mutedWordsRule, text)) return t("settings.filterTooLong", { max: MUTED_WORD_MAX });
    return mutedWordsFit(words, text)
      ? undefined
      : t("settings.filterTooMany", { max: MUTED_WORDS_MAX });
  };

  return (
    <View className="gap-3 p-4">
      <FieldRow>
        <View className="min-w-0 flex-1">
          <form.AppField name="words" validators={{ onChange: ({ value }) => problem(value) }}>
            {(field) => (
              <field.TextField
                sends
                namespace="ask"
                testID="ask-settings-word"
                label={t("settings.filter")}
                labelHidden
                placeholder={t("settings.filterPlaceholder")}
                returnKeyType="done"
              />
            )}
          </form.AppField>
        </View>
        {/* In a box of its own, which the row puts at the field's height. */}
        <View>
          <form.AppForm>
            <form.SubmitButton
              testID="ask-settings-word-add"
              variant="secondary"
              icon={<Plus size={16} color={colors.ink} />}
              disabled={!typed}
            >
              {t("settings.filterAdd")}
            </form.SubmitButton>
          </form.AppForm>
        </View>
      </FieldRow>
      {words.length === 0 ? (
        // As tall as a row of words: the first one moves nothing below it.
        <View className="min-h-9 justify-center">
          <Text className="text-sm font-bold text-ink-faint">{t("settings.filterEmpty")}</Text>
        </View>
      ) : (
        <View className="flex-row flex-wrap gap-2">
          {words.map((word) => (
            <View
              key={word}
              className="flex-row items-center gap-1 rounded-full bg-surface-2 py-1 pr-1 pl-3"
            >
              <Text className="text-sm font-bold text-ink">{word}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("settings.filterRemove", { word })}
                hitSlop={8}
                onPress={() =>
                  void onChange(words.filter((known) => known !== word)).catch(showAskError)
                }
                className="size-7 items-center justify-center rounded-full active:bg-surface-3"
              >
                <X size={14} color={colors["ink-soft"]} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

/** Blocks of unnamed senders: what each was made from, never who. */
function SenderBlocks() {
  const { t, i18n } = useTranslation("ask");
  const queryClient = useQueryClient();
  const query = useSenderBlocks();
  const blocks = query.data?.pages.flatMap((page) => page.blocks) ?? [];
  const [unblocking, setUnblocking] = useState("");
  const SOURCES: Record<number, string> = {
    [ask.BlockSource.QUESTION]: t("settings.source.question"),
    [ask.BlockSource.PROMPT_RESPONSE]: t("settings.source.response"),
    [ask.BlockSource.FLAME]: t("settings.source.flame"),
  };

  const unblock = async (blockId: string) => {
    const { account, client } = boxAs();
    setUnblocking(blockId);
    try {
      await client.unblockSender({ blockId });
      if (stillActive(account)) say(ASK_ANSWERS, "settings.unblocked");
    } catch (error) {
      if (stillActive(account)) showAskError(error);
    } finally {
      setUnblocking("");
      if (stillActive(account)) void queryClient.invalidateQueries({ queryKey: askKeys.blocks });
    }
  };

  return (
    <Section title={t("settings.blocks")} lead={t("settings.blocksLead")}>
      {notRead(query) ? (
        <NotRead query={query} />
      ) : blocks.length === 0 ? (
        <EmptyState compact emoji="🕊️" title={t("settings.blocksEmpty")} />
      ) : (
        <View testID="ask-sender-blocks">
          {blocks.map((block) => (
            <Row
              key={block.id}
              title={block.preview}
              note={`${SOURCES[block.source] ?? ""} · ${compactAge(i18n, toMillis(block.createdAt))}`}
            >
              <Button
                testID={`ask-unblock-${block.id}`}
                size="sm"
                variant="secondary"
                loading={unblocking === block.id}
                onPress={() => void unblock(block.id)}
              >
                {t("settings.unblock")}
              </Button>
            </Row>
          ))}
          <LoadMore query={query} button />
        </View>
      )}
    </Section>
  );
}
