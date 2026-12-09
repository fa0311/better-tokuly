import { useQueryClient } from "@tanstack/react-query";
import { engagement, toDate } from "@tokuly/api";
import { engagementKeys, readReaction, type Subject } from "@tokuly/core/engagement";
import { Image } from "expo-image";
import { Stack } from "expo-router";
import { BookmarkX, FolderOpen, FolderPlus, MoreHorizontal, Undo2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, Spinner } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import {
  bookmarkClient,
  COLLECTION_NAME_MAX,
  refreshBookmarks,
  useBookmark,
  useBookmarks,
  useCollections,
  useMyReactions,
} from "./bookmarks";
import { CollectionChooser, useCollectionName } from "./collection-chooser";
import { SubjectCard } from "./subject-card";

export const BOOKMARK_TABS = ["saved", "reactions"] as const;
const TABS = BOOKMARK_TABS;
export type BookmarksTab = (typeof TABS)[number];

/** Reads on as a list scrolls near its end. */
const nearEnd =
  (query: Parameters<typeof loadMore>[0]) =>
  ({
    nativeEvent: { contentOffset, contentSize, layoutMeasurement },
  }: {
    nativeEvent: {
      contentOffset: { y: number };
      contentSize: { height: number };
      layoutMeasurement: { height: number };
    };
  }) => {
    if (contentOffset.y + layoutMeasurement.height >= contentSize.height - 600) loadMore(query);
  };

/**
 * `/bookmarks`, as the web's: what the viewer saved, filed into collections
 * they can make, rename and delete, and what they reacted to.
 */
