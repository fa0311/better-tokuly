import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { BIRTHDATE_FIELD_OF_REASON, birthdateRule } from "@tokuly/core/session/rules";
import { Button } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { accountToday } from "#/lib/account-time";
import { accountClient, api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { adoptMe, keys } from "../data";

/** The first answer: the form of the question (`BirthdateScreen`), and of the page while none was given. */
export function BirthdateQuestion({ onLater }: { onLater?: () => void }) {
  const { t } = useTranslation("settings");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { birthdate: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await accountClient().setBirthdate({ birthdate: value.birthdate });
        if (response.settings) queryClient.setQueryData(keys.settings, response.settings);
        void queryClient.invalidateQueries({ queryKey: keys.birthdate });
        adoptMe(response.me);
        // Under the minimum age: the next token is one that reaches only what such an account may.
        if (response.me?.tooYoung) await api().session.refresh();
      } catch (error) {
        showRefusal(formApi, error, BIRTHDATE_FIELD_OF_REASON);
      }
    },
  });
  const busy = useStore(form.store, (state) => state.isSubmitting);

  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-4">
        <form.AppField name="birthdate" validators={{ onChange: birthdateRule(accountToday()) }}>
          {(field) => (
            <field.TextField
              label={t("birthdate.label")}
              hint={t("birthdate.hint")}
              type="date"
              autoComplete="bday"
              required
            />
          )}
        </form.AppField>
        <form.SubmitButton size="lg" block>
          {t("birthdate.submit")}
        </form.SubmitButton>
        {onLater && (
          <>
            <Button variant="ghost" block onClick={onLater} disabled={busy}>
              {t("birthdate.later")}
            </Button>
            <p className="text-center text-xs text-ink-soft">{t("birthdate.laterHint")}</p>
          </>
        )}
      </form.Form>
    </form.AppForm>
  );
}
