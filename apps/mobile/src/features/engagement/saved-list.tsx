import { FlashList } from "@shopify/flash-list";
import { common, type engagement, toDate } from "@tokuly/api";
import { SAVED_KINDS, type SavedKind, type Subject } from "@tokuly/core/engagement";
import { ENGAGEMENT_ANSWERS } from "@tokuly/core/engagement/answers";
import { formatDate } from "@tokuly/core/format";
import { BookmarkX, FolderPlus } from "lucide-react-native";
import { type ReactElement, type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ListSkeleton, NotRead, notRead } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { NoteSubjectCard, useNotesOnTheirWay } from "#/features/notes/subject-card";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useBookmark, useBookmarks } from "./bookmarks";
import { CollectionChooser } from "./collection-chooser";
import { SubjectCard } from "./subject-card";

export const shortDate = (value: Date, language: string) => formatDate(language, value, "day");

/** The subject of a preview, when the server named one. */
export const subjectOf = (preview: engagement.SubjectPreview | undefined): Subject | undefined =>
  preview?.subject && { type: preview.subject.type, id: preview.subject.id };

/** The note a preview is of, where it is one and still there. */
const noteIdOf = (preview: engagement.SubjectPreview | undefined): string | undefined =>
  preview?.available && preview.subject?.type === common.SubjectType.NOTE
    ? preview.subject.id
    : undefined;

/**
 * What a collection holds (`""` = everything saved), of every kind or of one, as the web's: the
 * screen's own `header` above it, then the kinds.
 */
export function SavedList({
  collectionId,
  kind,
  onKindChange,
  mine,
  header,
  gone,
  testID,
}: {
  collectionId: string;
  kind: SavedKind | undefined;
  onKindChange(kind: SavedKind | undefined): void;
  /** The viewer's own: they file what is in it, and take it out. */
  mine: boolean;
  header: ReactNode;
  /** The collection is no more: what is said in the place of its list, which is not read. */
  gone?: ReactElement;
  testID: string;
}) {
  const { t } = useTranslation("engagement");
  const [filing, setFiling] = useState<Subject>();
  const query = useBookmarks(collectionId, kind, !gone);
  const saved = gone ? [] : (query.data?.pages.flatMap((page) => page.bookmarks) ?? []);
  const onTheirWay = useNotesOnTheirWay(
    saved.map(({ subject }) => noteIdOf(subject)).filter((id) => id !== undefined),
  );
  const first = saved.findIndex(({ subject }) => onTheirWay.has(noteIdOf(subject) ?? ""));
  const bookmarks = first < 0 ? saved : saved.slice(0, first);
  return (
    <>
      <FlashList
        testID={testID}
        data={bookmarks}
        keyExtractor={(bookmark) =>
          `${bookmark.subject?.subject?.type}:${bookmark.subject?.subject?.id}`
        }
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
        ItemSeparatorComponent={() => <View className="h-4" />}
        onEndReached={() => loadMore(query)}
        ListHeaderComponent={
          <View className="gap-4 pb-4">
            {header}
            {!gone && (
              <ChoiceChips<SavedKind | "all">
                rail
                testID="saved-kind"
                label={t("bookmarks.kinds")}
                value={kind ?? "all"}
                onChange={(next) => onKindChange(next === "all" ? undefined : next)}
                options={[
                  { value: "all", label: t("bookmarks.everyKind") },
                  ...SAVED_KINDS.map((each) => ({ value: each, label: t(`subjects.${each}`) })),
                ]}
              />
            )}
          </View>
        }
        ListEmptyComponent={
          gone ??
          (notRead(query) ? (
            <NotRead query={query} namespace="engagement" loading={<ListSkeleton rows={4} />} />
          ) : saved.length > 0 ? (
            <ListSkeleton rows={4} />
          ) : kind ? (
            <EmptyState emoji="🔖" title={t("bookmarks.emptyKind")} />
          ) : collectionId ? (
            <EmptyState
              emoji="🗂️"
              title={t("bookmarks.emptyCollection")}
              body={mine ? t("bookmarks.emptyCollectionBody") : undefined}
            />
          ) : (
            <Nothing of="bookmarks" />
          ))
        }
        ListFooterComponent={<LoadMore query={query} />}
        renderItem={({ item }) => (
          <Row bookmark={item} collectionId={collectionId} onFile={mine ? setFiling : undefined} />
        )}
      />
      {/* One chooser for the list: the sheet stays while its row is taken out of the collection shown. */}
      {filing && (
        <CollectionChooser subject={filing} visible onClose={() => setFiling(undefined)} />
      )}
    </>
  );
}

function Row({
  bookmark,
  collectionId,
  onFile,
}: {
  bookmark: engagement.Bookmark;
  collectionId: string;
  /** The viewer's own: files it, beside taking it out. */
  onFile?(subject: Subject): void;
}) {
  const subject = subjectOf(bookmark.subject);
  // A bookmark always names its subject; one that does not has nothing to show or to take out.
  if (!bookmark.subject || !subject) return null;
  const noteId = noteIdOf(bookmark.subject);
  return (
    <View testID={`bookmark-${subject.id}`} className="gap-1.5">
      {noteId ? (
        <NoteSubjectCard preview={bookmark.subject} noteId={noteId} />
      ) : (
        <SubjectCard preview={bookmark.subject} />
      )}
      {onFile && (
        <OwnRow
          subject={subject}
          available={bookmark.subject.available}
          savedAt={toDate(bookmark.savedAt)}
          collectionId={collectionId}
          onFile={onFile}
        />
      )}
    </View>
  );
}

function OwnRow({
  subject,
  available,
  savedAt,
  collectionId,
  onFile,
}: {
  subject: Subject;
  available: boolean;
  savedAt: Date | undefined;
  collectionId: string;
  onFile(subject: Subject): void;
}) {
  const { t, i18n } = useTranslation("engagement");
  const { colors } = useTheme();
  const bookmark = useBookmark(subject);
  const remove = async () => {
    if ((await bookmark.remove(collectionId)) !== undefined)
      say(
        ENGAGEMENT_ANSWERS,
        collectionId ? "bookmarks.removedFromCollection" : "bookmarks.removed",
      );
  };
  return (
    <View className="flex-row items-center gap-1 px-1">
      <Text numberOfLines={1} className="flex-1 text-xs font-bold text-ink-faint">
        {savedAt ? t("bookmarks.savedOn", { date: shortDate(savedAt, i18n.language) }) : ""}
      </Text>
      {available && (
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
  );
}
