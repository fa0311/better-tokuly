import { SWITCH_CODE_FIELD_OF_REASON, totpOrRecoveryCodeRule } from "@tokuly/core/session/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Heading } from "#/components/block";
import { refuseFields, useAppForm } from "#/components/form";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";

/** Asks for the second factor of the account a switch goes to. */
export function CodePrompt({
  handle,
  onCode,
  onCancel,
}: {
  handle: string | null;
  /** Switches with the code; rejects with what the server says. */
  onCode(code: string): Promise<unknown>;
  onCancel(): void;
}) {
  const { t } = useTranslation("accounts");
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { code: "" },
    onSubmit: async ({ value, formApi }) => {
      setRefused(undefined);
      try {
        await onCode(value.code.trim());
      } catch (error) {
        setRefused(refuseFields(formApi, error, SWITCH_CODE_FIELD_OF_REASON, "accounts"));
      }
    },
  });
  const close = () => {
    form.reset();
    setRefused(undefined);
    onCancel();
  };
  return (
    <Sheet visible={handle !== null} onClose={close} testID="switch-code-sheet">
      <FormScrollView
        contentContainerClassName="gap-4 px-3 pt-1 pb-4"
        footer={
          <form.AppForm>
            <form.SubmitButton testID="switch-code-submit" block>
              {t("codeSubmit")}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <Heading lead={t("codeLead")}>{t("codeTitle", { handle: handle ?? "" })}</Heading>
        <form.AppField name="code" validators={{ onChange: totpOrRecoveryCodeRule }}>
          {(field) => (
            <field.TextField
              passing
              namespace="accounts"
              testID="switch-code"
              label={t("code")}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoFocus
            />
          )}
        </form.AppField>
        <FormError testID="switch-code-problem">{refused}</FormError>
      </FormScrollView>
    </Sheet>
  );
}
