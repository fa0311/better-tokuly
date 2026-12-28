import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import {
  COLLECTION_FIELD_OF_REASON,
  COLLECTION_NAME_MAX,
  collectionNameRule,
} from "@tokuly/core/engagement/rules";
import { BookmarkX, Check, FolderPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import {
  bookmarkClient,
  engagementKeys,
  refreshBookmarks,
  useBookmark,
  useCollectionsFor,
  useEngagement,
} from "./api";

/** A collection's name as people see it: the default one is called "saved" by the server and gets a localized name. */
export function useCollectionName(): (
  collection: Pick<engagement.Collection, "name" | "isDefault">,
) => string {
  const { t } = useTranslation("engagement");
  return (collection) =>
    collection.isDefault ? t("bookmarks.defaultCollection") : collection.name;
}

/**
 * Which of the viewer's collections hold a subject: tick to add it, untick
 * to take it out, create a new collection on the spot, or stop saving it
 * altogether.
 */
export function CollectionChooser({ subject, onClose }: { subject: Subject; onClose(): void }) {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const collections = useCollectionsFor(subject, true);
  // Unread is quiet: the collections say what is saved; this only offers to take it out of all of them.
  const { data: state } = useEngagement(subject);
  const bookmark = useBookmark(subject);
  const [busyId, setBusyId] = useState<string>();
  const reread = () =>
    queryClient.invalidateQueries({ queryKey: engagementKeys.collectionsFor(subject) });

  const toggle = async (collection: engagement.Collection) => {
    setBusyId(collection.id);
    if (collection.containsSubject) await bookmark.remove(collection.id);
    else await bookmark.save(collection.id);
    await reread();
    setBusyId(undefined);
  };

  const form = useAppForm({
    defaultValues: { name: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const created = await bookmarkClient().createCollection({ name: value.name.trim() });
        if (created.collection) await bookmark.save(created.collection.id);
        formApi.reset();
        await Promise.all([reread(), refreshBookmarks(queryClient)]);
      } catch (error) {
        showRefusal(formApi, error, COLLECTION_FIELD_OF_REASON, "engagement");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.name.trim() !== "");

  const stopSaving = async () => {
    if ((await bookmark.remove()) === false) {
      toast(t("bookmarks.removed"));
      onClose();
    }
  };

  const named = collections.data?.filter((collection) => !collection.isDefault) ?? [];
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("bookmarks.chooserTitle")}
      description={t("bookmarks.chooserLead")}
      footer={
        <>
          {state?.bookmarked && (
            <Button
              variant="ghost"
              className="mr-auto text-danger"
              icon={<BookmarkX className="size-4" />}
              onClick={stopSaving}
            >
              {t("bookmarks.remove")}
            </Button>
          )}
          <Button onClick={onClose}>{t("bookmarks.done")}</Button>
        </>
      }
    >
      {notRead(collections) ? (
        <NotRead
          query={collections}
          loading={
            <div className="flex flex-col gap-2">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          }
        />
      ) : (
        <ul className="flex flex-col gap-1">
          {named.length === 0 && (
            <li className="px-1 pb-2 text-sm text-ink-soft">{t("bookmarks.noCollections")}</li>
          )}
          {named.map((collection) => (
            <li key={collection.id}>
              {/* biome-ignore lint/a11y/useSemanticElements: a row with a name and a count that is ticked as a whole, not a bare checkbox. */}
              <button
                type="button"
                role="checkbox"
                aria-checked={collection.containsSubject}
                disabled={busyId !== undefined}
                onClick={() => void toggle(collection)}
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-surface-2 disabled:opacity-60"
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-lg border-2",
                    collection.containsSubject
                      ? "border-ink bg-lime text-[#17122b]"
                      : "border-line",
                  )}
                >
                  {collection.containsSubject && <Check className="size-4" strokeWidth={3.5} />}
                </span>
                <span className="min-w-0 flex-1 truncate font-bold">{collection.name}</span>
                <span className="text-sm font-bold text-ink-faint tabular-nums">
                  {collection.itemCount}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <form.AppForm>
        <form.Form className="mt-3">
          <FieldRow className="flex items-center gap-2">
            <form.AppField name="name" validators={{ onChange: collectionNameRule }}>
              {(field) => (
                <field.TextField
                  className="min-w-0 flex-1"
                  namespace="engagement"
                  maxLength={COLLECTION_NAME_MAX}
                  placeholder={t("bookmarks.newCollection")}
                  aria-label={t("bookmarks.newCollection")}
                />
              )}
            </form.AppField>
            <form.SubmitButton
              variant="secondary"
              icon={<FolderPlus className="size-4" />}
              disabled={!typed}
            >
              {t("bookmarks.create")}
            </form.SubmitButton>
          </FieldRow>
        </form.Form>
      </form.AppForm>
    </Dialog>
  );
}
