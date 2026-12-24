import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { notes } from "@tokuly/api";
import {
  CLIP_DESCRIPTION_MAX,
  CLIP_NAME_MAX,
  clipDescriptionRule,
  clipNameRule,
  NAMED_FIELD_OF_REASON,
} from "@tokuly/core/notes/rules";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";
import { clipClient, storeClip } from "./clips-api";

/** Name, description and audience of a clip: creates one, or edits `clip`. */
export function ClipForm({
  clip,
  onSaved,
  onCancel,
}: {
  clip?: notes.Clip;
  onSaved(clip: notes.Clip): void;
  onCancel?(): void;
}) {
  const { t } = useTranslation("clips");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      name: clip?.name ?? "",
      description: clip?.description ?? "",
      public: clip?.public ?? false,
    },
    onSubmit: async ({ value, formApi }) => {
      const fields = {
        name: value.name.trim(),
        description: value.description.trim(),
        public: value.public,
      };
      try {
        const response = clip
          ? await clipClient().updateClip({ clipId: clip.id, ...fields })
          : await clipClient().createClip(fields);
        const saved = response.clip!;
        storeClip(queryClient, saved);
        toast.success(t(clip ? "form.saved" : "form.created"));
        onSaved(saved);
      } catch (error) {
        showRefusal(formApi, error, NAMED_FIELD_OF_REASON, "clips");
      }
    },
  });
  const sending = useStore(form.store, (state) => state.isSubmitting);
  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-4">
        <form.AppField name="name" validators={{ onChange: clipNameRule }}>
          {(field) => (
            <field.TextField
              namespace="clips"
              label={t("form.name")}
              placeholder={t("form.namePlaceholder")}
              maxLength={CLIP_NAME_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: clipDescriptionRule }}>
          {(field) => (
            <field.TextArea
              namespace="clips"
              label={t("form.description")}
              placeholder={t("form.descriptionPlaceholder")}
              maxLength={CLIP_DESCRIPTION_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="public">
          {(field) => (
            <field.Control>
              {(checked: boolean, change) => (
                <SwitchRow
                  label={t("publicLabel")}
                  hint={t("publicHint")}
                  checked={checked}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        <div className="flex justify-end gap-2">
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel} disabled={sending}>
              {t("form.cancel")}
            </Button>
          )}
          <form.SubmitButton>{t(clip ? "form.save" : "form.create")}</form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  );
}
