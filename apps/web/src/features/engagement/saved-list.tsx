import { type engagement, toDate } from "@tokuly/api";
import { SAVED_KINDS, type SavedKind, type Subject } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { formatDate } from "@tokuly/core/format";
import { BookmarkX, FolderPlus } from "lucide-react";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useBookmark, useBookmarks } from "./api";
import { openCollectionChooser } from "./collection-chooser-host";
import { SubjectCard } from "./subject-card";

export function SavedSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-28" />
      ))}
    </div>
  );
}

/** What a collection holds (`""` = everything saved), of every kind or of one. */
export function SavedList({
  collectionId,
  kind,
  onKindChange,
  mine,
}: {
  collectionId: string;
  kind: SavedKind | undefined;
  onKindChange(kind: SavedKind | undefined): void;
  /** The viewer's own: they file what is in it, and take it out. */
  mine: boolean;
}) {
  const { t } = useTranslation("engagement");
  return (
    <>
      <ChoiceChips<SavedKind | "all">
        rail
        className="mb-4"
        label={t("bookmarks.kinds")}
        value={kind ?? "all"}
        onChange={(next) => onKindChange(next === "all" ? undefined : next)}
        options={[
          { value: "all", label: t("bookmarks.everyKind") },
          ...SAVED_KINDS.map((each) => ({ value: each, label: t(`subjects.${each}`) })),
        ]}
      />
      <Rows key={`${collectionId}:${kind}`} collectionId={collectionId} kind={kind} mine={mine} />
    </>
  );
}

function Rows({
  collectionId,
  kind,
  mine,
}: {
  collectionId: string;
  kind: SavedKind | undefined;
  mine: boolean;
}) {
  const { t } = useTranslation("engagement");
  const query = useBookmarks(collectionId, kind);
  const bookmarks = query.data?.pages.flatMap((page) => page.bookmarks) ?? [];

  if (notRead(query))
    return (
      <NotRead
        query={query}
        namespace="engagement"
        loading={
          <Held>
            <SavedSkeleton />
          </Held>
        }
      />
    );
  if (bookmarks.length === 0) {
    if (kind) return <EmptyState emoji="🔖" title={t("bookmarks.emptyKind")} />;
    if (!collectionId) return <Nothing of="bookmarks" />;
    return (
      <EmptyState
        emoji="🗂️"
        title={t("bookmarks.emptyCollection")}
        body={mine ? t("bookmarks.emptyCollectionBody") : undefined}
      />
    );
  }
  return (
    <ul className="flex flex-col gap-4">
      {bookmarks.map(
        (bookmark) =>
          bookmark.subject?.subject && (
            <Row
              key={`${bookmark.subject.subject.type}:${bookmark.subject.subject.id}`}
              bookmark={bookmark}
              collectionId={collectionId}
              mine={mine}
            />
          ),
      )}
      <LoadMore query={query} showEnd />
    </ul>
  );
}

function Row({
  bookmark,
  collectionId,
  mine,
}: {
  bookmark: engagement.Bookmark;
  collectionId: string;
  mine: boolean;
}) {
  const { t, i18n } = useTranslation("engagement");
  const preview = bookmark.subject!;
  const subject: Subject = { type: preview.subject!.type, id: preview.subject!.id };
  const actions = useBookmark(subject);
  const savedAt = toDate(bookmark.savedAt);
  const remove = async () => {
    if ((await actions.remove(collectionId)) !== undefined)
      say(
        ENGAGEMENT_ANSWERS,
        collectionId ? "bookmarks.removedFromCollection" : "bookmarks.removed",
      );
  };

  return (
    <li data-testid="bookmark">
      <SubjectCard preview={preview} />
      {mine && (
        <div className="mt-1.5 flex items-center gap-1 px-1 text-xs font-bold whitespace-nowrap text-ink-faint">
          {savedAt && (
            <span className="truncate">
              {t("bookmarks.savedOn", {
                date: formatDate(i18n.language, savedAt, "day"),
              })}
            </span>
          )}
          <span className="flex-1" />
          {preview.available && (
            <button
              type="button"
              onClick={() => openCollectionChooser(subject)}
              className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 hover:bg-surface-2 hover:text-ink"
            >
              <FolderPlus className="size-4" />
              {t("bookmarks.file")}
            </button>
          )}
          <button
            type="button"
            onClick={() => void remove()}
            className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 hover:bg-surface-2 hover:text-danger"
          >
            <BookmarkX className="size-4" />
            {collectionId ? t("bookmarks.takeOut") : t("bookmarks.unsave")}
          </button>
        </div>
      )}
    </li>
  );
}
