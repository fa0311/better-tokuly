import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import { isFavorites } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import {
  COLLECTION_DESCRIPTION_MAX,
  COLLECTION_FIELD_OF_REASON,
  COLLECTION_NAME_MAX,
  collectionDescriptionRule,
  collectionNameRule,
} from "@tokuly/core/engagement/rules";
import { isUnsaved, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SwitchRow } from "#/components/ui/switch";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { bookmarkClient, refreshBookmarks } from "./api";

/** The name, the description and the audience of a collection: makes one, or changes `collection`. */
export function CollectionDialog({
  collection,
  onClose,
  onSaved,
}: {
  collection?: engagement.Collection;
  onClose(): void;
  onSaved?(collection: engagement.Collection): void;
}) {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  // お気に入り is called that for everybody.
  const named = !collection || !isFavorites(collection);
  const form = useAppForm({
    defaultValues: {
      name: collection?.name ?? "",
      description: collection?.description ?? "",
      public: collection?.public ?? false,
    },
    onSubmit: async ({ value, formApi }) => {
      const name = value.name.trim();
      const fields = { description: value.description.trim(), public: value.public };
      try {
        const { collection: saved } = collection
          ? await bookmarkClient().updateCollection({
              collectionId: collection.id,
              name: named ? name : undefined,
              ...fields,
            })
          : await bookmarkClient().createCollection({ name, ...fields });
        await refreshBookmarks(queryClient);
        say(ENGAGEMENT_ANSWERS, collection ? "bookmarks.changed" : "bookmarks.created");
        if (saved) onSaved?.(saved);
        if (!collection || savedWhole(formApi, value)) onClose();
      } catch (error) {
        showRefusal(formApi, error, COLLECTION_FIELD_OF_REASON, "engagement");
      }
    },
  });
  const unchanged = useStore(form.store, () => collection !== undefined && !isUnsaved(form));

  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={collection ? t("bookmarks.editTitle") : t("bookmarks.createTitle")}
        cancelLabel={t("bookmarks.cancel")}
        submitLabel={collection ? t("bookmarks.saveChanges") : t("bookmarks.create")}
        submitProps={{ disabled: unchanged }}
      >
        <div className="flex flex-col gap-4">
          {named && (
            <form.AppField name="name" validators={{ onChange: collectionNameRule }}>
              {(field) => (
                <field.TextField
                  namespace="engagement"
                  label={t("bookmarks.collectionName")}
                  maxLength={COLLECTION_NAME_MAX}
                  placeholder={t("bookmarks.collectionNamePlaceholder")}
                  autoFocus
                />
              )}
            </form.AppField>
          )}
          <form.AppField name="description" validators={{ onChange: collectionDescriptionRule }}>
            {(field) => (
              <field.TextArea
                namespace="engagement"
                label={t("bookmarks.description")}
                placeholder={t("bookmarks.descriptionPlaceholder")}
                maxLength={COLLECTION_DESCRIPTION_MAX}
              />
            )}
          </form.AppField>
          <form.AppField name="public">
            {(field) => (
              <field.Control>
                {(checked: boolean, change) => (
                  <SwitchRow
                    label={t("bookmarks.publicLabel")}
                    hint={t("bookmarks.publicHint")}
                    checked={checked}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
        </div>
      </FormDialog>
    </form.AppForm>
  );
}
