import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { emoji as emojiApi } from "@tokuly/api";
import { EMOJI_CATEGORY_MAX, emojiCategoryRule } from "@tokuly/core/emoji/rules";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { FieldRow } from "#/components/ui/field";
import { changedFrom, savedWhole, sentFields, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { EmptyState, OneColumn, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { Sortable } from "#/components/ui/sortable";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { categoriesKey, emojiAdminClient, useAdminRefresh, useCategories } from "./shared";

/** Where the server's word about a category's name goes. */
const CATEGORY_FIELDS = { CATEGORY_NAME_INVALID: "name", CATEGORY_EXISTS: "name" } as const;

/** The categories of the picker: add, rename, drag into order, delete (moving their emoji elsewhere). */
export function Categories() {
  const { t } = useTranslation("emoji");
  const queryClient = useQueryClient();
  const refresh = useAdminRefresh();
  const categories = useCategories();
  const [renaming, setRenaming] = useState<string>();
  const [deleting, setDeleting] = useState<string>();

  const list = categories.data?.categories ?? [];
  // Every change answers with the whole list in its new order.
  const applied = async (next: emojiApi.Category[]) => {
    queryClient.setQueryData(
      categoriesKey,
      (current: emojiApi.ListCategoriesResponse | undefined) =>
        current ? { ...current, categories: next } : current,
    );
    await refresh();
  };
  const reload = () => queryClient.invalidateQueries({ queryKey: categoriesKey });
  const form = useAppForm({
    defaultValues: { name: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await emojiAdminClient().createCategory({ name: value.name.trim() });
        sentFields(formApi, value, ["name"]);
        toast.success(t("admin.categoryCreated"));
        await applied(response.categories);
      } catch (error) {
        showRefusal(formApi, error, CATEGORY_FIELDS, "emoji");
        void reload();
      }
    },
  });
  const reorder = useMutation({
    mutationFn: (names: string[]) => emojiAdminClient().reorderCategories({ names }),
    onMutate: (names) => {
      // The list keeps the dropped order while the server is asked.
      queryClient.setQueryData(
        categoriesKey,
        (current: emojiApi.ListCategoriesResponse | undefined) =>
          current
            ? {
                ...current,
                categories: names.flatMap((item) =>
                  current.categories.filter((entry) => entry.name === item),
                ),
              }
            : current,
      );
    },
    onSuccess: (response) => applied(response.categories),
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "emoji" }));
      void reload();
    },
  });
  return (
    <OneColumn>
      <form.AppForm>
        <form.Form>
          <FieldRow>
            <form.AppField name="name" validators={{ onChange: emojiCategoryRule() }}>
              {(field) => (
                <field.TextField
                  className="min-w-0 flex-1"
                  namespace="emoji"
                  label={t("admin.newCategory")}
                  maxLength={EMOJI_CATEGORY_MAX}
                />
              )}
            </form.AppField>
            <form.Subscribe selector={(state) => state.values.name.trim() === ""}>
              {(empty) => (
                <form.SubmitButton icon={<Plus className="size-4" />} disabled={empty}>
                  {t("admin.createCategory")}
                </form.SubmitButton>
              )}
            </form.Subscribe>
          </FieldRow>
        </form.Form>
      </form.AppForm>
      <p className="mt-1.5 px-1 text-xs text-ink-faint">{t("admin.categoryHint")}</p>

      <div className="mt-4 rounded-2xl border-2 border-line bg-surface p-2">
        {categories.isPending ? (
          <Skeleton className="h-32" />
        ) : list.length === 0 ? (
          <EmptyState
            emoji="🗂️"
            title={t("admin.categoriesEmpty")}
            body={t("admin.categoriesEmptyBody")}
          />
        ) : (
          <Sortable
            items={list}
            getKey={(entry) => entry.name}
            onReorder={(next) => reorder.mutate(next.map((entry) => entry.name))}
            className="flex flex-col gap-1"
          >
            {(entry, state) => (
              <div
                data-testid="category-row"
                className="flex items-center gap-2 rounded-xl bg-surface px-1 py-1.5"
              >
                <button
                  type="button"
                  {...state.grip}
                  aria-label={t("admin.moveCategory", { name: entry.name })}
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-faint hover:bg-surface-2"
                >
                  <GripVertical className="size-5" />
                </button>
                <span className="min-w-0 flex-1 truncate font-bold">{entry.name}</span>
                <span className="text-sm text-ink-faint">
                  {t("admin.categoryCount", { count: entry.emojiCount })}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("admin.renameCategory", { name: entry.name })}
                  onClick={() => setRenaming(entry.name)}
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-danger"
                  aria-label={t("admin.deleteCategory", { name: entry.name })}
                  onClick={() => setDeleting(entry.name)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            )}
          </Sortable>
        )}
      </div>
      {categories.data && categories.data.uncategorizedCount > 0 && (
        <p className="mt-2 px-1 text-sm text-ink-soft">
          {t("admin.uncategorizedCount", { count: categories.data.uncategorizedCount })}
        </p>
      )}

      {renaming !== undefined && (
        <RenameDialog
          name={renaming}
          onClose={() => setRenaming(undefined)}
          onChanged={applied}
          onRefused={reload}
        />
      )}
      {deleting !== undefined && (
        <DeleteDialog
          name={deleting}
          others={list.map((entry) => entry.name).filter((name) => name !== deleting)}
          onClose={() => setDeleting(undefined)}
          onChanged={applied}
          onRefused={reload}
        />
      )}
    </OneColumn>
  );
}

