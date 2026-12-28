import { FlashList } from "@shopify/flash-list";
import type { notes } from "@tokuly/api";
import type { FirstRead } from "@tokuly/core/query";
import type { ReactElement } from "react";
import { Text } from "react-native";
import { ListSkeleton, NotRead, notRead } from "#/components/page";
import { useMe } from "#/features/session/store";
import { useDeletedNotes } from "./data";
import { NoteCard } from "./note-card";
import { reportViewed, VIEWABILITY } from "./views";

/** Notes that are not a timeline (a channel's highlights): one card each, paged as it scrolls. */
export function NoteList({
  notes: list,
  query,
  empty,
  header,
  onEndReached,
  onRefresh,
  refreshing,
  markOf,
  toolsOf,
}: {
  notes: notes.Note[];
  /** What the notes come from: the list stands in for it until it is read. */
  query: FirstRead;
  /** Drawn when the read came back empty. */
  empty: ReactElement;
  header?: ReactElement;
  onEndReached(): void;
  onRefresh(): void;
  refreshing: boolean;
  /** Said above a note: why it stands first. */
  markOf?(note: notes.Note): string | undefined;
  /** What the viewer can do with a note in this list, under it. */
  toolsOf?(note: notes.Note): ReactElement;
}) {
  const deleted = useDeletedNotes();
  const myId = useMe()?.user?.id ?? "";
  if (notRead(query)) return <NotRead query={query} loading={<ListSkeleton />} namespace="notes" />;
  return (
    <FlashList
      data={list.filter((note) => !deleted.has(note.id))}
      keyExtractor={(note) => note.id}
      renderItem={({ item }) => {
        const mark = markOf?.(item);
        return (
          <>
            {mark && (
              <Text className="bg-surface px-4 pt-3 text-xs font-black text-brand">📌 {mark}</Text>
            )}
            <NoteCard note={item} />
            {toolsOf?.(item)}
          </>
        );
      }}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      onEndReached={onEndReached}
      onRefresh={onRefresh}
      refreshing={refreshing}
      viewabilityConfig={VIEWABILITY}
      onViewableItemsChanged={({ changed }) =>
        reportViewed(
          changed.flatMap((token) => (token.isViewable && token.item ? [token.item] : [])),
          myId,
        )
      }
    />
  );
}
