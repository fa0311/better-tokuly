import { useQueryClient } from "@tanstack/react-query";
import { ask, type MessageInitShape, toMillis } from "@tokuly/api";
import {
  askKeys,
  BOX_PROMPT_MAX,
  charCount,
  MUTED_WORD_MAX,
  MUTED_WORDS_MAX,
  parseMutedWords,
} from "@tokuly/core/ask";
import { compactAge } from "@tokuly/core/format";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead, Page, Section } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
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
  const [saving, setSaving] = useState(false);

  /** Saves a change as the account in use now; `then` runs once it is saved. */
  const save = async (change: SettingsChange, then?: () => void) => {
    const { account, client } = boxAs();
    setSaving(true);
    try {
      const saved = (await client.updateSettings(change)).settings;
      if (!stillActive(account)) return;
      queryClient.setQueryData(askKeys.settings, saved);
      void queryClient.invalidateQueries({ queryKey: ["ask", "box"] });
      then?.();
    } catch (error) {
      if (!stillActive(account)) return;
      showAskError(error);
      void queryClient.invalidateQueries({ queryKey: askKeys.settings });
    } finally {
      setSaving(false);
    }
  };
  const shown = (change: Partial<ask.Settings>) =>
    queryClient.setQueryData<ask.Settings>(askKeys.settings, (known) =>
      known ? { ...known, ...change } : known,
    );
  const flip = (field: Flag) => (value: boolean) => {
    shown({ [field]: value });
    void save({ [field]: value });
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
          saving={saving}
          onSave={(boxPrompt) =>
            void save({ boxPrompt }, () => toast.success(t("settings.promptSaved")))
          }
        />
        <SelectField
          testID="ask-settings-audience"
          label={t("settings.audience")}
          value={settings.audience === ask.AskerAudience.SIGNED_IN ? "signedIn" : "friends"}
          onChange={(value) => {
            const audience =
              value === "signedIn" ? ask.AskerAudience.SIGNED_IN : ask.AskerAudience.FRIENDS;
            shown({ audience });
            void save({ audience });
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
        <Text className="px-4 pb-2 text-xs text-ink-soft">{t("settings.fewFriends")}</Text>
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
          saving={saving}
          onChange={(words) => {
            shown({ mutedWords: words });
            void save({ mutedWords: { words } });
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
  saving,
  onSave,
}: {
  saved: string;
  saving: boolean;
  onSave(prompt: string): void;
}) {
  const { t } = useTranslation("ask");
  const { t: tc } = useTranslation("common");
  const [value, setValue] = useState(saved);
  const changed = value.trim() !== saved;
  const tooLong = charCount(value.trim()) > BOX_PROMPT_MAX;
  const submit = () => {
    if (changed && !tooLong) onSave(value.trim());
  };
  return (
    <View className="gap-2 border-b border-line px-4 py-3">
      <TextField
        testID="ask-settings-prompt"
        label={t("settings.promptLabel")}
        placeholder={t("settings.promptPlaceholder")}
        value={value}
        onChangeText={setValue}
        onSubmitEditing={submit}
        returnKeyType="done"
        hint={t("settings.promptHint", { max: BOX_PROMPT_MAX })}
      />
      <View className="flex-row items-center justify-between gap-2">
        <Counter text={value.trim()} max={BOX_PROMPT_MAX} />
        <Button
          testID="ask-settings-prompt-save"
          size="sm"
          variant="secondary"
          disabled={!changed || tooLong}
          loading={saving && changed}
          onPress={submit}
        >
          {tc("actions.save")}
        </Button>
      </View>
    </View>
  );
}

/** The owner's word filter: chips that can be taken out, and a field to add more (several at once, separated by commas). */
function MutedWords({
  words,
  saving,
  onChange,
}: {
  words: string[];
  saving: boolean;
  onChange(words: string[]): void;
}) {
  const { t } = useTranslation("ask");
  const { colors } = useTheme();
  const [input, setInput] = useState("");

  const add = () => {
    const added = parseMutedWords(input).filter((word) => !words.includes(word));
    if (added.length === 0) return setInput("");
    if (added.some((word) => charCount(word) > MUTED_WORD_MAX))
      return void toast.error(t("settings.filterTooLong", { max: MUTED_WORD_MAX }));
    if (words.length + added.length > MUTED_WORDS_MAX)
      return void toast.error(t("settings.filterTooMany", { max: MUTED_WORDS_MAX }));
    onChange([...words, ...added]);
    setInput("");
  };

  return (
    <View className="gap-3 p-4">
      <TextField
        testID="ask-settings-word"
        label={t("settings.filter")}
        placeholder={t("settings.filterPlaceholder")}
        value={input}
        onChangeText={setInput}
        onSubmitEditing={add}
        returnKeyType="done"
      />
      <Button
        testID="ask-settings-word-add"
        size="sm"
        variant="secondary"
        disabled={!input.trim()}
        loading={saving && Boolean(input.trim())}
        onPress={add}
      >
        {t("settings.filterAdd")}
      </Button>
      {words.length === 0 ? (
        <Text className="text-sm font-bold text-ink-faint">{t("settings.filterEmpty")}</Text>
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
                onPress={() => onChange(words.filter((known) => known !== word))}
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
      if (stillActive(account)) toast.success(t("settings.unblocked"));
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
        <Text className="px-4 py-6 text-center text-sm font-bold text-ink-soft">
          🕊️ {t("settings.blocksEmpty")}
        </Text>
      ) : (
        <View testID="ask-sender-blocks">
          {blocks.map((block) => (
            <View
              key={block.id}
              className="min-h-14 flex-row items-center gap-3 border-b border-line px-4 py-2"
            >
              <View className="min-w-0 flex-1">
                <Text numberOfLines={1} className="font-bold text-ink">
                  {block.preview}
                </Text>
                <Text className="text-xs font-bold text-ink-faint">
                  {`${SOURCES[block.source] ?? ""} ・ ${compactAge(i18n, toMillis(block.createdAt))}`}
                </Text>
              </View>
              <Button
                testID={`ask-unblock-${block.id}`}
                size="sm"
                variant="secondary"
                loading={unblocking === block.id}
                onPress={() => void unblock(block.id)}
              >
                {t("settings.unblock")}
              </Button>
            </View>
          ))}
          <LoadMore query={query} button />
        </View>
      )}
    </Section>
  );
}
