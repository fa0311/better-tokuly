import { useStore } from "@tanstack/react-form";
import { chat } from "@tokuly/api";
import {
  AI_BASE_URL_MAX,
  AI_MODEL_MAX,
  API_KEY_MAX,
  aiBaseUrlRule,
  aiModelRule,
  newApiKeyRule,
} from "@tokuly/core/chat/rules";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { UnsavedForms, useUnsavedForm } from "#/components/leave-guard";
import { Heading } from "#/components/ui/block";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { useStaffAccess } from "#/features/admin";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import {
  AI_PROVIDERS,
  assistAdminClient,
  providerName,
  useAssistInstance,
  useAssistInstanceChange,
} from "./ai-settings";

type DefaultName = "FIRST" | "ANTHROPIC" | "OPENAI" | "OPENAI_COMPATIBLE";

/**
 * `/admin/chat-ai`: which AI providers this server offers, with their keys,
 * models and addresses, and which one users get by default. Admin role
 * only. Saved keys are never shown again, only their last four characters.
 */
export function AiAdminScreen() {
  const { t } = useTranslation("chat");
  const access = useStaffAccess();
  const instance = useAssistInstance(access.admin);
  const setDefault = useAssistInstanceChange((provider: chat.AiProvider) =>
    assistAdminClient().setDefaultAssistProvider({ provider }),
  );
  const data = instance.data;

  return (
    <Page title={t("aiAdmin.title")} width="full">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        {!access.admin ? (
          <EmptyState emoji="🔐" title={t("aiAdmin.gate")} />
        ) : notRead(instance) || !data ? (
          <NotRead query={instance} namespace="chat" loading={<Skeleton className="h-96" />} />
        ) : (
          <>
            <p className="text-sm text-ink-soft">{t("aiAdmin.lead")}</p>
            <section className="rounded-2xl border-2 border-line bg-surface p-4">
              <SelectField<DefaultName>
                label={t("aiAdmin.defaultProvider")}
                hint={t("aiAdmin.effectiveDefault", {
                  name:
                    data.effectiveDefault === chat.AiProvider.UNSPECIFIED
                      ? t("aiAdmin.none")
                      : providerName(data.effectiveDefault, t),
                })}
                value={
                  data.defaultProvider === chat.AiProvider.UNSPECIFIED
                    ? "FIRST"
                    : (chat.AiProvider[data.defaultProvider] as DefaultName)
                }
                disabled={setDefault.isPending}
                onChange={(next) =>
                  setDefault.mutate(
                    next === "FIRST" ? chat.AiProvider.UNSPECIFIED : chat.AiProvider[next],
                    { onError: (error) => toast.error(errorMessage(error)) },
                  )
                }
                options={[
                  { value: "FIRST", label: t("aiAdmin.defaultFirst") },
                  ...AI_PROVIDERS.map((provider) => ({
                    value: chat.AiProvider[provider] as DefaultName,
                    label: providerName(provider, t),
                  })),
                ]}
              />
            </section>
            <UnsavedForms>
              {data.providers.map((config) => (
                <ProviderForm
                  key={`${config.provider}:${config.updatedAt?.seconds ?? "env"}`}
                  config={config}
                />
              ))}
            </UnsavedForms>
          </>
        )}
      </div>
    </Page>
  );
}

