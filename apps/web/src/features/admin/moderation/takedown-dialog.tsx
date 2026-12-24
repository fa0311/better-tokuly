import { useQueryClient } from "@tanstack/react-query";
import { common } from "@tokuly/api";
import {
  ACTION_REASON_MAX,
  actionReasonRule,
  STAFF_NOTE_MAX,
  staffNoteRule,
  subjectIdRule,
} from "@tokuly/core/admin/rules";
import { toast } from "sonner";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient } from "../api";
import { SUBJECT_TYPES } from "../filter-values";
import { subjectTypeKey } from "../labels";
import { ACTION_FIELDS } from "../ui/action-dialog";
import { FilterSelect } from "../ui/filters";

/** Accounts are suspended, not taken down, so they are not offered here. */
const REMOVABLE_TYPES = SUBJECT_TYPES.filter(
  (type) => type !== common.SubjectType.USER && type !== common.SubjectType.BIRTHDATE_REQUEST,
);

/**
 * Takes a piece of content down by reference, without a report: the tool for
 * something staff found themselves or were told about elsewhere.
 */
export function TakedownDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("admin");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      type: common.SubjectType.NOTE as common.SubjectType,
      id: "",
      reason: "",
      note: "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await moderationClient().takedownContent({
          subject: { type: value.type, id: value.id.trim() },
          reason: value.reason.trim(),
          note: value.note.trim(),
        });
        toast.success(
          t(
            response.resolvedCase ? "moderation.takedown.doneWithCase" : "moderation.takedown.done",
          ),
        );
        onOpenChange(false);
        void queryClient.invalidateQueries({ queryKey: ["admin"] });
      } catch (error) {
        showRefusal(
          formApi,
          error,
          { ...ACTION_FIELDS, SUBJECT_INVALID: "id", SUBJECT_NOT_FOUND: "id" },
          "admin",
        );
      }
    },
  });

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("moderation.takedown.title")}
        description={t("moderation.takedown.description")}
        submitLabel={t("moderation.takedown.confirm")}
        danger
      >
        <form.AppField name="type">
          {(field) => (
            <field.Control>
              {(value: common.SubjectType, change) => (
                <FilterSelect
                  label={t("moderation.takedown.type")}
                  value={String(value)}
                  onChange={(next) => change(Number(next) as common.SubjectType)}
                  options={REMOVABLE_TYPES.map((option) => ({
                    value: String(option),
                    label: t(subjectTypeKey(option)),
                  }))}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        <form.AppField name="id" validators={{ onChange: subjectIdRule }}>
          {(field) => (
            <field.TextField
              namespace="admin"
              label={t("moderation.takedown.id")}
              hint={t("moderation.takedown.idHint")}
              autoCapitalize="none"
              spellCheck={false}
            />
          )}
        </form.AppField>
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
        <form.AppField name="note" validators={{ onChange: staffNoteRule() }}>
          {(field) => (
            <field.TextArea
              namespace="admin"
              label={t("common.note")}
              hint={t("common.noteHint")}
              maxLength={STAFF_NOTE_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
