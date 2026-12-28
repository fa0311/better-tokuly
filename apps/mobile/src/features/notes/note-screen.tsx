import { FlashList } from "@shopify/flash-list";
import type { notes } from "@tokuly/api";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNewest } from "#/components/identity";
import { loadMore } from "#/components/load-more";
import { Gone, NotRead, notRead, Spinner } from "#/components/page";
import { CommentsSheet, CommentThread } from "#/features/comments";
import { useEngagement } from "#/features/engagement/data";
import { useMe } from "#/features/session/store";
import { usePullRefresh } from "#/lib/pull-refresh";
import { noteSubject } from "./actions";
import { composeHref } from "./compose-href";
import { useDeletedNotes, useThread } from "./data";
import { NoteCard } from "./note-card";
import { reportViewed, VIEWABILITY } from "./views";

type Row =
  | { kind: "ancestor"; note: notes.Note }
  | { kind: "focus"; note: notes.Note }
  | { kind: "replies"; count: number }
  | { kind: "reply"; note: notes.Note };

const rowKey = (row: Row) => (row.kind === "replies" ? "replies" : `${row.kind}:${row.note.id}`);

/**
 * A note in its conversation: what it answers (from the start), the note
 * itself, then its replies oldest first, paged. Writing a reply is the bar
 * at the bottom.
 */
export function NoteScreen({ noteId }: { noteId: string }) {
  const newest = useNewest();
  const { t } = useTranslation("notes");
  const thread = useThread(noteId);
  const refresh = usePullRefresh(() => thread.refetch());
  const deleted = useDeletedNotes();
  const myId = useMe()?.user?.id ?? "";
  const first = thread.data?.pages[0];
  const note = first?.note;
  const engagement = useEngagement(noteSubject(noteId));
  const earlierComments = engagement.data?.commentCount ?? 0;

  if (notRead(thread)) return <NotRead query={thread} />;
  if (!note || deleted.has(note.id))
    return (
      <View className="flex-1 bg-bg" testID="note-not-found">
        <Gone />
      </View>
    );

  const replies = (thread.data?.pages ?? [])
    .flatMap((page) => page.replies)
    .filter((reply) => !deleted.has(reply.id));
  const remoteReplies = Number(note.counters?.remoteReplyCount ?? 0n);
  const rows: Row[] = [
    ...(first?.ancestors ?? [])
      .filter((ancestor) => !deleted.has(ancestor.id))
      .map((ancestor): Row => ({ kind: "ancestor", note: ancestor })),
    { kind: "focus", note },
    { kind: "replies", count: Number(note.counters?.replyCount ?? 0n) },
    ...replies.map((reply): Row => ({ kind: "reply", note: reply })),
  ];
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="note-screen">
      <FlashList
        data={rows}
        keyExtractor={rowKey}
        renderItem={({ item }) =>
          item.kind === "replies" ? (
            <View className="gap-1 px-4 pt-4 pb-2">
              <Text className="text-xs font-black text-ink-soft">
                {item.count > 0
                  ? t("thread.repliesCount", { count: item.count })
                  : t("thread.noReplies")}
              </Text>
              {remoteReplies > 0 && (
                <Text testID="remote-replies" className="text-xs text-ink-soft">
                  🌐 {t("thread.remoteReplies", { count: remoteReplies })}
                </Text>
              )}
            </View>
          ) : (
            <NoteCard note={item.note} focused={item.kind === "focus"} />
          )
        }
        onEndReached={() => loadMore(thread)}
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
        ListFooterComponent={
          thread.isFetchingNextPage ? (
            <Spinner />
          ) : !thread.hasNextPage && engagement.isLoadingError ? (
            <View className="px-4 pt-6 pb-4">
              <NotRead query={engagement} compact />
            </View>
          ) : !thread.hasNextPage && earlierComments > 0 ? (
            // A note's comments are its replies; those written before stay readable here until none are left.
            <View className="px-4 pt-6 pb-4" testID="earlier-comments">
              <CommentThread
                subject={noteSubject(note.id)}
                closedNotice={t("thread.earlierComments")}
              />
            </View>
          ) : null
        }
        viewabilityConfig={VIEWABILITY}
        onViewableItemsChanged={({ changed }) =>
          reportViewed(
            changed.flatMap((token) =>
              token.isViewable && token.item && token.item.kind !== "replies"
                ? [token.item.note]
                : [],
            ),
            myId,
          )
        }
      />
      {/* The earlier comments come after every reply; a link to one of them does not wait for that. */}
      {thread.hasNextPage && earlierComments > 0 && (
        <CommentsSheet
          subject={noteSubject(note.id)}
          closedNotice={t("thread.earlierComments")}
          visible={false}
          onClose={() => {}}
        />
      )}
      <Pressable
        testID="thread-reply"
        accessibilityRole="button"
        onPress={() => router.push(composeHref({ replyTo: note.id }))}
        className="mx-4 mb-2 rounded-full bg-surface px-4 py-3"
      >
        <Text className="text-ink-faint">
          {t("thread.replyPlaceholder", {
            handle: newest({ user: note.author }).user?.handle ?? "",
          })}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
