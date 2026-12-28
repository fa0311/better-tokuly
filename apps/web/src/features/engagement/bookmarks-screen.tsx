import { useQueryClient } from "@tanstack/react-query";
import { engagement, toDate } from "@tokuly/api";
import { holdsEverything, readReaction, type Subject } from "@tokuly/core/engagement";
import { Undo2 } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { Gone } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { engagementKeys, useCollections, useMyReactions, useUnreact } from "./api";
import type { BookmarksSearch, BookmarksTab } from "./bookmarks-search";
import { useCollectionName } from "./collection-chooser";
import { CollectionDialog } from "./collection-form";
import { CollectionHeader } from "./collection-header";
import { ReactionEmoji } from "./reaction-emoji";
import { SavedList, SavedSkeleton } from "./saved-list";
import { SubjectCard } from "./subject-card";

/**
 * Everything the viewer kept: what they saved, filed into collections they
 * can create, change, show to others and delete, and what they reacted to.
 */
export function BookmarksScreen({
  search,
  onSearchChange,
}: {
  search: BookmarksSearch;
  onSearchChange(next: BookmarksSearch): void;
}) {
  const { t } = useTranslation("engagement");
  const tab = search.tab ?? "saved";
  const [creating, setCreating] = useState(false);
  return (
    <Page
      title={t("common:nav.notes")}
      section="notes"
      oneColumn
      actions={
        tab === "saved" && (
          <NewButton onClick={() => setCreating(true)}>{t("bookmarks.newCollection")}</NewButton>
        )
      }
    >
      <Tabs<BookmarksTab>
        className="mb-4"
        value={tab}
        onChange={(next) => onSearchChange(next === "saved" ? {} : { tab: next })}
        items={[
          { value: "saved", label: t("bookmarks.tabs.saved") },
          { value: "reactions", label: t("bookmarks.tabs.reactions") },
        ]}
      />
      {tab === "saved" ? <Saved search={search} onSearchChange={onSearchChange} /> : <Reacted />}
      {creating && (
        <CollectionDialog
          onClose={() => setCreating(false)}
          onSaved={(collection) => onSearchChange({ collection: collection.id, kind: search.kind })}
        />
      )}
    </Page>
  );
}

function Saved({
  search,
  onSearchChange,
}: {
  search: BookmarksSearch;
  onSearchChange(next: BookmarksSearch): void;
}) {
  const { t } = useTranslation("engagement");
  const collections = useCollections();
  const collectionName = useCollectionName();
  const { collection: collectionId = "", kind } = search;
  const onSelect = (id: string) => onSearchChange({ collection: id || undefined, kind });
  const selected = collections.data?.find((collection) =>
    collectionId ? collection.id === collectionId : holdsEverything(collection),
  );

  return (
    <div className="grid gap-4 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-6">
      {/* A phone has no column for them; a second rail over the kinds would look like the first. */}
      {collections.isLoadingError ? (
        <Button
          variant="secondary"
          onClick={() => void collections.refetch()}
          className="md:hidden"
        >
          {t("common:actions.retry")}
        </Button>
      ) : (
        <SelectField
          className="md:hidden"
          label={t("bookmarks.collections")}
          disabled={collections.isPending}
          value={collectionId}
          onChange={onSelect}
          options={(collections.data ?? []).map((collection) => ({
            value: holdsEverything(collection) ? "" : collection.id,
            label: `${collectionName(collection)} ${collection.itemCount}`,
          }))}
        />
      )}
      <nav aria-label={t("bookmarks.collections")} className="hidden flex-col gap-1 md:flex">
        {collections.isPending && <Skeleton className="h-11 w-full" />}
        {collections.isLoadingError && (
          <button
            type="button"
            onClick={() => void collections.refetch()}
            className="flex h-11 w-full items-center justify-center rounded-2xl bg-surface text-sm font-black text-ink-soft hover:text-ink"
          >
            {t("common:actions.retry")}
          </button>
        )}
        {collections.data?.map((collection) => {
          const active = selected?.id === collection.id;
          return (
            <button
              key={collection.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelect(holdsEverything(collection) ? "" : collection.id)}
              className={cn(
                "flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-black transition-colors",
                active
                  ? "sticker-sm bg-brand text-on-brand"
                  : "text-ink-soft hover:bg-surface-2 hover:text-ink",
              )}
            >
              <span className="flex-1 truncate text-left">{collectionName(collection)}</span>
              <span className={cn("tabular-nums", active ? "opacity-80" : "text-ink-faint")}>
                {collection.itemCount}
              </span>
            </button>
          );
        })}
      </nav>

      <section className="min-w-0 max-w-2xl">
        {collectionId && collections.isLoading && <Held />}
        {selected && !holdsEverything(selected) && (
          <CollectionHeader collection={selected} mine onDeleted={() => onSelect("")} />
        )}
        {collections.data && !selected ? (
          <Gone action={<Button onClick={() => onSelect("")}>{t("bookmarks.showAll")}</Button>} />
        ) : (
          <SavedList
            collectionId={collectionId}
            kind={kind}
            onKindChange={(next) => onSearchChange({ ...search, kind: next })}
            mine
          />
        )}
      </section>
    </div>
  );
}

function Reacted() {
  const query = useMyReactions();
  const subjects = query.data?.pages.flatMap((page) => page.subjects) ?? [];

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
  if (subjects.length === 0) return <Nothing of="reactions" />;
  return (
    <ul className="mx-auto flex max-w-2xl flex-col gap-4">
      {subjects.map(
        (entry) =>
          entry.subject?.subject && (
            <ReactedRow
              key={`${entry.subject.subject.type}:${entry.subject.subject.id}`}
              entry={entry}
            />
          ),
      )}
      <LoadMore query={query} showEnd />
    </ul>
  );
}

function ReactedRow({ entry }: { entry: engagement.ReactedSubject }) {
  const { t, i18n } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const preview = entry.subject!;
  const subject: Subject = { type: preview.subject!.type, id: preview.subject!.id };
  const unreact = useUnreact(subject);
  const reactedAt = toDate(entry.reactedAt);
  const reaction = readReaction(entry.reaction);
  const glyph =
    reaction?.kind === engagement.ReactionKind.EMOJI ? (
      <ReactionEmoji emoji={reaction.emoji} custom={reaction.custom} />
    ) : reaction?.kind === engagement.ReactionKind.DISLIKE ? (
      "👎"
    ) : (
      "💜"
    );
  const takeBack = async () => {
    // Just this one: on a subject that takes several, the others stay.
    if (reaction) await unreact(reaction);
    // The server forgets a reaction by UUID even when the subject is gone; the list is the only place to see that.
    await queryClient.invalidateQueries({ queryKey: engagementKeys.myReactions });
  };

  return (
    <li data-testid="reacted">
      <SubjectCard preview={preview} />
      <div className="mt-1.5 flex items-center gap-2 px-1 text-xs font-bold text-ink-faint">
        <span
          className="inline-flex items-center text-base leading-none"
          role="img"
          aria-label={t("reactions.yours")}
        >
          {glyph}
        </span>
        {reactedAt && (
          <span>
            {reactedAt.toLocaleDateString(i18n.language, { month: "short", day: "numeric" })}
          </span>
        )}
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => void takeBack()}
          className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 hover:bg-surface-2 hover:text-danger"
        >
          <Undo2 className="size-4" />
          {t("reactions.takeBack")}
        </button>
      </div>
    </li>
  );
}
