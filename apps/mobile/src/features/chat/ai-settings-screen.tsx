import { useStore } from "@tanstack/react-form";
import { chat } from "@tokuly/api";
import { BOT_TOOL_SWITCHES, type BotToolSwitch } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { API_KEY_FIELD_OF_REASON, API_KEY_MAX, apiKeyRule } from "@tokuly/core/chat/rules";
import { shownName } from "@tokuly/core/hosts";
import { router } from "expo-router";
import { MessageCircle, NotebookPen, Send, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { UnsavedForms, useUnsavedForm } from "#/components/leave-guard";
import { EmptyState, NotRead, notRead, Page, Row, Section, Skeleton } from "#/components/page";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { AiMessageConsentSwitch } from "./ai-consent-switch";
import {
  assistClient,
  useAssistSettings,
  useAssistSettingsChange,
  useStoreAssistSettings,
} from "./ai-settings";
import { useEnableBot, useOpenBot } from "./bot";

/**
 * `/settings/chat-ai`: which AI the assistant sends text to (among the providers the operator
 * enabled), switching it off, Tokuly Bot, and API keys of one's own. Who receives the text is
 * always spelled out.
 */
export function AiSettingsScreen() {
  const { t } = useTranslation("chat");
  const settings = useAssistSettings();
  const choose = useAssistSettingsChange(
    (input: { provider: chat.AiProvider; off: boolean }) =>
      assistClient().chooseAssistProvider(input),
    () => say(CHAT_ANSWERS, "aiSettings.saved"),
  );
  if (notRead(settings))
    return (
      <NotRead
        query={settings}
        loading={
          <Page>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-64 w-full" />
          </Page>
        }
        testID="ai-settings-failed"
        namespace="chat"
      />
    );
  const data = settings.data;
  if (!data || data.providers.length === 0)
    return (
      <Page testID="ai-settings-screen" refresh={settings.refetch}>
        <EmptyState emoji="🤖" title={t("aiSettings.unavailable")} />
      </Page>
    );

  // What was just pressed shows at once; the server's answer (or its refusal) settles it.
  const off = choose.isPending ? choose.variables.off : data.off;
  const chosen = choose.isPending ? choose.variables.provider : data.chosenProvider;
  const standard = data.providers.find((option) => option.isDefault);
  const locked = off || choose.isPending;
  return (
    <Page testID="ai-settings-screen" refresh={settings.refetch}>
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("aiSettings.lead")}</Text>
      <View className="flex-row items-center gap-2 rounded-2xl border-2 border-ink bg-sky px-4 py-3">
        <Send size={16} color={INK_ON_BRIGHT} />
        <Text testID="ai-recipient" className="flex-1 font-black text-[#17122b]">
          {data.recipient
            ? t("aiSettings.nowSending", { recipient: shownName(data.recipient.name) })
            : t("aiSettings.nowNothing")}
        </Text>
      </View>

      <Section>
        <SwitchRow
          testID="ai-off"
          label={t("aiSettings.off")}
          hint={t("aiSettings.offHint")}
          value={off}
          disabled={choose.isPending}
          onChange={(next) => choose.mutate({ provider: data.chosenProvider, off: next })}
        />
        <View accessibilityRole="radiogroup" className={`p-2 ${off ? "opacity-50" : ""}`}>
          <ProviderChoice
            testID="ai-provider-default"
            selected={chosen === chat.AiProvider.UNSPECIFIED}
            disabled={locked}
            onChoose={() => choose.mutate({ provider: chat.AiProvider.UNSPECIFIED, off: false })}
            title={
              standard
                ? t("aiSettings.followDefault", { recipient: shownName(standard.recipient) })
                : t("aiSettings.followDefaultNone")
            }
          />
          {data.providers.map((option) => (
            <ProviderChoice
              key={option.provider}
              testID={`ai-provider-${chat.AiProvider[option.provider]}`}
              selected={chosen === option.provider}
              disabled={locked}
              onChoose={() => choose.mutate({ provider: option.provider, off: false })}
              title={t(`aiAdmin.providers.${chat.AiProvider[option.provider]}`)}
              lines={[
                t("aiSettings.recipient", { recipient: shownName(option.recipient) }),
                t("aiSettings.model", { model: option.model }),
                ...(option.usable ? [] : [t("aiSettings.needsKey")]),
              ]}
            />
          ))}
        </View>
      </Section>

      {data.bot && <BotSection settings={data} />}
      {data.providers.some((option) => option.acceptsOwnKey) && (
        <Section title={t("aiSettings.keys")} lead={t("aiSettings.keysHint")}>
          <UnsavedForms>
            {data.providers
              .filter((option) => option.acceptsOwnKey)
              .map((option) => (
                <OwnKey
                  key={option.provider}
                  provider={option.provider}
                  stored={data.ownKeys.find((key) => key.provider === option.provider)}
                />
              ))}
          </UnsavedForms>
        </Section>
      )}
      <Section>
        <AiMessageConsentSwitch />
      </Section>
    </Page>
  );
}

function ProviderChoice({
  selected,
  disabled,
  onChoose,
  title,
  lines = [],
  testID,
}: {
  selected: boolean;
  disabled: boolean;
  onChoose(): void;
  title: string;
  lines?: string[];
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={() => {
        if (!selected) onChoose();
      }}
      className={`flex-row items-start gap-3 rounded-2xl px-3 py-3 ${selected ? "bg-brand-soft" : "active:bg-surface-2"}`}
    >
      <View
        className={`mt-0.5 size-5 items-center justify-center rounded-full border-2 ${selected ? "border-brand" : "border-ink-faint"}`}
      >
        {selected && <View className="size-2.5 rounded-full bg-brand" />}
      </View>
      <View className="flex-1">
        <Text className="text-base font-bold text-ink">{title}</Text>
        {lines.map((line) => (
          <Text key={line} className="text-sm text-ink-soft">
            {line}
          </Text>
        ))}
      </View>
    </Pressable>
  );
}

