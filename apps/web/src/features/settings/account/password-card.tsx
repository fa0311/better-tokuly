import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { accountOwner } from "@tokuly/core/session/password-strength";
import {
  changePasswordRule,
  currentPasswordRule,
  PASSWORD_FIELD_OF_REASON,
} from "@tokuly/core/session/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { toast } from "sonner";
import { useLeaveGuard } from "#/components/leave-guard";
import { NewPasswordHint } from "#/components/new-password-hint";
import { refuseFields, useAppForm } from "#/components/ui/form";
import { accountClient } from "#/lib/api";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { keys, refreshMe } from "../data";
import { Group } from "../shell/settings-page";
import { FormPasswordField } from "./password-field";

/** Changes the password, or sets the first one for an account that only has passkeys. */
export function PasswordCard({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  const hadPassword = me.hasPassword;

  const form = useAppForm({
    defaultValues: { current: "", next: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await accountClient().changePassword({
          currentPassword: hadPassword ? value.current : "",
          newPassword: value.next,
        });
        formApi.reset();
        say(
          SETTINGS_ANSWERS,
          hadPassword ? "account.password.changed" : "account.password.created",
        );
        // The server signed every other device out.
        void queryClient.invalidateQueries({ queryKey: keys.sessions });
        await refreshMe().catch(() => {});
      } catch (failure) {
        const text = refuseFields(formApi, failure, PASSWORD_FIELD_OF_REASON, "settings");
        if (text) toast.error(text);
      }
    },
  });

  // The current one may come from a password manager, unasked.
  const guard = useLeaveGuard(useStore(form.store, (state) => state.values.next !== ""));
  return (
    <Group
      title={t("account.password.title")}
      lead={hadPassword ? t("account.password.lead") : t("account.password.leadNone")}
    >
      <form.AppForm>
        <form.Form className="flex flex-col gap-4">
          {/* Lets password managers file the new password under the right account. */}
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={me.user?.handle ?? ""}
            readOnly
            hidden
          />
          {hadPassword && (
            <form.AppField name="current" validators={{ onChange: currentPasswordRule }}>
              {() => (
                <FormPasswordField
                  namespace="settings"
                  label={t("account.password.current")}
                  autoComplete="current-password"
                />
              )}
            </form.AppField>
          )}
          <form.AppField name="next" validators={{ onChange: changePasswordRule }}>
            {() => (
              <FormPasswordField
                namespace="settings"
                label={t("account.password.new")}
                hint={<NewPasswordHint owner={accountOwner(me)} />}
                autoComplete="new-password"
              />
            )}
          </form.AppField>
          <form.SubmitButton className="self-end">
            {hadPassword ? t("account.password.submit") : t("account.password.submitNone")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>
      {guard.question}
    </Group>
  );
}
