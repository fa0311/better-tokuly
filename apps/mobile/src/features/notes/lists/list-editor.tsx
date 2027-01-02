import { useStore } from "@tanstack/react-form";
import type { notes } from "@tokuly/api";
import { charCount, LIST_LIMITS } from "@tokuly/core/notes";
import { listDescriptionRule, listNameRule, NAMED_FIELD_OF_REASON } from "@tokuly/core/notes/rules";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { SentFields, savedWhole, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { useSaveList } from "./actions";

const NS = "notelists";

/**
 * Making a list (`list` absent) or changing one: its name, description and
 * whether it is public. A new list is opened right away by `onSaved`.
 */
export function ListEditor({
  list,
  onSaved,
  onClose,
}: {
  list?: notes.NoteList;
  onSaved(list: notes.NoteList): void;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const save = useSaveList(list, onSaved);
  const form = useAppForm({
    defaultValues: {
      name: list?.name ?? "",
      description: list?.description ?? "",
      public: list?.public ?? false,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        if (!(await save.mutateAsync(value))) return;
        if (!list || savedWhole(formApi, value)) onClose();
      } catch (error) {
        showRefusal(formApi, error, NAMED_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const { name, description } = useStore(form.store, (state) => state.values);
  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="list-editor">
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
        footer={
          <form.AppForm>
            <form.UnsentFields />
            <form.SubmitButton testID="list-save" block>
              {list ? t("editor.save") : t("editor.create")}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <Text className="text-center text-base font-black text-ink">
          {list ? t("editor.editTitle") : t("editor.createTitle")}
        </Text>
        <SentFields sending={submitting}>
          <form.AppField name="name" validators={{ onChange: listNameRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="list-name"
                label={t("editor.name")}
                placeholder={t("editor.namePlaceholder")}
                maxLength={LIST_LIMITS.name * 2}
                hint={`${charCount(name.trim())}/${LIST_LIMITS.name}`}
              />
            )}
          </form.AppField>
          <form.AppField name="description" validators={{ onChange: listDescriptionRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="list-description"
                label={t("editor.description")}
                placeholder={t("editor.descriptionPlaceholder")}
                multiline
                hint={`${charCount(description.trim())}/${LIST_LIMITS.description}`}
              />
            )}
          </form.AppField>
          <Section onSheet>
            <form.AppField name="public">
              {(field) => (
                <field.Control>
                  {(on: boolean, change) => (
                    <SwitchRow
                      testID="list-public"
                      label={t("editor.public")}
                      hint={t("editor.publicHint")}
                      value={on}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          </Section>
        </SentFields>
      </FormScrollView>
    </Sheet>
  );
}
