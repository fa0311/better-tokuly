import { useQuery, useQueryClient } from "@tanstack/react-query";
import { errorReason, identity } from "@tokuly/api";
import { typedCode } from "@tokuly/core/format";
import {
  currentPasswordRule,
  TOTP_FIELD_OF_REASON,
  totpCodeRule,
} from "@tokuly/core/session/rules";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Share, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { refuseFields, useAppForm } from "#/components/form";
import { NotRead, Page, Spinner } from "#/components/page";
import { SteadyText } from "#/components/steady-text";
import { FormError } from "#/components/text-field";
import { type Account, currentAccount } from "#/features/session/account";
import { useMe } from "#/features/session/store";
import { useHiddenFromCapture } from "#/platform/capture";
import { adoptTotp } from "./data";
import { securityKeys } from "./security-keys";

/**
 * Turning two-step verification on. On a phone there is nothing to scan: the
 * key opens in the authenticator app on the same phone (`otpauth://`), or is
 * typed in by hand. The recovery codes show once, right after.
 */
export function TotpSetupScreen() {
  const { t } = useTranslation(["settings", "mobile", "common"]);
  const me = useMe();
  const queryClient = useQueryClient();
  // The key and the recovery codes open the account: neither ends up in a screenshot or the app switcher.
  useHiddenFromCapture();
  // The whole setup belongs to the account that began it.
  const [account] = useState<Account | null>(currentAccount);
  const [refused, setRefused] = useState<string>();
  const [noApp, setNoApp] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);

  // Beginning creates the secret (valid for ten minutes); it is never silently replaced.
  const setup = useQuery({
    queryKey: ["identity", "totp-setup"],
    queryFn: () => {
      if (!account) throw new Error("signed out");
      return account.api.service(identity.AccountService).beginTotpSetup({});
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
    retry: false,
    // A setup that could not begin does so once the network is back, as the page says; one that
    // began keeps its key.
    refetchOnReconnect: (query) => query.state.data === undefined,
  });

  const form = useAppForm({
    defaultValues: { code: "", password: "" },
    onSubmit: async ({ value, formApi }) => {
      if (!account) return;
      setRefused(undefined);
      try {
        const { recoveryCodes: codes } = await account.api
          .service(identity.AccountService)
          .enableTotp({ code: value.code, currentPassword: value.password });
        await adoptTotp(account, true);
        void queryClient.invalidateQueries({ queryKey: securityKeys.events });
        // Nothing typed here is needed any more.
        formApi.reset();
        setRecoveryCodes(codes);
      } catch (error) {
        setRefused(refuseFields(formApi, error, TOTP_FIELD_OF_REASON, "settings"));
        // The key ran out (ten minutes): no code for it will ever do, so the setup starts over with a new one.
        if (errorReason(error) === "TOTP_SETUP_EXPIRED") {
          formApi.resetField("code");
          void setup.refetch();
        }
      }
    },
  });

  if (recoveryCodes) {
    const text = recoveryCodes.join("\n");
    return (
      <Page testID="totp-recovery">
        <Heading lead={t("settings:security.totp.recoveryLead")}>
          {t("settings:security.totp.recoveryTitle")}
        </Heading>
        <Text className="text-xs text-ink-soft">{t("mobile:totp.noCapture")}</Text>
        <View testID="recovery-codes" className="flex-row flex-wrap rounded-card bg-surface p-4">
          {recoveryCodes.map((recovery) => (
            <Text
              key={recovery}
              selectable
              className="w-1/2 py-1 text-center font-mono text-base font-bold tracking-wider text-ink"
            >
              {recovery}
            </Text>
          ))}
        </View>
        <Button
          variant="secondary"
          onPress={() =>
            void Share.share({
              message: `${t("settings:security.totp.recoveryFileHeader")}\n\n${text}\n`,
            })
          }
        >
          {t("mobile:totp.shareCodes")}
        </Button>
        <Button testID="totp-recovery-done" onPress={() => router.back()}>
          {t("settings:security.totp.recoveryDone")}
        </Button>
      </Page>
    );
  }

  return (
    <Page testID="totp-setup">
      <Text className="text-sm text-ink-soft">{t("settings:security.totp.setupLead")}</Text>
      {setup.isLoadingError ? (
        <NotRead query={setup} loading={null} namespace="settings" />
      ) : !setup.data ? (
        <Spinner />
      ) : (
        <>
          <View className="gap-3 rounded-card bg-surface p-4">
            <Text className="font-black text-ink">{t("mobile:totp.step1")}</Text>
            <Button
              testID="totp-open-app"
              variant="lime"
              onPress={() =>
                void Linking.openURL(setup.data.otpauthUrl).catch(() => setNoApp(true))
              }
            >
              {t("mobile:totp.openApp")}
            </Button>
            <SteadyText
              others={[t("mobile:totp.noApp"), t("mobile:totp.manual")]}
              className="text-xs text-ink-soft"
            >
              {noApp ? t("mobile:totp.noApp") : t("mobile:totp.manual")}
            </SteadyText>
            <Text
              testID="totp-secret"
              selectable
              className="rounded-control bg-surface-2 px-4 py-3 font-mono text-sm font-bold tracking-wider text-ink"
            >
              {setup.data.secret}
            </Text>
          </View>
          <View className="gap-3 rounded-card bg-surface p-4">
            <form.AppField name="code" validators={{ onChange: totpCodeRule }}>
              {(field) => (
                <field.TextField
                  kind="code"
                  namespace="settings"
                  input={typedCode}
                  testID="totp-code"
                  {...(me?.hasPassword ? { next: "password" } : { sends: true })}
                  label={t("settings:security.totp.step2")}
                  placeholder="123456"
                  hint={t("settings:security.totp.codeHint")}
                />
              )}
            </form.AppField>
            {/* Turning this on takes the password, so a session alone cannot lock the account. */}
            {me?.hasPassword && (
              <form.AppField name="password" validators={{ onChange: currentPasswordRule }}>
                {(field) => (
                  <field.TextField
                    kind="password"
                    reveals
                    namespace="settings"
                    testID="totp-password"
                    sends
                    label={t("settings:account.password.current")}
                  />
                )}
              </form.AppField>
            )}
            <FormError>{refused}</FormError>
            <form.AppForm>
              <form.SubmitButton testID="totp-confirm">
                {t("settings:security.totp.confirm")}
              </form.SubmitButton>
            </form.AppForm>
          </View>
        </>
      )}
    </Page>
  );
}
