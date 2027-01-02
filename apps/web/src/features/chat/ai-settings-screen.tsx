import { useStore } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { chat } from "@tokuly/api";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { API_KEY_FIELD_OF_REASON, API_KEY_MAX, apiKeyRule } from "@tokuly/core/chat/rules";
import { shownName } from "@tokuly/core/hosts";
import { KeyRound, Send, Trash2 } from "lucide-react";
import { UnsavedForms, useUnsavedForm } from "#/components/leave-guard";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { FieldRow } from "#/components/ui/field";
import { savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { AiMessageConsentSwitch } from "./ai-consent-switch";
import {
  providerName,
  useAssistSettings,
  useAssistSettingsChange,
  useStoreAssistSettings,
} from "./ai-settings";
import { assistClient } from "./api";
import { BotSettingsSection } from "./bot";

/**
 * `/settings/chat-ai`: which AI the assistant sends text to (among the
 * providers the operator enabled), switching it off, and API keys of one's
 * own. Who receives the text is always spelled out.
 */
export function AiSettingsScreen() {
  const { t } = useTranslation("chat");
  const navigate = useNavigate();
  const settings = useAssistSettings();
  const choose = useAssistSettingsChange(
    (input: { provider: chat.AiProvider; off: boolean }) =>
      assistClient().chooseAssistProvider(input),
    () => say(CHAT_ANSWERS, "aiSettings.saved"),
  );
  const data = settings.data;
  const standard = data?.providers.find((option) => option.isDefault);

  return (
    <Page title={t("aiSettings.title")} back="/settings">
      {settings.isLoadingError ? (
        <NotRead query={settings} loading={null} namespace="chat" />
      ) : !data ? (
        <Skeleton className="h-64" />
      ) : data.providers.length === 0 ? (
        <EmptyState emoji="🤖" title={t("aiSettings.unavailable")} />
      ) : (
        <div className="flex flex-col gap-5">
          <p className="text-sm text-ink-soft">{t("aiSettings.lead")}</p>
          <p
            className="sticker flex items-center gap-2 rounded-2xl bg-sky px-4 py-3 font-black text-[#17122b]"
            data-testid="ai-recipient"
          >
            <Send className="size-4 shrink-0" />
            {data.recipient
              ? t("aiSettings.nowSending", { recipient: shownName(data.recipient.name) })
              : t("aiSettings.nowNothing")}
          </p>

          <section className="rounded-card bg-surface p-2">
            <SwitchRow
              label={t("aiSettings.off")}
              hint={t("aiSettings.offHint")}
              checked={data.off}
              sending={choose.isPending}
              onChange={(off) => choose.mutate({ provider: data.chosenProvider, off })}
            />
            {/* Pale while the assistant is off, not for the moment a choice takes. */}
            <fieldset disabled={data.off} className={cn(data.off && "opacity-50")}>
              <legend className="sr-only">{t("aiSettings.title")}</legend>
              <ProviderChoice
                sending={choose.isPending}
                checked={data.chosenProvider === chat.AiProvider.UNSPECIFIED}
                onChoose={() =>
                  choose.mutate({ provider: chat.AiProvider.UNSPECIFIED, off: false })
                }
                title={
                  standard
                    ? t("aiSettings.followDefault", {
                        recipient: shownName(standard.recipient),
                      })
                    : t("aiSettings.followDefaultNone")
                }
              />
              {data.providers.map((option) => (
                <ProviderChoice
                  sending={choose.isPending}
                  key={option.provider}
                  checked={data.chosenProvider === option.provider}
                  onChoose={() => choose.mutate({ provider: option.provider, off: false })}
                  title={providerName(option.provider, t)}
                  lines={[
                    t("aiSettings.recipient", { recipient: shownName(option.recipient) }),
                    t("aiSettings.model", { model: option.model }),
                    ...(option.usable ? [] : [t("aiSettings.needsKey")]),
                  ]}
                />
              ))}
            </fieldset>
          </section>

          <BotSettingsSection
            settings={data}
            onOpen={(conversationId) =>
              void navigate({ to: "/chat/$conversationId", params: { conversationId } })
            }
          />

          {data.providers.some((option) => option.acceptsOwnKey) && <OwnKeys settings={data} />}

          <section className="rounded-card bg-surface p-2">
            <AiMessageConsentSwitch />
          </section>
        </div>
      )}
    </Page>
  );
}

function ProviderChoice({
  sending,
  checked,
  onChoose,
  title,
  lines = [],
}: {
  /** A choice is on its way: it takes no other meanwhile, and is not off (`Button`). */
  sending: boolean;
  checked: boolean;
  onChoose(): void;
  title: string;
  lines?: string[];
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-2xl px-3 py-3 hover:bg-surface-2",
        checked && "bg-surface-2",
      )}
    >
      <input
        type="radio"
        name="ai-provider"
        checked={checked}
        aria-disabled={sending || undefined}
        onChange={() => {
          if (!sending) onChoose();
        }}
        className="mt-1 size-4 accent-[var(--color-brand)]"
      />
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{title}</span>
        {lines.map((line) => (
          <span key={line} className="block text-sm break-words text-ink-soft">
            {line}
          </span>
        ))}
      </span>
    </label>
  );
}

