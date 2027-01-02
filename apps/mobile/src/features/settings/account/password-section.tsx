import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { accountOwner } from "@tokuly/core/session/password-strength";
import {
  changePasswordRule,
  currentPasswordRule,
  PASSWORD_FIELD_OF_REASON,
} from "@tokuly/core/session/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Section } from "#/components/page";
import { asAccount } from "#/features/session/as-account";
import { NewPasswordField } from "#/features/session/new-password-field";
import { say } from "#/lib/say";
import { refreshMe } from "../data";
import { securityKeys } from "../security-keys";

/** Changes the password, or sets the first one for an account that only has passkeys. */
export function PasswordSection({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const query = useQueryClient();
  const hadPassword = me.hasPassword;
  const save = useMutation({
    mutationFn: (value: { current: string; next: string }) =>
      asAccount(async (account) => {
        await account.api.service(identity.AccountService).changePassword({
          currentPassword: hadPassword ? value.current : "",
          newPassword: value.next,
        });
        await refreshMe(account);
        return true;
      }),
    onSuccess: (done) => {
      if (!done) return;
      form.reset();
      // The server signed every other device out.
      void query.invalidateQueries({ queryKey: securityKeys.sessions });
      say(SETTINGS_ANSWERS, hadPassword ? "account.password.changed" : "account.password.created");
    },
  });
  const form = useAppForm({
    defaultValues: { current: "", next: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(value);
      } catch (failure) {
        showRefusal(formApi, failure, PASSWORD_FIELD_OF_REASON, "settings");
      }
    },
  });
  // The current one may come from a password manager, unasked.
  useUnsavedGuard(useStore(form.store, (state) => state.values.next !== ""));
  return (
    <Section
      title={t("account.password.title")}
      lead={hadPassword ? t("account.password.lead") : t("account.password.leadNone")}
    >
      <form.AppForm>
        <View className="gap-4 p-4">
          {hadPassword && (
            <form.AppField name="current" validators={{ onChange: currentPasswordRule }}>
              {(field) => (
                <field.TextField
                  kind="password"
                  reveals
                  namespace="settings"
                  testID="account-password-current"
                  next="next"
                  label={t("account.password.current")}
                />
              )}
            </form.AppField>
          )}
          <form.AppField name="next" validators={{ onChange: changePasswordRule }}>
            {() => (
              <NewPasswordField
                reveals
                namespace="settings"
                testID="account-password-new"
                sends
                label={t("account.password.new")}
                owner={accountOwner(me)}
              />
            )}
          </form.AppField>
          <form.SubmitButton testID="account-password-submit">
            {hadPassword ? t("account.password.submit") : t("account.password.submitNone")}
          </form.SubmitButton>
        </View>
      </form.AppForm>
    </Section>
  );
}
