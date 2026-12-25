import { useQueryClient } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { todayYmd } from "@tokuly/core/plans";
import { BIRTHDATE_FIELD_OF_REASON, birthdateRule } from "@tokuly/core/session/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Button } from "#/components/button";
import { reasonOf, refuseFields, useAppForm, useSubmitting } from "#/components/form";
import { FormError } from "#/components/text-field";
import { api } from "#/lib/api";
import { deviceZone } from "#/platform/device";
import { settingsKeys } from "./data";

/** The first answer: the form of the question (`BirthdateGate`), and of the page while none was given. */
export function BirthdateQuestion({ onLater }: { onLater?: () => void }) {
  const { t } = useTranslation("settings");
  const query = useQueryClient();
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { birthdate: "" },
    onSubmit: async ({ value: { birthdate }, formApi }) => {
      const account = api();
      setRefused(undefined);
      try {
        const response = await account.service(identity.AccountService).setBirthdate({ birthdate });
        if (response.settings) query.setQueryData(settingsKeys.settings, response.settings);
        void query.invalidateQueries({ queryKey: settingsKeys.birthdate });
        if (response.me) account.session.updateMe(response.me);
        // Under the minimum age: the next token is one that reaches only what such an account may.
        if (response.me?.tooYoung) await account.session.refresh();
      } catch (error) {
        setRefused(refuseFields(formApi, error, BIRTHDATE_FIELD_OF_REASON, "settings"));
      }
    },
  });
  const { submitting } = useSubmitting(form);

  return (
    <>
      <form.AppField
        name="birthdate"
        validators={{
          onChange: ({ value }) => reasonOf(birthdateRule(todayYmd(deviceZone())), value),
        }}
      >
        {(field) => (
          <field.Birthdate
            namespace="settings"
            testID="birthdate-input"
            label={t("birthdate.label")}
            hint={t("birthdate.hint")}
          />
        )}
      </form.AppField>
      <FormError testID="birthdate-problem">{refused}</FormError>
      <form.AppForm>
        <form.SubmitButton testID="birthdate-submit" size="lg" block>
          {t("birthdate.submit")}
        </form.SubmitButton>
      </form.AppForm>
      {onLater && (
        <>
          <Button
            testID="birthdate-later"
            variant="ghost"
            block
            disabled={submitting}
            onPress={onLater}
          >
            {t("birthdate.later")}
          </Button>
          <Text className="text-center text-xs text-ink-soft">{t("birthdate.laterHint")}</Text>
        </>
      )}
    </>
  );
}