function OwnKeys({ settings }: { settings: chat.AssistSettings }) {
  const { t } = useTranslation("chat");
  return (
    <section className="rounded-card bg-surface p-4">
      <Heading level={3} icon={<KeyRound />}>
        {t("aiSettings.keys")}
      </Heading>
      <p className="mt-1 text-sm text-ink-soft">{t("aiSettings.keysHint")}</p>
      <div className="mt-3 flex flex-col gap-4">
        <UnsavedForms>
          {settings.providers
            .filter((option) => option.acceptsOwnKey)
            .map((option) => (
              <OwnKey
                key={option.provider}
                provider={option.provider}
                stored={settings.ownKeys.find((key) => key.provider === option.provider)}
              />
            ))}
        </UnsavedForms>
      </div>
    </section>
  );
}

function OwnKey({ provider, stored }: { provider: chat.AiProvider; stored?: chat.OwnApiKey }) {
  const { t } = useTranslation("chat");
  const store = useStoreAssistSettings();
  const remove = useAssistSettingsChange(
    () => assistClient().removeOwnApiKey({ provider }),
    () => say(CHAT_ANSWERS, "aiSettings.keyRemoved"),
  );
  const form = useAppForm({
    defaultValues: { key: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        store((await assistClient().setOwnApiKey({ provider, apiKey: value.key.trim() })).settings);
        say(CHAT_ANSWERS, "aiSettings.keySaved");
        if (savedWhole(formApi, value)) formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, API_KEY_FIELD_OF_REASON, "chat");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.key.trim() !== "");
  useUnsavedForm(typed);
  const name = providerName(provider, t);
  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-2">
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-bold">{name}</span>
          <span className="text-ink-soft" data-testid={`own-key-${chat.AiProvider[provider]}`}>
            {stored ? t("aiSettings.keySet", { last4: stored.last4 }) : t("aiSettings.keyNone")}
          </span>
        </p>
        <FieldRow className="flex flex-wrap items-center gap-2">
          <form.AppField name="key" validators={{ onChange: apiKeyRule }}>
            {(field) => (
              <field.TextField
                kind="secret"
                className="min-w-40 flex-1 [&_input]:font-mono"
                maxLength={API_KEY_MAX}
                aria-label={`${name}: ${t("aiSettings.keyPlaceholder")}`}
                placeholder={t("aiSettings.keyPlaceholder")}
              />
            )}
          </form.AppField>
          <form.SubmitButton size="sm" disabled={!typed}>
            {t("aiSettings.saveKey")}
          </form.SubmitButton>
          {stored && (
            <Button
              size="sm"
              variant="ghost"
              loading={remove.isPending}
              onClick={() => remove.mutate(undefined)}
              aria-label={`${name}: ${t("aiSettings.removeKey")}`}
            >
              <Trash2 className="size-4" />
              {t("aiSettings.removeKey")}
            </Button>
          )}
        </FieldRow>
      </form.Form>
    </form.AppForm>
  );
}
