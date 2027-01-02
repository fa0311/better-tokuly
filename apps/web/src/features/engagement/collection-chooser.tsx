import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import type { engagement } from "@tokuly/api";
import {
  collectionsToChoose,
  holdsEverything,
  isFavorites,
  putsOnMap,
  type Subject,
} from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import {
  COLLECTION_FIELD_OF_REASON,
  COLLECTION_NAME_MAX,
  collectionNameRule,
} from "@tokuly/core/engagement/rules";
import { BookmarkX, Check, FolderPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { StackedAnswers } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { sentFields, showRefusal, useAppForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { PlainButton } from "#/components/ui/plain-button";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import {
  bookmarkClient,
  engagementKeys,
  refreshBookmarks,
  useBookmark,
  useCollectionsFor,
  useEngagement,
} from "./api";

/** A collection's name as people see it: the two that everybody has get a localized one. */
export function useCollectionName(): (
  collection: Pick<engagement.Collection, "name" | "kind">,
) => string {
  const { t } = useTranslation("engagement");
  return (collection) => {
    if (holdsEverything(collection)) return t("bookmarks.defaultCollection");
    return isFavorites(collection) ? t("bookmarks.favorites") : collection.name;
  };
}

/**
 * Which of the viewer's collections hold a subject: tick to add it, untick
 * to take it out, create a new collection on the spot, or stop saving it
 * altogether.
 */
export function CollectionChooser({ subject, onClose }: { subject: Subject; onClose(): void }) {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const collectionName = useCollectionName();
  const collections = useCollectionsFor(subject);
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
        sentFields(formApi, value, ["name"]);
        await Promise.all([reread(), refreshBookmarks(queryClient)]);
      } catch (error) {
        showRefusal(formApi, error, COLLECTION_FIELD_OF_REASON, "engagement");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.name.trim() !== "");

  const stopSaving = async () => {
    if ((await bookmark.remove()) === false) {
      say(ENGAGEMENT_ANSWERS, "bookmarks.removed");
      onClose();
    }
  };

  const saved = state?.bookmarked ?? false;
  const choices = collectionsToChoose(collections.data ?? [], subject);
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      // As tall whatever is in it: the list that arrives moves nothing.
      className="h-[70dvh] sm:h-[32rem]"
      title={t("bookmarks.chooserTitle")}
      description={t("bookmarks.chooserLead")}
      footer={
        <StackedAnswers>
          <Button block onClick={onClose}>
            {t("bookmarks.done")}
          </Button>
          {/* Has its room before anything is saved: the first tick moves nothing. */}
          <div inert={!saved} className={cn(!saved && "invisible")}>
            <Button
              variant="ghost"
              block
              className="text-danger"
              icon={<BookmarkX className="size-4" />}
              onClick={stopSaving}
            >
              {t("bookmarks.remove")}
            </Button>
          </div>
        </StackedAnswers>
      }
    >
      <div className="fills-down">
        {notRead(collections) ? (
          <NotRead
            query={collections}
            namespace="engagement"
            compact
            // How many there are is not known, and a new one is written right under them.
            loading={
              <Held>
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-12" />
                  <Skeleton className="h-12" />
                </div>
              </Held>
            }
          />
        ) : (
          <ul className="flex flex-col gap-1">
            {choices.length === 0 && (
              <li className="px-1 pb-2 text-sm text-ink-soft">{t("bookmarks.noCollections")}</li>
            )}
            {choices.map((collection) => (
              <li key={collection.id}>
                {/* Drawn by hand: a collection to tick, one box each. */}
                <PlainButton
                  role="checkbox"
                  aria-checked={collection.containsSubject}
                  sending={busyId !== undefined}
                  onClick={() => void toggle(collection)}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-surface-2 aria-disabled:opacity-60"
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-lg border-2",
                      collection.containsSubject
                        ? "border-ink bg-lime text-[#17122b]"
                        : "border-ink-faint",
                    )}
                  >
                    {collection.containsSubject && <Check className="size-4" strokeWidth={3.5} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{collectionName(collection)}</span>
                    {putsOnMap(collection, subject) && (
                      <span className="block text-sm text-ink-soft">
                        {t("bookmarks.favoritesHint")}
                      </span>
                    )}
                  </span>
                  <span className="text-sm font-bold text-ink-faint tabular-nums">
                    {collection.itemCount}
                  </span>
                </PlainButton>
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
      </div>
    </Dialog>
  );
}
