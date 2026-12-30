import { useStore } from "@tanstack/react-form";
import { type ReactNode, useEffect, useEffectEvent, useId } from "react";
import { useTranslation } from "#/lib/use-translation";
import { Button, type ButtonProps } from "./button";
import { Dialog, type DialogProps } from "./dialog";
import { Form, SubmitButton, useFormContext } from "./form";

/**
 * A form in a dialog: its fields (`children`), and under them, always in view, the way out and the
 * submit button. It goes inside `form.AppForm`. Every opening starts from the form's
 * `defaultValues`, or from what is kept of its drafts (`startsFrom`); while it is being sent nothing closes it, and the
 * caller closes it when the server has taken it.
 *
 *   <form.AppForm>
 *     <FormDialog open={open} onOpenChange={setOpen} title={…} submitLabel={…}>
 *       <form.AppField name="name" validators={{ onChange: nameRule }}>…</form.AppField>
 *     </FormDialog>
 *   </form.AppForm>
 */
export function FormDialog({
  submitLabel,
  submitProps,
  instead,
  cancelLabel,
  danger,
  aside,
  startsFrom,
  formClassName = "flex flex-col gap-4",
  children,
  ...dialog
}: Omit<DialogProps, "footer" | "dismissible"> & {
  submitLabel: ReactNode;
  submitProps?: Omit<ButtonProps, "type" | "loading" | "variant" | "children" | "name" | "value">;
  /** In the submit button's place while there is something to do first (buying the coins it takes). */
  instead?: ReactNode;
  /** Instead of キャンセル, where the way out has a better name; false where closing it is enough. */
  cancelLabel?: string | false;
  /** Styles the submit button as destructive. */
  danger?: boolean;
  /** Another way to end it (deleting what is edited), away from the two buttons. */
  aside?: ReactNode;
  /** What each opening starts from instead of the form's `defaultValues`, where some of it is a draft (`useDraft`). */
  startsFrom?(): object;
  formClassName?: string;
}) {
  const { t } = useTranslation("common");
  const id = useId();
  const form = useFormContext();
  const sending = useStore(form.store, (state) => state.isSubmitting);
  const { open, onOpenChange } = dialog;
  const begin = useEffectEvent(() =>
    form.reset(startsFrom?.() as never, { keepDefaultValues: true }),
  );
  useEffect(() => {
    if (open) begin();
  }, [open, form]);
  return (
    <Dialog
      {...dialog}
      dismissible={!sending}
      footer={
        <>
          {aside && <div className="mr-auto">{aside}</div>}
          {cancelLabel !== false && (
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={sending}>
              {cancelLabel ?? t("actions.cancel")}
            </Button>
          )}
          {instead || (
            <SubmitButton {...submitProps} form={id} variant={danger ? "danger" : "primary"}>
              {submitLabel}
            </SubmitButton>
          )}
        </>
      }
    >
      <Form id={id} className={formClassName}>
        {children}
      </Form>
    </Dialog>
  );
}
