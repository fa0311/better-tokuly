import {
  ACTION_REASON_MAX,
  actionReasonRule,
  STAFF_NOTE_MAX,
  staffNoteRule,
} from "@tokuly/core/admin/rules";
import type { ReactNode } from "react";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { useTranslation } from "#/lib/use-translation";

export interface ActionTexts {
  /** Shown to the affected user. */
  reason: string;
  /** Internal, for the logs. */
  note: string;
}

/** Where the server's word about an action's texts goes. */
export const ACTION_FIELDS = {
  REASON_REQUIRED: "reason",
  REASON_TOO_LONG: "reason",
  NOTE_INVALID: "note",
} as const;

/**
 * The confirmation step of a staff action: says what is about to happen and collects the reason for
 * the user and the internal note the API takes for it. An action with more to choose has a form of
 * its own with these two fields.
 */
export function ActionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  danger,
  requireReason = false,
  noteLabel,
  onConfirm,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  /** Ask for the text shown to the user; the action cannot be confirmed without it. */
  requireReason?: boolean;
  noteLabel?: string;
  /** Rejects when the server refuses it: the dialog stays and says why. */
  onConfirm(texts: ActionTexts): Promise<unknown>;
}) {
  const { t } = useTranslation("admin");
  const form = useAppForm({
    defaultValues: { reason: "", note: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await onConfirm({ reason: value.reason.trim(), note: value.note.trim() });
      } catch (error) {
        showRefusal(formApi, error, ACTION_FIELDS, "admin");
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        description={description}
        submitLabel={confirmLabel}
        danger={danger}
      >
        {requireReason && (
          <form.AppField name="reason" validators={{ onChange: actionReasonRule() }}>
            {(field) => (
              <field.TextArea
                namespace="admin"
                label={t("common.reason")}
                hint={t("common.reasonHint")}
                maxLength={ACTION_REASON_MAX}
              />
            )}
          </form.AppField>
        )}
        <form.AppField name="note" validators={{ onChange: staffNoteRule() }}>
          {(field) => (
            <field.TextArea
              namespace="admin"
              label={noteLabel ?? t("common.note")}
              hint={t("common.noteHint")}
              maxLength={STAFF_NOTE_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
