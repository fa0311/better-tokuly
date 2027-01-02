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
import { useTranslation } from "react-i18next";
import { ConfirmDialog } from "#/components/confirm";
import {
  isUnsaved,
  savedWhole,
  showRefusal,
  submitForm,
  useAppForm,
  useSubmitting,
} from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";
import { bookmarkClient, refreshBookmarks } from "./bookmarks";

/**
 * The name, the description and the audience of a collection, as the web's: makes one, or changes
 * `collection`, as the account that asked.
 */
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
        const answer = await asAccount<{ collection?: engagement.Collection }>(() =>
          collection
            ? bookmarkClient().updateCollection({
                collectionId: collection.id,
                name: named ? name : undefined,
                ...fields,
              })
            : bookmarkClient().createCollection({ name, ...fields }),
        );
        if (!answer) return;
        await refreshBookmarks(queryClient);
        say(ENGAGEMENT_ANSWERS, collection ? "bookmarks.changed" : "bookmarks.created");
        if (answer.collection) onSaved?.(answer.collection);
        if (!collection || savedWhole(formApi, value)) onClose();
      } catch (error) {
        showRefusal(formApi, error, COLLECTION_FIELD_OF_REASON, "engagement");
      }
    },
  });
  const { submitting, blocked } = useSubmitting(form);
  const unchanged = useStore(form.store, () => collection !== undefined && !isUnsaved(form));
  return (
    <ConfirmDialog
      testID="collection-form"
      open
      onOpenChange={(open) => !open && onClose()}
      title={collection ? t("bookmarks.editTitle") : t("bookmarks.createTitle")}
      confirmLabel={collection ? t("bookmarks.saveChanges") : t("bookmarks.create")}
      confirmDisabled={blocked || unchanged}
      loading={submitting}
      onConfirm={() => void submitForm(form)}
    >
      {named && (
        <form.AppField name="name" validators={{ onChange: collectionNameRule }}>
          {(field) => (
            <field.TextField
              namespace="engagement"
              testID="collection-name-input"
              label={t("bookmarks.collectionName")}
              placeholder={t("bookmarks.collectionNamePlaceholder")}
              maxLength={COLLECTION_NAME_MAX}
              autoFocus
            />
          )}
        </form.AppField>
      )}
      <form.AppField name="description" validators={{ onChange: collectionDescriptionRule }}>
        {(field) => (
          <field.TextField
            namespace="engagement"
            testID="collection-description-input"
            label={t("bookmarks.description")}
            placeholder={t("bookmarks.descriptionPlaceholder")}
            maxLength={COLLECTION_DESCRIPTION_MAX}
            multiline
          />
        )}
      </form.AppField>
      <Section onSheet>
        <form.AppField name="public">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <SwitchRow
                  testID="collection-public"
                  label={t("bookmarks.publicLabel")}
                  hint={t("bookmarks.publicHint")}
                  value={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </Section>
    </ConfirmDialog>
  );
}