export function BookmarksScreen({
  tab: initialTab = "saved",
  collection = "",
}: {
  tab?: BookmarksTab;
  collection?: string;
}) {
  const { t } = useTranslation("mobile");
  const [tab, setTab] = useState<BookmarksTab>(initialTab);
  return (
    <View testID="bookmarks-screen" className="flex-1 bg-bg">
      <Stack.Screen options={{ title: t("bookmarks.title") }} />
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="bookmarks-tab"
          items={TABS.map((key) => ({ value: key, label: t(`bookmarks.tabs.${key}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={TABS} value={tab} onChange={setTab}>
        {(page) => (page === "saved" ? <Saved collection={collection} /> : <Reacted />)}
      </TabPages>
    </View>
  );
}

function Saved({ collection }: { collection: string }) {
  const { t } = useTranslation("mobile");
  const collections = useCollections();
  const collectionName = useCollectionName();
  const [collectionId, setCollectionId] = useState(collection);
  const [naming, setNaming] = useState<{ collection?: engagement.Collection }>();
  const selected = collections.data?.find((collection) =>
    collectionId ? collection.id === collectionId : collection.isDefault,
  );
  const query = useBookmarks(collectionId);
  return (
    <ScrollView
      testID="bookmarks-saved"
      contentContainerClassName="gap-4 px-4 pb-12"
      onScroll={nearEnd(query)}
      scrollEventThrottle={200}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4">
        <View className="flex-row gap-2 px-4">
          {collections.data ? (
            <ChoiceChips
              testID="bookmarks-collection"
              label={t("bookmarks.collections")}
              value={selected?.isDefault ? "" : (selected?.id ?? "")}
              onChange={setCollectionId}
              options={collections.data.map((collection) => ({
                value: collection.isDefault ? "" : collection.id,
                label: `${collectionName(collection)} ${collection.itemCount}`,
              }))}
            />
          ) : null}
          <Button
            testID="bookmarks-new-collection"
            variant="secondary"
            onPress={() => setNaming({})}
          >
            {t("bookmarks.newCollection")}
          </Button>
        </View>
      </ScrollView>
      {selected && !selected.isDefault ? (
        <CollectionHeader
          collection={selected}
          onRename={() => setNaming({ collection: selected })}
          onDeleted={() => setCollectionId("")}
        />
      ) : null}
      {collections.data && !selected ? (
        <EmptyState
          emoji="🗂️"
          title={t("bookmarks.collectionGone")}
          action={<Button onPress={() => setCollectionId("")}>{t("bookmarks.showAll")}</Button>}
        />
      ) : (
        <BookmarkList collectionId={collectionId} query={query} />
      )}
      {naming ? (
        <CollectionNameDialog
          collection={naming.collection}
          onClose={() => setNaming(undefined)}
          onSaved={(saved) => setCollectionId(saved.id)}
        />
      ) : null}
    </ScrollView>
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
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [menu, setMenu] = useState(false);
  const remove = async () => {
    const yes = await confirm({
      title: t("bookmarks.deleteCollectionTitle", { name: collection.name }),
      description: t("bookmarks.deleteCollectionBody"),
      confirmLabel: t("bookmarks.deleteCollection"),
      danger: true,
    });
    if (!yes) return;
    try {
      const done = await asAccount(() =>
        bookmarkClient().deleteCollection({ collectionId: collection.id }),
      );
      if (done === undefined) return;
      onDeleted();
      await refreshBookmarks(queryClient);
      toast(t("bookmarks.collectionDeleted"));
    } catch (error) {
      toast.error(errorMessage(error));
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
  const { t } = useTranslation("mobile");
  const queryClient = useQueryClient();
  const [name, setName] = useState(collection?.name ?? "");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const trimmed = name.trim();
    setBusy(true);
    try {
      const answer = await asAccount<{ collection?: engagement.Collection }>(() =>
        collection
          ? bookmarkClient().updateCollection({ collectionId: collection.id, name: trimmed })
          : bookmarkClient().createCollection({ name: trimmed }),
      );
      if (answer === undefined) return;
      await queryClient.invalidateQueries({ queryKey: engagementKeys.collections });
      toast.success(collection ? t("bookmarks.renamed") : t("bookmarks.created"));
      if (answer.collection) onSaved(answer.collection);
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <ConfirmDialog
      testID="collection-name"
      open
      onOpenChange={(open) => !open && onClose()}
      title={collection ? t("bookmarks.renameTitle") : t("bookmarks.createTitle")}
      confirmLabel={collection ? t("bookmarks.saveName") : t("bookmarks.create")}
      confirmDisabled={!name.trim() || name.trim() === collection?.name}
      loading={busy}
      onConfirm={() => void save()}
    >
      <TextField
        testID="collection-name-input"
        label={t("bookmarks.collectionName")}
        placeholder={t("bookmarks.collectionNamePlaceholder")}
        value={name}
        onChangeText={setName}
        maxLength={COLLECTION_NAME_MAX}
        autoFocus
      />
    </ConfirmDialog>
  );
}

function BookmarkList({
  collectionId,
  query,
}: {
  collectionId: string;
  query: ReturnType<typeof useBookmarks>;
}) {
  const { t } = useTranslation("mobile");
  if (query.isPending) return <Spinner />;
  if (query.isError)
    return (
      <EmptyState
        emoji="🌧️"
        title={errorMessage(query.error)}
        action={<Button onPress={() => void query.refetch()}>{t("bookmarks.retry")}</Button>}
      />
    );
  const bookmarks = query.data.pages.flatMap((page) => page.bookmarks);
  if (bookmarks.length === 0)
    return collectionId ? (
      <EmptyState
        emoji="🗂️"
        title={t("bookmarks.emptyCollection")}
        body={t("bookmarks.emptyCollectionBody")}
      />
    ) : (
      <EmptyState emoji="🔖" title={t("bookmarks.empty")} body={t("bookmarks.emptyBody")} />
    );
  return (
    <View className="gap-4">
      {bookmarks.map((bookmark) => {
        const ref = bookmark.subject?.subject;
        return ref ? (
          <BookmarkRow
            key={`${ref.type}:${ref.id}`}
            bookmark={bookmark}
            collectionId={collectionId}
          />
        ) : null;
      })}
      <LoadMore query={query} />
    </View>
  );
}

function BookmarkRow({
  bookmark,
  collectionId,
}: {
  bookmark: engagement.Bookmark;
  collectionId: string;
}) {
  const { t, i18n } = useTranslation("mobile");
  const { colors } = useTheme();
  const preview = bookmark.subject as engagement.SubjectPreview;
  const ref = preview.subject as engagement.SubjectPreview["subject"] & {};
  const subject: Subject = { type: ref.type, id: ref.id };
  const actions = useBookmark(subject);
  const [choosing, setChoosing] = useState(false);
  const savedAt = toDate(bookmark.savedAt);
  const remove = async () => {
    if ((await actions.remove(collectionId)) !== undefined)
      toast(collectionId ? t("bookmarks.removedFromCollection") : t("bookmarks.removed"));
  };
  return (
    <View testID={`bookmark-${ref.id}`} className="gap-1.5">
      <SubjectCard preview={preview} />
      <View className="flex-row items-center gap-1 px-1">
        <Text numberOfLines={1} className="flex-1 text-xs font-bold text-ink-faint">
          {savedAt
            ? t("bookmarks.savedOn", {
                date: savedAt.toLocaleDateString(i18n.language, { month: "short", day: "numeric" }),
              })
            : ""}
        </Text>
        {preview.available ? (
          <Button
            testID={`bookmark-file-${ref.id}`}
            size="sm"
            variant="ghost"
            icon={<FolderPlus size={16} color={colors["ink-soft"]} />}
            onPress={() => setChoosing(true)}
          >
            {t("bookmarks.file")}
          </Button>
        ) : null}
        <Button
          testID={`bookmark-remove-${ref.id}`}
          size="sm"
          variant="ghost"
          icon={<BookmarkX size={16} color={colors["ink-soft"]} />}
          onPress={() => void remove()}
        >
          {collectionId ? t("bookmarks.takeOut") : t("bookmarks.unsave")}
        </Button>
      </View>
      <CollectionChooser subject={subject} visible={choosing} onClose={() => setChoosing(false)} />
    </View>
  );
}

function Reacted() {
  const { t } = useTranslation("mobile");
  const query = useMyReactions();
  if (query.isPending) return <Spinner />;
  const subjects = query.data?.pages.flatMap((page) => page.subjects) ?? [];
  if (subjects.length === 0)
    return (
      <EmptyState
        emoji="💜"
        title={t("bookmarks.noReactions")}
        body={t("bookmarks.noReactionsBody")}
      />
    );
  return (
    <ScrollView
      testID="bookmarks-reactions"
      contentContainerClassName="gap-4 px-4 pb-12"
      onScroll={nearEnd(query)}
      scrollEventThrottle={200}
    >
      {subjects.map((entry) => {
        const ref = entry.subject?.subject;
        return ref ? <ReactedRow key={`${ref.type}:${ref.id}`} entry={entry} /> : null;
      })}
      <LoadMore query={query} />
    </ScrollView>
  );
}

function ReactedRow({ entry }: { entry: engagement.ReactedSubject }) {
  const { t, i18n } = useTranslation("mobile");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const preview = entry.subject as engagement.SubjectPreview;
  const ref = preview.subject as engagement.SubjectPreview["subject"] & {};
  const reactedAt = toDate(entry.reactedAt);
  const reaction = readReaction(entry.reaction);
  const takeBack = async () => {
    if (!reaction) return;
    try {
      const done = await asAccount(() =>
        api()
          .service(engagement.ReactionService)
          .removeReaction({
            subject: { type: ref.type, id: ref.id },
            reaction: { kind: reaction.kind, emoji: reaction.emoji },
          }),
      );
      if (done === undefined) return;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: engagementKeys.myReactions }),
        queryClient.invalidateQueries({
          queryKey: engagementKeys.subject({ type: ref.type, id: ref.id }),
        }),
      ]);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const custom = reaction?.custom ? mediaUrl(reaction.custom.staticUrl || reaction.custom.url) : "";
  return (
    <View testID={`reacted-${ref.id}`} className="gap-1.5">
      <SubjectCard preview={preview} />
      <View className="flex-row items-center gap-2 px-1">
        <View accessible accessibilityLabel={t("bookmarks.yourReaction")}>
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
          {reactedAt
            ? reactedAt.toLocaleDateString(i18n.language, { month: "short", day: "numeric" })
            : ""}
        </Text>
        <Button
          testID={`reacted-undo-${ref.id}`}
          size="sm"
          variant="ghost"
          icon={<Undo2 size={16} color={colors["ink-soft"]} />}
          onPress={() => void takeBack()}
        >
          {t("bookmarks.takeBack")}
        </Button>
      </View>
    </View>
  );
}
