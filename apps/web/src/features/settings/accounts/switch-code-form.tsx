import { SWITCH_CODE_FIELD_OF_REASON, totpOrRecoveryCodeRule } from "@tokuly/core/session/rules";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { useTranslation } from "#/lib/use-translation";

/** The code of an account's two-step verification, asked before this browser switches to it. */
export function SwitchCodeForm({
  inline,
  onCode,
}: {
  /** The field and the button side by side. */
  inline?: boolean;
  /** Switches with the code; rejects with what the server says. */
  onCode(code: string): Promise<unknown>;
}) {
  const { t } = useTranslation("accounts");
  const form = useAppForm({
    defaultValues: { code: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await onCode(value.code);
      } catch (error) {
        showRefusal(formApi, error, SWITCH_CODE_FIELD_OF_REASON, "accounts");
      }
    },
  });
  const fields = (
    <>
      <form.AppField name="code" validators={{ onChange: totpOrRecoveryCodeRule }}>
        {(field) => (
          <field.TextField
            className="flex-1"
            namespace="accounts"
            label={t("code")}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            required
          />
        )}
      </form.AppField>
      <form.SubmitButton block={!inline}>{t("codeSubmit")}</form.SubmitButton>
    </>
  );
  return (
    <form.AppForm>
      <form.Form className={inline ? "mt-2" : "flex flex-col gap-4"}>
        {inline ? <FieldRow>{fields}</FieldRow> : fields}
      </form.Form>
    </form.AppForm>
  );
}
