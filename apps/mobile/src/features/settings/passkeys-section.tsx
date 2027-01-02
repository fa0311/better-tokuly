import { useIsFetching, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { identity, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { currentPasswordRule } from "@tokuly/core/session/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import * as WebBrowser from "expo-web-browser";
import { KeyRound, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { Held, HeldBack, useHeld } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { NotRead, Section, Spinner } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Row } from "#/components/row";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { authCapabilitiesQuery } from "#/features/session/auth-capabilities";
import { usePasskeysHere } from "#/features/session/passkeys";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { useOnAppActive } from "#/lib/app-state";
import { WEB_URL } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { deviceModel } from "#/platform/device";
import { makePasskey } from "#/platform/passkeys";
import { refreshMe } from "./data";
import { securityKeys } from "./security-keys";
import { IconTile } from "./setting-icon";

/** Passkeys of the account, as the web's card: list, add one for this phone, remove. */
export function PasskeysSection() {
  const { t, i18n } = useTranslation(["settings", "mobile"]);
  const { colors } = useTheme();
  const query = useQueryClient();
  const where = usePasskeysHere();
  const [adding, setAdding] = useState(false);
  const passkeys = useQuery({
    queryKey: securityKeys.passkeys,
    queryFn: () => api().service(identity.AccountService).listPasskeys({}),
  });
  const asking = useIsFetching({ queryKey: authCapabilitiesQuery.queryKey }) > 0;
  // What failed is read again, by a press or because the network is back: how tall the card becomes is unknown
  // once more, so what is under it waits and is never pushed. The failure stays in sight, with its button.
  useHeld({
    isLoading: (passkeys.isLoadingError && passkeys.isFetching) || (where === "unread" && asking),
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
      say(SETTINGS_ANSWERS, "security.passkeys.removed");
      changed();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });
  const reading = (
    <Held>
      <Spinner />
    </Held>
  );
  const date = (at: identity.Passkey["createdAt"]) => formatDate(i18n.language, toDate(at), "date");

  return (
    <Section
      title={t("settings:security.passkeys.title")}
      lead={t("settings:security.passkeys.lead")}
    >
      {/* Where one can be added says how tall the part under the list is, so nothing is shown before both. */}
      {where === undefined ? (
        reading
      ) : !passkeys.data ? (
        <NotRead query={passkeys} namespace="settings" compact loading={reading} />
      ) : passkeys.data.passkeys.length === 0 ? (
        <Text className="px-4 pt-3 text-sm text-ink-soft">
          {t("settings:security.passkeys.empty")}
        </Text>
      ) : (
        passkeys.data.passkeys.map((passkey) => (
          <Row
            key={passkey.id}
            testID="passkey"
            leading={<IconTile icon={KeyRound} tint="sun" />}
            title={passkey.name}
            note={
              passkey.lastUsedAt
                ? t("settings:security.passkeys.addedAndUsed", {
                    added: date(passkey.createdAt),
                    used: date(passkey.lastUsedAt),
                  })
                : t("settings:security.passkeys.added", { added: date(passkey.createdAt) })
            }
          >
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
                  send: () => remove.mutateAsync(passkey.id),
                })
              }
            />
          </Row>
        ))
      )}
      {where !== undefined && (
        <HeldBack className="gap-2 p-4">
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
                disabled={where === "unread"}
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
        </HeldBack>
      )}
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
            if (made.why === "exists") say(SETTINGS_ANSWERS, "errors:PASSKEY_EXISTS");
            else if (made.why === "expired") say(SETTINGS_ANSWERS, "errors:PASSKEY_EXPIRED");
            else if (made.why === "noPlace") say(SETTINGS_ANSWERS, "mobile:passkeys.noPlace");
            else if (made.why === "failed") say(SETTINGS_ANSWERS, "errors:PASSKEY_INVALID");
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
        say(SETTINGS_ANSWERS, "security.passkeys.addedToast");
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
        <FormScrollView
          contentContainerClassName="gap-4 px-2 pb-2"
          footer={
            <form.SubmitButton testID="passkey-create">
              {t("settings:security.passkeys.create")}
            </form.SubmitButton>
          }
        >
          <View className="gap-1">
            <Heading lead={t("settings:security.passkeys.addLead")}>
              {t("settings:security.passkeys.addTitle")}
            </Heading>
          </View>
          <form.AppField name="name">
            {(field) => (
              <field.TextField
                testID="passkey-name"
                {...(me?.hasPassword ? { next: "password" } : { sends: true })}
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
                  kind="password"
                  reveals
                  namespace="settings"
                  testID="passkey-password"
                  sends
                  label={t("settings:account.password.current")}
                />
              )}
            </form.AppField>
          )}
        </FormScrollView>
      </form.AppForm>
    </Sheet>
  );
}
