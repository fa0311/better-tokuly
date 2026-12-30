import type { notes } from "@tokuly/api";
import { BELONGED } from "@tokuly/core/actions";
import { noteSubject } from "@tokuly/core/notes";
import { router } from "expo-router";
import { NavigationContext } from "expo-router/react-navigation";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { useNewest } from "#/components/identity";
import { PagePlace } from "#/components/keep-place";
import { FlashList, useListScroller } from "#/components/list";
import { loadMore } from "#/components/load-more";
import { EmptyState, Gone, NotRead, notRead, Spinner } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { goBack } from "#/components/screen-header";
import { Tabs } from "#/components/tabs";
import { CommentsSheet, CommentThread } from "#/features/comments";
import { useEngagement } from "#/features/engagement/data";
import { openTab } from "#/features/navigation/tabs-under";
import { useMe } from "#/features/session/store";
import { usePullRefresh } from "#/lib/pull-refresh";

import { composeHref } from "./compose-href";
import { useDeletedNotes, useQuotes, useThread } from "./data";
import { NoteCard } from "./note-card";
import { RefreshInHeader } from "./refresh-button";
import { reportViewed, VIEWABILITY } from "./views";

type ThreadTab = "replies" | "quotes";

type Row =
  | { kind: "ancestor"; note: notes.Note }
  | { kind: "focus"; note: notes.Note }
  | { kind: "tabs" }
  | { kind: "reply" | "quote"; note: notes.Note };

const rowKey = (row: Row) => (row.kind === "tabs" ? "tabs" : `${row.kind}:${row.note.id}`);

/**
 * A note in its conversation: what it answers (from the start), the note
 * itself, then its replies oldest first, paged, or the notes that quote it. Writing a reply is the bar
 * at the bottom.
 */
export function NoteScreen({ noteId }: { noteId: string }) {
  const newest = useNewest();
  const navigation = useContext(NavigationContext);
  const { t } = useTranslation("notes");
  const thread = useThread(noteId);
  const { list, scroller } = useListScroller<Row>();
  const [tab, setTab] = useState<ThreadTab>("replies");
  const quotes = useQuotes(noteId, tab === "quotes");
  const read = () => Promise.all([thread.refetch(), tab === "quotes" && quotes.refetch()]);
  const refresh = usePullRefresh(read);
  const deleted = useDeletedNotes();
  const myId = useMe()?.user?.id ?? "";
  const first = thread.data?.pages[0];
  const note = first?.note;
  const engagement = useEngagement(noteSubject(noteId));
  const earlierComments = engagement.data?.commentCount ?? 0;

  // Under another screen the answer moves nothing.
  const leave = () => {
    if (navigation?.isFocused() ?? true) goBack(BELONGED.note.list);
  };
  const onward = <Button onPress={() => openTab("notes")}>{t("thread.toTimeline")}</Button>;
  if (notRead(thread)) return <NotRead query={thread} gone={onward} namespace="notes" />;
  if (!note || deleted.has(note.id))
    return (
      <View className="flex-1 bg-bg" testID="note-not-found">
        <Gone action={onward} />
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
    { kind: "tabs" },
    ...(tab === "replies"
      ? replies.map((reply): Row => ({ kind: "reply", note: reply }))
      : (quotes.data?.pages ?? [])
          .flatMap((page) => page.notes)
          .filter((quote) => !deleted.has(quote.id))
          .map((quote): Row => ({ kind: "quote", note: quote }))),
  ];
  const replyCount = Number(note.counters?.replyCount ?? 0n);
  const quoteCount = Number(note.counters?.quoteCount ?? 0n);
  const shown = tab === "replies" ? thread : quotes;
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="note-screen">
      <RefreshInHeader refresh={read} />
      <PagePlace scroller={scroller}>
        <FlashList
          ref={list}
          data={rows}
          keyExtractor={rowKey}
          renderItem={({ item }) =>
            item.kind === "tabs" ? (
              <View className="gap-2 px-4 pt-4 pb-2">
                <Tabs<ThreadTab>
                  testID="thread-tab"
                  value={tab}
                  onChange={setTab}
                  items={[
                    {
                      value: "replies",
                      label:
                        replyCount > 0
                          ? t("thread.repliesCount", { count: replyCount })
                          : t("thread.replies"),
                    },
                    {
                      value: "quotes",
                      label:
                        quoteCount > 0
                          ? t("thread.quotesCount", { count: quoteCount })
                          : t("thread.quotes"),
                    },
                  ]}
                />
                {tab === "replies" && remoteReplies > 0 && (
                  <Text testID="remote-replies" className="text-xs text-ink-soft">
                    🌐 {t("thread.remoteReplies", { count: remoteReplies })}
                  </Text>
                )}
              </View>
            ) : (
              <NoteCard
                note={item.note}
                focused={item.kind === "focus"}
                onDeleted={item.kind === "focus" ? leave : undefined}
              />
            )
          }
          onEndReached={() => loadMore(shown)}
          onRefresh={refresh.onRefresh}
          refreshing={refresh.refreshing}
          ListFooterComponent={
            shown.isFetchingNextPage ? (
              <Spinner />
            ) : tab === "quotes" ? (
              notRead(quotes) ? (
                <NotRead query={quotes} compact />
              ) : rows.at(-1)?.kind !== "quote" ? (
                <EmptyState
                  emoji="🗯️"
                  title={t("thread.noQuotes")}
                  body={t("thread.noQuotesBody")}
                />
              ) : null
            ) : !thread.hasNextPage && engagement.isLoadingError ? (
              <View className="px-4 pt-6 pb-4">
                <NotRead query={engagement} compact />
              </View>
            ) : replies.length === 0 && earlierComments === 0 && replyCount === 0 ? (
              <EmptyState
                emoji="💬"
                title={t("thread.noReplies")}
                body={t("thread.noRepliesBody")}
              />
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
                token.isViewable && token.item && token.item.kind !== "tabs"
                  ? [token.item.note]
                  : [],
              ),
              myId,
            )
          }
        />
      </PagePlace>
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
