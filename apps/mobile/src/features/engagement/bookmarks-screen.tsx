import { FlashList } from "@shopify/flash-list";
import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { engagement, toDate } from "@tokuly/api";
import { engagementKeys, readReaction, type Subject } from "@tokuly/core/engagement";
import {
  COLLECTION_FIELD_OF_REASON,
  COLLECTION_NAME_MAX,
  collectionNameRule,
} from "@tokuly/core/engagement/rules";
import { Image } from "expo-image";
import { BookmarkX, FolderOpen, FolderPlus, MoreHorizontal, Undo2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { showRefusal, submitForm, useAppForm, useSubmitting } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ListSkeleton, LoadFailed } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import {
  bookmarkClient,
  refreshBookmarks,
  useBookmark,
  useBookmarks,
  useCollections,
  useMyReactions,
} from "./bookmarks";
import { CollectionChooser, useCollectionName } from "./collection-chooser";
import { SubjectCard } from "./subject-card";

export const BOOKMARK_TABS = ["saved", "reactions"] as const;
export type BookmarksTab = (typeof BOOKMARK_TABS)[number];

/**
 * `/bookmarks`, as the web's: what the viewer saved, filed into collections
 * they can make, rename and delete, and what they reacted to.
 */
export function BookmarksScreen({
  tab: initialTab = "saved",
  collection = "",
}: {
  tab?: BookmarksTab;
  /** The collection shown first; `""` is everything saved. */
  collection?: string;
}) {
  const { t } = useTranslation("engagement");
  const [tab, setTab] = useState<BookmarksTab>(initialTab);
  return (
    <View testID="bookmarks-screen" className="flex-1 bg-bg">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="bookmarks-tab"
          items={BOOKMARK_TABS.map((key) => ({ value: key, label: t(`bookmarks.tabs.${key}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={BOOKMARK_TABS} value={tab} onChange={setTab}>
        {(page) => (page === "saved" ? <Saved collection={collection} /> : <Reacted />)}
      </TabPages>
    </View>
  );
}

const shortDate = (value: Date, language: string) =>
  value.toLocaleDateString(language, { month: "short", day: "numeric" });

/** The subject of a preview, when the server named one. */
const subjectOf = (preview: engagement.SubjectPreview | undefined): Subject | undefined =>
  preview?.subject && { type: preview.subject.type, id: preview.subject.id };

function Saved({ collection }: { collection: string }) {
  const { t } = useTranslation("engagement");
  const collections = useCollections();
  const collectionName = useCollectionName();
  const [collectionId, setCollectionId] = useState(collection);
  const [naming, setNaming] = useState<{ collection?: engagement.Collection }>();
  const [filing, setFiling] = useState<Subject>();
  const selected = collections.data?.find((each) =>
    collectionId ? each.id === collectionId : each.isDefault,
  );
  // A collection that was deleted (here or elsewhere) has no list to read.
  const gone = Boolean(collections.data && !selected);
  const query = useBookmarks(collectionId, !gone);
  const bookmarks = gone ? [] : (query.data?.pages.flatMap((page) => page.bookmarks) ?? []);
  return (
    <>
      <FlashList
        testID="bookmarks-saved"
        data={bookmarks}
        keyExtractor={(bookmark) =>
          `${bookmark.subject?.subject?.type}:${bookmark.subject?.subject?.id}`
        }
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
        ItemSeparatorComponent={() => <View className="h-4" />}
        onEndReached={() => loadMore(query)}
        ListHeaderComponent={
          <View className="gap-4">
            <View className="flex-row flex-wrap items-center gap-2">
              {collections.data && (
                <ChoiceChips
                  testID="bookmarks-collection"
                  label={t("bookmarks.collections")}
                  value={selected?.isDefault ? "" : collectionId}
                  onChange={setCollectionId}
                  options={collections.data.map((each) => ({
                    value: each.isDefault ? "" : each.id,
                    label: `${collectionName(each)} ${each.itemCount}`,
                  }))}
                />
              )}
              <Button
                testID="bookmarks-new-collection"
                variant="secondary"
                onPress={() => setNaming({})}
              >
                {t("bookmarks.newCollection")}
              </Button>
            </View>
            {selected && !selected.isDefault && (
              <CollectionHeader
                collection={selected}
                onRename={() => setNaming({ collection: selected })}
                onDeleted={() => setCollectionId("")}
              />
            )}
          </View>
        }
        ListEmptyComponent={
          gone ? (
            <EmptyState
              emoji="🗂️"
              title={t("bookmarks.collectionGone")}
              action={<Button onPress={() => setCollectionId("")}>{t("bookmarks.showAll")}</Button>}
            />
          ) : query.isPending ? (
            <ListSkeleton rows={4} />
          ) : query.isLoadingError ? (
            <LoadFailed error={query.error} retry={() => void query.refetch()} />
          ) : collectionId ? (
            <EmptyState
              emoji="🗂️"
              title={t("bookmarks.emptyCollection")}
              body={t("bookmarks.emptyCollectionBody")}
            />
          ) : (
            <Nothing of="bookmarks" />
          )
        }
        ListFooterComponent={<LoadMore query={query} />}
        renderItem={({ item }) => (
          <BookmarkRow bookmark={item} collectionId={collectionId} onFile={setFiling} />
        )}
      />
      {/* One chooser for the list: the sheet stays while its row is taken out of the collection shown. */}
      {filing && (
        <CollectionChooser subject={filing} visible onClose={() => setFiling(undefined)} />
      )}
      {naming && (
        <CollectionNameDialog
          collection={naming.collection}
          onClose={() => setNaming(undefined)}
          onSaved={(saved) => setCollectionId(saved.id)}
        />
      )}
    </>
  );
}

function CollectionHeader({
  collection,
  onRename,
  onDeleted,
}: {
  collection: engagement.Collection;
  onRename(): void;
  onDeleted(): void;
}) {
  const { t } = useTranslation("engagement");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [menu, setMenu] = useState(false);
  const remove = async () => {
    const owner = currentAccount();
    const yes = await confirm({
      title: t("bookmarks.deleteCollectionTitle", { name: collection.name }),
      description: t("bookmarks.deleteCollectionBody"),
      confirmLabel: t("bookmarks.deleteCollection"),
      danger: true,
    });
    if (!yes) return;
    try {
      const done = await asAccount(
        () => bookmarkClient().deleteCollection({ collectionId: collection.id }),
        owner,
      );
      if (!done) return;
      onDeleted();
      await refreshBookmarks(queryClient);
      toast(t("bookmarks.collectionDeleted"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
  return (
    <View className="flex-row items-center gap-2">
      <FolderOpen size={20} color={colors.brand} />
      <Text numberOfLines={1} className="min-w-0 flex-1 text-lg font-black text-ink">
        {collection.name}
      </Text>
      <IconButton
        testID="collection-menu"
        label={t("bookmarks.collectionMenu")}
        icon={<MoreHorizontal size={22} color={colors.ink} />}
        onPress={() => setMenu(true)}
      />
      <ActionSheet
        visible={menu}
        onClose={() => setMenu(false)}
        actions={[
          { key: "rename", label: t("bookmarks.rename"), onPress: onRename },
          {
            key: "delete",
            label: t("bookmarks.deleteCollection"),
            destructive: true,
            onPress: () => void remove(),
          },
        ]}
      />
    </View>
  );
}

/** Names a new collection, or renames `collection`, as the account that asked. */
function CollectionNameDialog({
  collection,
  onClose,
  onSaved,
}: {
  collection?: engagement.Collection;
  onClose(): void;
  onSaved(collection: engagement.Collection): void;
}) {
  const { t } = useTranslation("engagement");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { name: collection?.name ?? "" },
    onSubmit: async ({ value, formApi }) => {
      const name = value.name.trim();
      try {
        const answer = await asAccount<{ collection?: engagement.Collection }>(() =>
          collection
            ? bookmarkClient().updateCollection({ collectionId: collection.id, name })
            : bookmarkClient().createCollection({ name }),
        );
        if (!answer) return;
        await queryClient.invalidateQueries({ queryKey: engagementKeys.collections });
        toast.success(collection ? t("bookmarks.renamed") : t("bookmarks.created"));
        if (answer.collection) onSaved(answer.collection);
        onClose();
      } catch (error) {
        showRefusal(formApi, error, COLLECTION_FIELD_OF_REASON, "engagement");
      }
    },
  });
  const { submitting, blocked } = useSubmitting(form);
  const unchanged = useStore(
    form.store,
    (state) => collection !== undefined && state.values.name.trim() === collection.name,
  );
  return (
    <ConfirmDialog
      testID="collection-name"
      open
      onOpenChange={(open) => !open && onClose()}
      title={collection ? t("bookmarks.renameTitle") : t("bookmarks.createTitle")}
      confirmLabel={collection ? t("bookmarks.saveName") : t("bookmarks.create")}
      confirmDisabled={blocked || unchanged}
      loading={submitting}
      onConfirm={() => void submitForm(form)}
    >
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
    </ConfirmDialog>
  );
}

function BookmarkRow({
  bookmark,
  collectionId,
  onFile,
}: {
  bookmark: engagement.Bookmark;
  collectionId: string;
  onFile(subject: Subject): void;
}) {
  const subject = subjectOf(bookmark.subject);
  // A bookmark always names its subject; one that does not has nothing to show or to take out.
  if (!bookmark.subject || !subject) return null;
  return (
    <SavedSubject
      preview={bookmark.subject}
      subject={subject}
      savedAt={toDate(bookmark.savedAt)}
      collectionId={collectionId}
      onFile={onFile}
    />
  );
}

function SavedSubject({
  preview,
  subject,
  savedAt,
  collectionId,
  onFile,
}: {
  preview: engagement.SubjectPreview;
  subject: Subject;
  savedAt: Date | undefined;
  collectionId: string;
  onFile(subject: Subject): void;
}) {
  const { t, i18n } = useTranslation("engagement");
  const { colors } = useTheme();
  const bookmark = useBookmark(subject);
  const remove = async () => {
    if ((await bookmark.remove(collectionId)) !== undefined)
      toast(t(collectionId ? "bookmarks.removedFromCollection" : "bookmarks.removed"));
  };
  return (
    <View testID={`bookmark-${subject.id}`} className="gap-1.5">
      <SubjectCard preview={preview} />
      <View className="flex-row items-center gap-1 px-1">
        <Text numberOfLines={1} className="flex-1 text-xs font-bold text-ink-faint">
          {savedAt ? t("bookmarks.savedOn", { date: shortDate(savedAt, i18n.language) }) : ""}
        </Text>
        {preview.available && (
          <Button
            testID={`bookmark-file-${subject.id}`}
            size="sm"
            variant="ghost"
            icon={<FolderPlus size={16} color={colors["ink-soft"]} />}
            onPress={() => onFile(subject)}
          >
            {t("bookmarks.file")}
          </Button>
        )}
        <Button
          testID={`bookmark-remove-${subject.id}`}
          size="sm"
          variant="ghost"
          icon={<BookmarkX size={16} color={colors["ink-soft"]} />}
          onPress={() => void remove()}
        >
          {t(collectionId ? "bookmarks.takeOut" : "bookmarks.unsave")}
        </Button>
      </View>
    </View>
  );
}

function Reacted() {
  const query = useMyReactions();
  return (
    <FlashList
      testID="bookmarks-reactions"
      data={query.data?.pages.flatMap((page) => page.subjects) ?? []}
      keyExtractor={(entry) => `${entry.subject?.subject?.type}:${entry.subject?.subject?.id}`}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
      ItemSeparatorComponent={() => <View className="h-4" />}
      onEndReached={() => loadMore(query)}
      ListEmptyComponent={
        query.isPending ? (
          <ListSkeleton rows={4} />
        ) : query.isLoadingError ? (
          <LoadFailed error={query.error} retry={() => void query.refetch()} />
        ) : (
          <Nothing of="reactions" />
        )
      }
      ListFooterComponent={<LoadMore query={query} />}
      renderItem={({ item }) => {
        const subject = subjectOf(item.subject);
        return item.subject && subject ? (
          <ReactedSubject
            preview={item.subject}
            subject={subject}
            reaction={item.reaction}
            reactedAt={toDate(item.reactedAt)}
          />
        ) : null;
      }}
    />
  );
}

function ReactedSubject({
  preview,
  subject,
  reaction: given,
  reactedAt,
}: {
  preview: engagement.SubjectPreview;
  subject: Subject;
  reaction: engagement.Reaction | undefined;
  reactedAt: Date | undefined;
}) {
  const { t, i18n } = useTranslation("engagement");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const reaction = readReaction(given);
  const takeBack = async () => {
    if (!reaction) return;
    try {
      const done = await asAccount((account) =>
        account.api.service(engagement.ReactionService).removeReaction({
          subject,
          reaction: { kind: reaction.kind, emoji: reaction.emoji },
        }),
      );
      if (!done) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: engagementKeys.myReactions }),
        queryClient.invalidateQueries({ queryKey: engagementKeys.subject(subject) }),
      ]);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "engagement" }));
    }
  };
  const custom = reaction?.custom ? mediaUrl(reaction.custom.staticUrl || reaction.custom.url) : "";
  return (
    <View testID={`reacted-${subject.id}`} className="gap-1.5">
      <SubjectCard preview={preview} />
      <View className="flex-row items-center gap-2 px-1">
        <View accessible accessibilityLabel={t("reactions.yours")}>
          {custom ? (
            <Image source={custom} style={{ width: 18, height: 18 }} contentFit="contain" />
          ) : (
            <Text className="text-base">
              {reaction?.kind === engagement.ReactionKind.EMOJI
                ? reaction.emoji
                : reaction?.kind === engagement.ReactionKind.DISLIKE
                  ? "👎"
                  : "💜"}
            </Text>
          )}
        </View>
        <Text className="flex-1 text-xs font-bold text-ink-faint">
          {reactedAt ? shortDate(reactedAt, i18n.language) : ""}
        </Text>
        <Button
          testID={`reacted-undo-${subject.id}`}
          size="sm"
          variant="ghost"
          icon={<Undo2 size={16} color={colors["ink-soft"]} />}
          onPress={() => void takeBack()}
        >
          {t("reactions.takeBack")}
        </Button>
      </View>
    </View>
  );
}
