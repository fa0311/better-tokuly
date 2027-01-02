import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { notes } from "@tokuly/api";
import { charCount, listKeys } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { listDescriptionRule, listNameRule, NAMED_FIELD_OF_REASON } from "@tokuly/core/notes/rules";
import { savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SwitchRow } from "#/components/ui/switch";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { LIST_LIMITS, listClient, resetListTimeline, storeList } from "./lists-api";

export const LISTS_NS = { namespace: "notelists" };

/**
 * Creating a list (`list` absent) or changing one: name, description and
 * whether it is public. A new list opens right away.
 */
export function ListEditor({
  open,
  onOpenChange,
  list,
  onMade,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  list?: notes.NoteList;
  /** What a new list was made for; its own page opens when left out. */
  onMade?(list: notes.NoteList): void;
}) {
  const { t } = useTranslation("notelists");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const form = useAppForm({
    defaultValues: {
      name: list?.name ?? "",
      description: list?.description ?? "",
      public: list?.public ?? false,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { list: saved } = list
          ? await listClient().updateList({ listId: list.id, ...value })
          : await listClient().createList(value);
        storeList(queryClient, saved);
        await queryClient.invalidateQueries({ queryKey: listKeys.all });
        // Going public can drop members; the timeline follows.
        if (list && list.public !== saved?.public) await resetListTimeline(queryClient, list.id);
        say(NOTES_ANSWERS, list ? "notelists:toast.listSaved" : "notelists:toast.listCreated");
        if (!list || savedWhole(formApi, value)) onOpenChange(false);
        if (list || !saved) return;
        if (onMade) onMade(saved);
        else void navigate({ to: "/notes/lists/$listId", params: { listId: saved.id } });
      } catch (error) {
        showRefusal(formApi, error, NAMED_FIELD_OF_REASON, LISTS_NS.namespace);
      }
    },
  });
  const { name, description } = useStore(form.store, (state) => state.values);
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={list ? t("editor.editTitle") : t("editor.createTitle")}
        cancelLabel={false}
        submitLabel={list ? t("editor.save") : t("editor.create")}
        submitProps={{ block: true }}
      >
        <form.UnsentFields />
        <form.AppField name="name" validators={{ onChange: listNameRule }}>
          {(field) => (
            <field.TextField
              namespace={LISTS_NS.namespace}
              label={t("editor.name")}
              placeholder={t("editor.namePlaceholder")}
              maxLength={LIST_LIMITS.name * 2}
              hint={`${charCount(name.trim())}/${LIST_LIMITS.name}`}
              autoFocus
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: listDescriptionRule }}>
          {(field) => (
            <field.TextArea
              namespace={LISTS_NS.namespace}
              label={t("editor.description")}
              placeholder={t("editor.descriptionPlaceholder")}
              rows={3}
              hint={`${charCount(description.trim())}/${LIST_LIMITS.description}`}
            />
          )}
        </form.AppField>
        <form.AppField name="public">
          {(field) => (
            <field.Control>
              {(checked: boolean, change) => (
                <SwitchRow
                  label={t("editor.public")}
                  hint={t("editor.publicHint")}
                  checked={checked}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
