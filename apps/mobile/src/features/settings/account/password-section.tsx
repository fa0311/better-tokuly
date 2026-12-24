import { useMutation, useQueryClient } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { accountOwner } from "@tokuly/core/session/password-strength";
import { changePasswordRule, currentPasswordRule } from "@tokuly/core/session/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { Section } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { NewPasswordField } from "#/features/session/new-password-field";
import { refusal, ruleProblem } from "#/lib/field-error";
import { refreshMe } from "../data";
import { securityKeys } from "../security-keys";

/** Which field a refusal of the server belongs under. */
const FIELD_OF_REASON = {
  INVALID_CREDENTIALS: "current",
  PASSWORD_TOO_SHORT: "next",
  PASSWORD_TOO_LONG: "next",
  PASSWORD_TOO_WEAK: "next",
} as const;

/** Changes the password, or sets the first one for an account that only has passkeys. */
export function PasswordSection({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const query = useQueryClient();
  const hadPassword = me.hasPassword;
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState<{ field?: string; message: string } | null>(null);
  const save = useMutation({
    mutationFn: () =>
      asAccount(async (account) => {
        await account.api
          .service(identity.AccountService)
          .changePassword({ currentPassword: hadPassword ? current : "", newPassword: next });
        await refreshMe(account);
        return true;
      }),
    onSuccess: (done) => {
      if (!done) return;
      setCurrent("");
      setNext("");
      setError(null);
      // The server signed every other device out.
      void query.invalidateQueries({ queryKey: securityKeys.sessions });
      toast.success(hadPassword ? t("account.password.changed") : t("account.password.created"));
    },
    onError: (failure) => setError(refusal(failure, FIELD_OF_REASON)),
  });
  const nextProblem = next === "" ? undefined : ruleProblem(changePasswordRule, next);
  const ready =
    next !== "" && !nextProblem && (!hadPassword || !ruleProblem(currentPasswordRule, current));
  const under = (field: string) => (error?.field === field ? error.message : undefined);
  return (
    <Section
      title={t("account.password.title")}
      lead={hadPassword ? t("account.password.lead") : t("account.password.leadNone")}
    >
      <View className="gap-4 p-4">
        {hadPassword && (
          <TextField
            testID="account-password-current"
            label={t("account.password.current")}
            value={current}
            onChangeText={setCurrent}
            error={under("current")}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
          />
        )}
        <NewPasswordField
          testID="account-password-new"
          label={t("account.password.new")}
          owner={accountOwner(me)}
          value={next}
          onChangeText={setNext}
          error={nextProblem ?? under("next")}
        />
        <Button
          testID="account-password-submit"
          loading={save.isPending}
          disabled={!ready}
          onPress={() => {
            setError(null);
            save.mutate();
          }}
        >
          {hadPassword ? t("account.password.submit") : t("account.password.submitNone")}
        </Button>
      </View>
    </Section>
  );
}
