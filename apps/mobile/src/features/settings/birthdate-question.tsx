import { useQueryClient } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { todayYmd } from "@tokuly/core/plans";
import { birthdateRule } from "@tokuly/core/session/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { BirthdateField } from "#/components/birthdate-field";
import { Button } from "#/components/button";
import { FormError } from "#/components/text-field";
import { api } from "#/lib/api";
import { refusal, ruleProblem } from "#/lib/field-error";
import { deviceZone } from "#/platform/device";
import { settingsKeys } from "./data";

/** The first answer: the form of the question (`BirthdateGate`), and of the page while none was given. */
export function BirthdateQuestion({ onLater }: { onLater?: () => void }) {
  const { t } = useTranslation("settings");
  const query = useQueryClient();
  const [birthdate, setBirthdate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ field?: "birthdate"; message: string } | null>(null);

  async function submit() {
    const problem = ruleProblem(birthdateRule(todayYmd(deviceZone())), birthdate);
    if (problem) return setError({ field: "birthdate", message: problem });
    const account = api();
    setBusy(true);
    setError(null);
    try {
      const response = await account.service(identity.AccountService).setBirthdate({ birthdate });
      if (response.settings) query.setQueryData(settingsKeys.settings, response.settings);
      void query.invalidateQueries({ queryKey: settingsKeys.birthdate });
      if (response.me) account.session.updateMe(response.me);
      // Under 13: the next token is one that reaches only what such an account may.
      if (response.me?.tooYoung) await account.session.refresh();
    } catch (e) {
      setError(refusal<"birthdate">(e, { BIRTHDATE_INVALID: "birthdate" }));
      setBusy(false);
    }
  }

  return (
    <>
      <BirthdateField
        testID="birthdate-input"
        label={t("birthdate.label")}
        hint={t("birthdate.hint")}
        error={error?.field && error.message}
        value={birthdate}
        onChange={(value) => {
          setBirthdate(value);
          setError(null);
        }}
      />
      <FormError testID="birthdate-problem">{error?.field ? undefined : error?.message}</FormError>
      <Button testID="birthdate-submit" size="lg" block loading={busy} onPress={submit}>
        {t("birthdate.submit")}
      </Button>
      {onLater && (
        <>
          <Button testID="birthdate-later" variant="ghost" block disabled={busy} onPress={onLater}>
            {t("birthdate.later")}
          </Button>
          <Text className="text-center text-xs text-ink-soft">{t("birthdate.laterHint")}</Text>
        </>
      )}
    </>
  );
}