function ProviderForm({ config }: { config: chat.AssistProviderConfig }) {
  const { t } = useTranslation("chat");
  const compatible = config.provider === chat.AiProvider.OPENAI_COMPATIBLE;
  const save = useAssistInstanceChange(assistAdminClient().updateAssistProvider);
  const form = useAppForm({
    defaultValues: {
      enabled: config.enabled,
      model: config.model,
      baseUrl: config.baseUrl,
      newKey: "",
      clearKey: false,
      allowPrivateHost: config.allowPrivateHost,
    },
    onSubmit: async ({ value, formApi }) => {
      const apiKey = value.newKey.trim();
      try {
        await save.mutateAsync({
          provider: config.provider,
          enabled: value.enabled,
          model: value.model.trim(),
          baseUrl: value.baseUrl.trim(),
          apiKeyChange: apiKey
            ? chat.ApiKeyChange.SET
            : value.clearKey
              ? chat.ApiKeyChange.CLEAR
              : chat.ApiKeyChange.UNSPECIFIED,
          apiKey,
          allowPrivateHost: compatible && value.allowPrivateHost,
        });
      } catch (error) {
        return showRefusal(formApi, error, {
          MODEL_INVALID: "model",
          BASE_URL_INVALID: "baseUrl",
          BASE_URL_NOT_ALLOWED: "baseUrl",
          API_KEY_INVALID: "newKey",
        });
      }
      formApi.reset({ ...value, newKey: "", clearKey: false }, { keepDefaultValues: true });
    },
  });
  const enabled = useStore(form.store, (state) => state.values.enabled);
  useUnsavedForm(useStore(form.store, (state) => !state.isDefaultValue));
  const name = providerName(config.provider, t);

  return (
    <form.AppForm>
      <form.Form aria-label={name} className="rounded-2xl border-2 border-line bg-surface">
        <header className="flex flex-wrap items-center gap-2 border-b-2 border-line px-4 py-2">
          <Heading level={3} oneLine className="flex-1">
            {name}
          </Heading>
          {config.fromEnvironment && (
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold text-ink-soft">
              {t("aiAdmin.fromEnvironment")}
            </span>
          )}
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-black",
              config.ready ? "bg-lime text-[#17122b]" : "bg-surface-3 text-ink-soft",
            )}
          >
            {config.ready ? t("aiAdmin.ready") : t("aiAdmin.notReady")}
          </span>
        </header>
        <div className="flex flex-col gap-3 p-4">
          <form.AppField name="enabled">
            {(field) => (
              <field.Control>
                {(value: boolean, change) => (
                  <SwitchRow label={t("aiAdmin.enabled")} checked={value} onChange={change} />
                )}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField name="model" validators={{ onChange: aiModelRule(enabled) }}>
            {(field) => (
              <field.TextField
                namespace="chat"
                label={t("aiAdmin.model")}
                maxLength={AI_MODEL_MAX}
              />
            )}
          </form.AppField>
          <form.AppField
            name="baseUrl"
            validators={{ onChange: aiBaseUrlRule(compatible && enabled) }}
          >
            {(field) => (
              <field.TextField
                namespace="chat"
                label={t("aiAdmin.baseUrl")}
                hint={compatible ? "http://lmstudio.local:1234/v1" : t("aiAdmin.baseUrlHint")}
                inputMode="url"
                maxLength={AI_BASE_URL_MAX}
              />
            )}
          </form.AppField>
          <div className="flex flex-col gap-1.5">
            <p className="text-sm">
              <span className="font-bold">
                {compatible ? t("aiAdmin.apiKeyOptional") : t("aiAdmin.apiKey")}:{" "}
              </span>
              <span
                className="text-ink-soft"
                data-testid={`admin-key-${chat.AiProvider[config.provider]}`}
              >
                {config.apiKeySet
                  ? t("aiAdmin.keySet", { last4: config.apiKeyLast4 })
                  : t("aiAdmin.keyNone")}
              </span>
            </p>
            <form.AppField name="newKey" validators={{ onChange: newApiKeyRule }}>
              {(field) => (
                <field.TextField
                  namespace="chat"
                  type="password"
                  autoComplete="off"
                  maxLength={API_KEY_MAX}
                  aria-label={`${name}: ${t("aiAdmin.newKey")}`}
                  placeholder={t("aiAdmin.newKey")}
                />
              )}
            </form.AppField>
            {config.apiKeySet && (
              <form.Subscribe selector={(state) => state.values.newKey.trim() !== ""}>
                {(replaced) => (
                  <form.AppField name="clearKey">
                    {(field) => (
                      <label className="flex items-center gap-2 text-sm font-bold">
                        <input
                          type="checkbox"
                          checked={field.state.value}
                          disabled={replaced}
                          onChange={(event) => field.handleChange(event.target.checked)}
                        />
                        {t("aiAdmin.clearKey")}
                      </label>
                    )}
                  </form.AppField>
                )}
              </form.Subscribe>
            )}
          </div>
          {compatible && (
            <div className="rounded-2xl border-2 border-dashed border-line">
              <form.AppField name="allowPrivateHost">
                {(field) => (
                  <SwitchRow
                    label={
                      <span className="flex items-center gap-1.5">
                        <ShieldAlert className="size-4 text-danger" />
                        {t("aiAdmin.allowPrivate")}
                      </span>
                    }
                    hint={t("aiAdmin.allowPrivateHint")}
                    checked={field.state.value}
                    onChange={field.handleChange}
                  />
                )}
              </form.AppField>
            </div>
          )}
          <div className="flex justify-end">
            <form.SubmitButton size="sm">{t("aiAdmin.save")}</form.SubmitButton>
          </div>
        </div>
      </form.Form>
    </form.AppForm>
  );
}
