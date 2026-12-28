import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { identity, toDate } from "@tokuly/api";
import { currentPasswordRule } from "@tokuly/core/session/rules";
import * as WebBrowser from "expo-web-browser";
import { Fingerprint, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { NotRead, Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useAuthCapabilities } from "#/features/session/auth-capabilities";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { useOnAppActive } from "#/lib/app-state";
import { BUILT_FOR_THIS_SERVER, WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { deviceModel, osKind, platform } from "#/platform/device";
import { makePasskey, makesPasskeys } from "#/platform/passkeys";
import { refreshMe } from "./data";
import { securityKeys } from "./security-keys";

/**
 * Where a passkey can be made: here, in the browser when the phone would not let this app near the
 * server's passkeys, or nowhere (`none`, a server without them). Undefined until that is known.
 */
function useWhereMade(): "app" | "browser" | "none" | undefined {
  const capabilities = useAuthCapabilities();
  const build = useQuery({
    queryKey: securityKeys.makesPasskeys,
    queryFn: makesPasskeys,
    staleTime: Number.POSITIVE_INFINITY,
  });
  if (!capabilities || build.data === undefined) return undefined;
  if (!capabilities.passkeysAvailable) return "none";
  const named = capabilities.passkeyAppPlatforms.includes(platform);
  // iOS fixes the servers whose passkeys an app may use when the app is built.
  const provable = osKind === "android" || BUILT_FOR_THIS_SERVER;
  return build.data && named && provable ? "app" : "browser";
}

/** Passkeys of the account, as the web's card: list, add one for this phone, remove. */
export function PasskeysSection() {
  const { t, i18n } = useTranslation(["settings", "mobile"]);
  const { colors } = useTheme();
  const query = useQueryClient();
  const where = useWhereMade();
  const [adding, setAdding] = useState(false);
  const passkeys = useQuery({
    queryKey: securityKeys.passkeys,
    queryFn: () => api().service(identity.AccountService).listPasskeys({}),
  });
  // One may have been made in the browser meanwhile.
  useOnAppActive(() => void passkeys.refetch(), where === "browser");
  const changed = () => {
    void query.invalidateQueries({ queryKey: securityKeys.passkeys });
    void query.invalidateQueries({ queryKey: securityKeys.events });
  };
  const remove = useMutation({
    mutationFn: (passkeyId: string) =>
      asAccount(async (account) => {
        await account.api.service(identity.AccountService).deletePasskey({ passkeyId });
        void refreshMe(account);
        return true;
      }),
    onSuccess: (done) => {
      if (!done) return;
      toast.success(t("settings:security.passkeys.removed"));
      changed();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });
  const date = (at: identity.Passkey["createdAt"]) =>
    toDate(at)?.toLocaleDateString(i18n.language, { dateStyle: "medium" });

  return (
    <Section
      title={t("settings:security.passkeys.title")}
      lead={t("settings:security.passkeys.lead")}
    >
      {!passkeys.data ? (
        <NotRead query={passkeys} namespace="settings" compact />
      ) : passkeys.data.passkeys.length === 0 ? (
        <Text className="px-4 pt-3 text-sm text-ink-soft">
          {t("settings:security.passkeys.empty")}
        </Text>
      ) : (
        passkeys.data.passkeys.map((passkey) => (
          <View
            key={passkey.id}
            testID="passkey"
            className="flex-row items-center gap-3 border-b border-line px-4 py-3"
          >
            <Fingerprint size={20} color={colors.ink} />
            <View className="min-w-0 flex-1">
              <Text numberOfLines={1} className="font-bold text-ink">
                {passkey.name}
              </Text>
              <Text className="text-xs text-ink-soft">
                {passkey.lastUsedAt
                  ? t("settings:security.passkeys.addedAndUsed", {
                      added: date(passkey.createdAt),
                      used: date(passkey.lastUsedAt),
                    })
                  : t("settings:security.passkeys.added", { added: date(passkey.createdAt) })}
              </Text>
            </View>
            <IconButton
              testID={`passkey-remove-${passkey.id}`}
              label={t("settings:security.passkeys.remove", { name: passkey.name })}
              icon={<Trash2 size={18} color={colors["ink-soft"]} />}
              disabled={remove.isPending}
              onPress={() =>
                void confirm({
                  title: t("settings:security.passkeys.removeTitle", { name: passkey.name }),
                  description: t("settings:security.passkeys.removeBody"),
                  confirmLabel: t("settings:security.passkeys.removeConfirm"),
                  danger: true,
                  onConfirm: () => remove.mutate(passkey.id),
                })
              }
            />
          </View>
        ))
      )}
      <View className="gap-2 p-4">
        {where === "none" ? (
          <Text className="text-sm text-ink-soft">
            {t("settings:security.passkeys.unavailable")}
          </Text>
        ) : (
          <>
            {where === "browser" && (
              <Text className="text-sm text-ink-soft">{t("mobile:passkeys.browserLead")}</Text>
            )}
            <Button
              testID="passkey-add"
              size="sm"
              variant="secondary"
              disabled={!where}
              onPress={() =>
                where === "app"
                  ? setAdding(true)
                  : void WebBrowser.openBrowserAsync(`${WEB_URL}/settings/security`)
              }
            >
              {where === "browser"
                ? t("mobile:passkeys.browser")
                : t("settings:security.passkeys.add")}
            </Button>
          </>
        )}
      </View>
      {adding && <AddPasskey onClose={() => setAdding(false)} onAdded={changed} />}
    </Section>
  );
}

function AddPasskey({ onClose, onAdded }: { onClose(): void; onAdded(): void }) {
  const { t } = useTranslation(["settings", "mobile", "errors"]);
  const me = useMe();
  const form = useAppForm({
    // A new way to sign in takes the password, not just this session.
    defaultValues: {
      name: deviceModel ?? t("settings:security.passkeys.defaultName"),
      password: "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const done = await asAccount(async (account) => {
          const auth = account.api.service(identity.AuthService);
          const begun = await auth.beginPasskeyRegistration({
            name: value.name.trim(),
            currentPassword: value.password,
          });
          const made = await makePasskey(begun.optionsJson);
          if ("why" in made) {
            if (made.why === "exists") toast.error(t("errors:PASSKEY_EXISTS"));
            else if (made.why === "expired") toast.error(t("errors:PASSKEY_EXPIRED"));
            else if (made.why === "noPlace") toast.error(t("mobile:passkeys.noPlace"));
            else if (made.why === "failed") toast.error(t("errors:PASSKEY_INVALID"));
            return false;
          }
          await auth.finishPasskeyRegistration({
            challengeId: begun.challengeId,
            credentialJson: made.credentialJson,
          });
          void refreshMe(account);
          return true;
        });
        if (!done) return;
        toast.success(t("settings:security.passkeys.addedToast"));
        onAdded();
        onClose();
      } catch (error) {
        showRefusal(formApi, error, { INVALID_CREDENTIALS: "password" }, "settings");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="passkey-sheet">
      <form.AppForm>
        <FormScrollView contentContainerClassName="gap-4 px-2 pb-2">
          <View className="gap-1">
            <Text className="text-lg font-black text-ink">
              {t("settings:security.passkeys.addTitle")}
            </Text>
            <Text className="text-sm text-ink-soft">{t("settings:security.passkeys.addLead")}</Text>
          </View>
          <form.AppField name="name">
            {(field) => (
              <field.TextField
                testID="passkey-name"
                label={t("settings:security.passkeys.name")}
                hint={t("settings:security.passkeys.nameHint")}
                maxLength={60}
                autoComplete="off"
              />
            )}
          </form.AppField>
          {me?.hasPassword && (
            <form.AppField name="password" validators={{ onChange: currentPasswordRule }}>
              {(field) => (
                <field.TextField
                  namespace="settings"
                  testID="passkey-password"
                  label={t("settings:account.password.current")}
                  secureTextEntry
                  autoComplete="current-password"
                />
              )}
            </form.AppField>
          )}
          <form.SubmitButton testID="passkey-create">
            {t("settings:security.passkeys.create")}
          </form.SubmitButton>
        </FormScrollView>
      </form.AppForm>
    </Sheet>
  );
}