/** Tokuly Bot: what it sends, the account's switch, what it may look at, the way in. */
function BotSection({ settings }: { settings: chat.AssistSettings }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const bot = useOpenBot(settings, (id) => router.push({ pathname: "/chat/[id]", params: { id } }));
  const on = useEnableBot();
  const off = useAssistSettingsChange((_: undefined) =>
    assistClient().setBotEnabled({ enabled: false }),
  );
  return (
    <Section title={t("bot.title")} lead={t("bot.lead")}>
      <SwitchRow
        testID="ai-bot"
        label={t("bot.enabled")}
        hint={t("bot.enabledHint")}
        value={settings.botEnabled ? !off.isPending : on.isPending}
        disabled={on.isPending || off.isPending}
        onChange={(enabled) => (enabled ? on : off).mutate(undefined)}
      />
      {settings.botEnabled && settings.recipient && !settings.botRecipientAgreed && (
        <View className="flex-row items-center gap-3 px-4 py-3">
          <Text className="min-w-0 flex-1 text-sm font-bold text-ink">
            {t("bot.notAgreedBody")}
          </Text>
          <Button
            testID="ai-bot-confirm"
            size="sm"
            loading={on.isPending}
            onPress={() => on.mutate(undefined)}
          >
            {t("bot.confirm")}
          </Button>
        </View>
      )}
      {BOT_TOOL_SWITCHES.map((entry) => (
        <ToolSwitch key={entry.id} settings={settings} entry={entry} />
      ))}
      <Row
        testID="ai-bot-memories"
        leading={<NotebookPen size={20} color={colors.ink} />}
        title={t("bot.memory.title")}
        note={t("bot.memory.hint")}
        onPress={() => router.push("/settings/chat-ai-memory")}
      />
      <View className="p-4">
        <Button
          testID="ai-bot-talk"
          size="sm"
          icon={<MessageCircle size={16} color={colors["on-brand"]} />}
          loading={bot.opening}
          disabled={!settings.botEnabled}
          onPress={bot.open}
        >
          {t("bot.talk")}
        </Button>
      </View>
    </Section>
  );
}

/** One thing the bot may look at, with the person's leave. */
function ToolSwitch({ settings, entry }: { settings: chat.AssistSettings; entry: BotToolSwitch }) {
  const { t } = useTranslation("chat");
  const change = useAssistSettingsChange((allowed: boolean) =>
    assistClient().setBotToolAllowed({ tool: entry.tool, allowed }),
  );
  return (
    <SwitchRow
      testID={`ai-bot-${entry.id}`}
      label={t(entry.label)}
      hint={t(entry.hint)}
      value={change.isPending ? change.variables : settings.botToolsAllowed.includes(entry.tool)}
      disabled={!settings.botEnabled || change.isPending}
      onChange={(allowed) => change.mutate(allowed)}
    />
  );
}

/** One provider's own API key: only its last four characters ever come back from the server. */
function OwnKey({ provider, stored }: { provider: chat.AiProvider; stored?: chat.OwnApiKey }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const store = useStoreAssistSettings();
  const form = useAppForm({
    defaultValues: { key: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await asAccount(() =>
          assistClient().setOwnApiKey({ provider, apiKey: value.key.trim() }),
        );
        if (!answer) return;
        store(answer.settings);
        say(CHAT_ANSWERS, "aiSettings.keySaved");
        formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, API_KEY_FIELD_OF_REASON, "chat");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.key.trim() !== "");
  useUnsavedForm(typed);
  const { submitting } = useSubmitting(form);
  const remove = useAssistSettingsChange(
    () => assistClient().removeOwnApiKey({ provider }),
    () => say(CHAT_ANSWERS, "aiSettings.keyRemoved"),
  );
  const id = chat.AiProvider[provider];
  const name = t(`aiAdmin.providers.${id}`);
  return (
    <View className="gap-3 border-b border-line p-4">
      <SentFields sending={submitting}>
        <form.AppField name="key" validators={{ onChange: apiKeyRule }}>
          {(field) => (
            <field.TextField
              namespace="chat"
              testID={`own-key-${id}`}
              label={name}
              hint={
                stored ? t("aiSettings.keySet", { last4: stored.last4 }) : t("aiSettings.keyNone")
              }
              placeholder={t("aiSettings.keyPlaceholder")}
              maxLength={API_KEY_MAX}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              sends
              returnKeyType="done"
            />
          )}
        </form.AppField>
      </SentFields>
      <View className="flex-row gap-2">
        <form.AppForm>
          <form.SubmitButton testID={`own-key-${id}-save`} size="sm" disabled={!typed}>
            {t("aiSettings.saveKey")}
          </form.SubmitButton>
        </form.AppForm>
        {stored && (
          <Button
            testID={`own-key-${id}-remove`}
            size="sm"
            variant="ghost"
            icon={<Trash2 size={16} color={colors.ink} />}
            accessibilityLabel={`${name}: ${t("aiSettings.removeKey")}`}
            loading={remove.isPending}
            onPress={() => remove.mutate(undefined)}
          >
            {t("aiSettings.removeKey")}
          </Button>
        )}
      </View>
    </View>
  );
}