interface CategoryDialogProps {
  name: string;
  onClose(): void;
  /** With the whole list in its new order. */
  onChanged(categories: emojiApi.Category[]): Promise<void>;
  /** Someone else may have changed the list meanwhile. */
  onRefused(): Promise<void>;
}

function RenameDialog({ name, onClose, onChanged, onRefused }: CategoryDialogProps) {
  const { t } = useTranslation("emoji");
  const form = useAppForm({
    defaultValues: { name },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await emojiAdminClient().renameCategory({
          name: changedFrom(formApi, { name }).name.trim(),
          newName: value.name.trim(),
        });
        if (savedWhole(formApi, value)) onClose();
        toast.success(t("admin.categoryRenamed"));
        await onChanged(response.categories);
      } catch (error) {
        showRefusal(formApi, error, CATEGORY_FIELDS, "emoji");
        void onRefused();
      }
    },
  });
  const unchanged = useStore(form.store, (state) => state.values.name.trim() === name);
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={onClose}
        title={t("admin.renameCategory", { name })}
        submitLabel={t("admin.save")}
        submitProps={{ disabled: unchanged }}
      >
        <form.AppField name="name" validators={{ onChange: emojiCategoryRule() }}>
          {(field) => (
            <field.TextField
              namespace="emoji"
              label={t("admin.categoryName")}
              maxLength={EMOJI_CATEGORY_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

/** Deletes a category; its emoji go to another one, or to none. */
function DeleteDialog({
  name,
  others,
  onClose,
  onChanged,
  onRefused,
}: CategoryDialogProps & { others: string[] }) {
  const { t } = useTranslation("emoji");
  const form = useAppForm({
    defaultValues: { moveTo: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await emojiAdminClient().deleteCategory({ name, moveTo: value.moveTo });
        onClose();
        toast.success(t("admin.categoryDeleted"));
        await onChanged(response.categories);
      } catch (error) {
        showRefusal(formApi, error, {}, "emoji");
        void onRefused();
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={onClose}
        title={t("admin.deleteCategory", { name })}
        description={t("admin.deleteCategoryBody")}
        submitLabel={t("admin.delete")}
        danger
      >
        <form.AppField name="moveTo">
          {(field) => (
            <field.Control>
              {(moveTo: string, change) => (
                <SelectField
                  label={t("admin.moveTo")}
                  value={moveTo}
                  onChange={change}
                  options={[
                    { value: "", label: t("form.noCategory") },
                    ...others.map((other) => ({ value: other, label: other })),
                  ]}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
