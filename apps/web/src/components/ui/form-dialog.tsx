import { useStore } from "@tanstack/react-form";
import { Trash2 } from "lucide-react";
import { type ReactNode, useEffect, useEffectEvent, useId } from "react";
import { useTranslation } from "#/lib/use-translation";
import { Button, type ButtonProps } from "./button";
import { StackedAnswers } from "./confirm";
import { Dialog, type DialogProps } from "./dialog";
import { Form, opensAgain, SubmitButton, useFormContext } from "./form";

/** What ends a form besides sending it. */
interface AnotherEnd {
  label: string;
  onClick(): void;
  loading?: boolean;
  /** It takes away what is edited, and is drawn as every other button that does. */
  removes?: boolean;
}

/**
 * A form in a dialog: its fields (`children`), and under them, always in view, the way out and the
 * submit button. It goes inside `form.AppForm`. Every opening starts from the form's
 * `defaultValues`, or from what is kept of its drafts (`startsFrom`); while it is being sent nothing closes it, and the
 * caller closes it when the server has taken it (a change: all of it, `savedWhole`).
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
  /** Another way to end it (deleting what is edited): the answers stand one under the other then. */
  aside?: AnotherEnd | false | null;
  /** What each opening starts from instead of the form's `defaultValues`, where some of it is a draft (`useDraft`). */
  startsFrom?(): object;
  formClassName?: string;
}) {
  const { t } = useTranslation("common");
  const id = useId();
  const form = useFormContext();
  const sending = useStore(form.store, (state) => state.isSubmitting);
  const { open, onOpenChange } = dialog;
  const begin = useEffectEvent(() => {
    opensAgain(form);
    form.reset(startsFrom?.() as never, { keepDefaultValues: true });
  });
  useEffect(() => {
    if (open) begin();
  }, [open, form]);
  const block = Boolean(aside);
  const leave = cancelLabel !== false && (
    <Button variant="ghost" block={block} onClick={() => onOpenChange(false)} disabled={sending}>
      {cancelLabel ?? t("actions.cancel")}
    </Button>
  );
  const send = instead || (
    <SubmitButton {...submitProps} form={id} block={block} variant={danger ? "danger" : "primary"}>
      {submitLabel}
    </SubmitButton>
  );
  return (
    <Dialog
      {...dialog}
      dismissible={!sending}
      footer={
        aside ? (
          <StackedAnswers>
            {send}
            <Button
              variant="ghost"
              block
              className={aside.removes ? "text-danger" : undefined}
              icon={aside.removes && <Trash2 className="size-4" />}
              onClick={aside.onClick}
              loading={aside.loading}
              disabled={sending}
            >
              {aside.label}
            </Button>
            {leave}
          </StackedAnswers>
        ) : (
          <>
            {leave}
            {send}
          </>
        )
      }
    >
      <Form id={id} className={formClassName}>
        {children}
      </Form>
    </Dialog>
  );
}
