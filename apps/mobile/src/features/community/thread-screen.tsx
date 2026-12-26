import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { common, community, isNotFound } from "@tokuly/api";
import {
  communityKeys,
  isMember,
  patchThread,
  pseudonymName,
  timeoutUntilMs,
  upsertReply,
} from "@tokuly/core/community";
import { Stack } from "expo-router";
import {
  ArrowDownUp,
  Bell,
  BellOff,
  ImagePlus,
  SendHorizontal,
  Sticker,
  X,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { TextLinkCard, useTextInLine } from "#/features/engagement/link-card";
import { ReactionBar } from "#/features/engagement/reactions";
import { PhotoStrip } from "#/features/media/photo-strip";
import { usePhotoUploads } from "#/features/media/photos";
import { StampPicker } from "#/features/stamps/picker";
import { SentStamp } from "#/features/stamps/sent-stamp";
import { errorMessage } from "#/lib/errors";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import {
  asAccount,
  boardClient,
  itemsOf,
  MAX_IMAGES,
  NS,
  useCommunity,
  useReplies,
  useThread,
} from "./data";
import { Byline, ThreadFlags } from "./parts";
import { PollCard } from "./poll";
import { PostBody, PostImages } from "./post-body";
import { MoreButton, ReplyMenu, ThreadMenu } from "./post-menu";
import { useCommunitySubject } from "./subject";
import { useCommunityTopic } from "./topic";

const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/** `/g/<handle>/t/<id>` (`?reply=<id>` opens at that reply): a thread, its replies in the order chosen (oldest first at the start), and writing one. */
export function ThreadScreen({
  handle,
  threadId,
  linkedReplyId,
}: {
  handle: string;
  threadId: string;
  /** A reply to open at, lit: the `?reply=<id>` of a notification. */
  linkedReplyId?: string;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const c = useCommunity(handle).data;
  useCommunitySubject(c);
  useCommunityTopic(c);
  const query = useThread(threadId);
  const thread = query.data;
  const [newestFirst, setNewestFirst] = useState(false);
  const replies = useReplies(thread?.id ?? "", newestFirst, Boolean(thread));
  const listed = itemsOf(replies.data);
  // Further down than the first page: the pages before it are read until it is there, and the list is
  // shown then, starting at it.
  const linkedAt = linkedReplyId ? listed.findIndex((reply) => reply.id === linkedReplyId) : -1;
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = replies;
  const [arrived, setArrived] = useState(!linkedReplyId);
  const searching =
    !arrived &&
    linkedAt < 0 &&
    !isFetchNextPageError &&
    (replies.isLoading || (hasNextPage ?? false));
  useEffect(() => {
    if (!searching || !hasNextPage || isFetchingNextPage) return;
    void fetchNextPage();
    // `listed.length`: a page that came between two renders leaves everything else as it was.
  }, [searching, hasNextPage, isFetchingNextPage, fetchNextPage, listed.length]);
  useEffect(() => {
    if (thread && !searching) setArrived(true);
  }, [thread, searching]);
  const refresh = usePullRefresh(async () => {
    await Promise.all([query.refetch(), replies.refetch()]);
  });
  const [replyTo, setReplyTo] = useState<community.Reply | null>(null);
  // The menu is the screen's, not the row's: a list draws other replies in the same row.
  const [opened, setOpened] = useState<{ reply: community.Reply; at: number }>();
  const member = isMember(c ?? undefined);
  const threadUuid = thread?.id;
  const unread = thread?.viewer?.unread ?? false;

  // Opening a thread reads it.
  useEffect(() => {
    if (!threadUuid || !member || !unread) return;
    boardClient()
      .markRead({ target: { case: "threadId", value: threadUuid } })
      .then(() => {
        patchThread(queryClient, threadUuid, (each) =>
          each.viewer
            ? { ...each, viewer: { ...each.viewer, unread: false, unreadReplyCount: 0 } }
            : each,
        );
        void queryClient.invalidateQueries({ queryKey: communityKeys.communities });
        void queryClient.invalidateQueries({ queryKey: communityKeys.my });
      })
      .catch(() => {});
  }, [threadUuid, member, unread, queryClient]);

  if (query.isPending || (thread && searching)) return <Spinner />;
  // Taken down while it was open: what was read of it does not stay.
  const gone = isNotFound(query.error) || (c && thread && thread.communityId !== c.id);
  if (!thread || gone)
    return (
      <View className="flex-1 bg-bg" testID="thread-not-found">
        {query.error && !gone ? (
          <LoadFailed error={query.error} namespace={NS} retry={() => void query.refetch()} />
        ) : (
          <EmptyState emoji="🫥" title={t("thread.gone")} body={t("thread.goneBody")} />
        )}
      </View>
    );

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="thread-screen">
      <Stack.Screen options={{ title: c?.name ?? "" }} />
      <KeyboardAvoidingView className="flex-1">
        <FlashList
          data={listed}
          initialScrollIndex={linkedAt < 0 ? undefined : linkedAt}
          keyExtractor={(reply) => reply.id}
          renderItem={({ item }) => (
            <ReplyRow
              reply={item}
              lit={item.id === linkedReplyId}
              onReply={thread.viewer?.canReply ? () => setReplyTo(item) : undefined}
              onMore={
                c
                  ? () => setOpened((last) => ({ reply: item, at: (last?.at ?? 0) + 1 }))
                  : undefined
              }
            />
          )}
          refreshing={refresh.refreshing}
          onRefresh={refresh.onRefresh}
          onEndReached={() => loadMore(replies)}
          ListHeaderComponent={
            <>
              <ThreadHead community={c} thread={thread} member={member} />
              <View className="flex-row items-center gap-2 border-b border-line py-1 pl-4">
                <Text accessibilityRole="header" className="flex-1 text-base font-black text-ink">
                  {t("thread.replies", { count: thread.replyCount })}
                </Text>
                <Button
                  testID="replies-order"
                  variant="ghost"
                  icon={<ArrowDownUp size={16} color={colors.ink} />}
                  onPress={() => setNewestFirst(!newestFirst)}
                >
                  {newestFirst ? t("reply.newest") : t("reply.oldest")}
                </Button>
              </View>
            </>
          }
          ListEmptyComponent={
            replies.isPending ? (
              <Spinner />
            ) : replies.isLoadingError ? (
              <LoadFailed
                error={replies.error}
                namespace={NS}
                retry={() => void replies.refetch()}
              />
            ) : (
              <Text className="px-4 py-8 text-center text-sm text-ink-soft">
                {t("reply.empty")}
              </Text>
            )
          }
          ListFooterComponent={
            <View className="pb-6">
              <LoadMore query={replies} />
            </View>
          }
        />
        <ReplyComposer
          thread={thread}
          member={member}
          timedOut={timeoutUntilMs(c?.viewer, Date.now()) > 0}
          replyTo={replyTo}
          onClearReplyTo={() => setReplyTo(null)}
        />
      </KeyboardAvoidingView>
      {c && opened && <ReplyMenu key={opened.at} community={c} reply={opened.reply} />}
    </SafeAreaView>
  );
}

/** The thread itself: who wrote it, its text, pictures and poll; reacting to it and following it. */
function ThreadHead({
  community: c,
  thread,
  member,
}: {
  community: community.Community | null | undefined;
  thread: community.Thread;
  member: boolean;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const subject = { type: common.SubjectType.COMMUNITY_THREAD, id: thread.id };
  const following = thread.viewer?.following ?? false;

  const follow = async () => {
    try {
      const answer = await asAccount(() =>
        boardClient().setThreadFollow({ threadId: thread.id, following: !following }),
      );
      if (!answer) return;
      const now = answer.following;
      patchThread(queryClient, thread.id, (each) =>
        each.viewer ? { ...each, viewer: { ...each.viewer, following: now } } : each,
      );
      void queryClient.invalidateQueries({ queryKey: communityKeys.followed });
    } catch (error) {
      complain(error);
    }
  };

  return (
    <View className="gap-3 border-b border-line bg-surface px-4 pt-4 pb-3">
      <View className="flex-row items-start gap-1">
        <View className="flex-1">
          <Byline
            author={thread.author}
            pseudonym={thread.pseudonym}
            mine={thread.viewer?.mine}
            at={thread.createdAt}
            edited={Boolean(thread.editedAt)}
          />
        </View>
        {c && <ThreadMenu community={c} thread={thread} />}
      </View>
      <ThreadFlags thread={thread} />
      <Text testID="thread-title" selectable className="text-xl font-black text-ink">
        {thread.title}
      </Text>
      {thread.state === community.PostState.HIDDEN && <HiddenNote reason={thread.hiddenReason} />}
      <PostBody text={thread.body} mentions={thread.mentions} />
      <TextLinkCard text={thread.body} preview={thread.linkPreview} />
      <PostImages images={thread.images} />
      {thread.stamp && <SentStamp stamp={thread.stamp} size={120} />}
      <PollCard thread={thread} canVote={member} />
      {thread.tags.length > 0 && (
        <Text className="text-sm font-bold text-brand">
          {thread.tags.map((tag) => `#${tag}`).join(" ")}
        </Text>
      )}
      <View className="flex-row items-center gap-4 pt-1">
        <View className="flex-1 flex-row">
          <ReactionBar subject={subject} testID="thread" />
        </View>
        {member && (
          <Button
            testID="thread-follow"
            size="sm"
            variant={following ? "secondary" : "ghost"}
            icon={
              following ? (
                <Bell size={16} color={colors.ink} />
              ) : (
                <BellOff size={16} color={colors.ink} />
              )
            }
            labels={[t("follow.following"), t("follow.action")]}
            onPress={() => void follow()}
          >
            {following ? t("follow.following") : t("follow.action")}
          </Button>
        )}
      </View>
    </View>
  );
}

/** Why only the staff and the author still see a post. */
function HiddenNote({ reason }: { reason: community.HiddenReason }) {
  const { t } = useTranslation(NS);
  return (
    <Text className="rounded-control bg-sun/30 px-3 py-2 text-xs font-bold text-ink">
      {t(reason === community.HiddenReason.MUTED_WORD ? "hidden.mutedWord" : "hidden.reports")}
    </Text>
  );
}

function ReplyRow({
  reply,
  lit,
  onReply,
  onMore,
}: {
  reply: community.Reply;
  /** The reply a link led to. */
  lit: boolean;
  /** Unset where the viewer may not reply. */
  onReply?(): void;
  onMore?(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const quoted = reply.replyTo;
  const quote = useTextInLine(quoted?.excerpt ?? "");
  return (
    <View
      testID={`reply-${reply.number}`}
      accessibilityState={lit ? { selected: true } : undefined}
      className={`gap-2 border-b border-line px-4 py-3 ${lit ? "bg-brand-soft" : ""}`}
    >
      <View className="flex-row items-start gap-1">
        <View className="flex-1">
          <Byline
            author={reply.author}
            pseudonym={reply.pseudonym}
            mine={reply.viewer?.mine}
            at={reply.createdAt}
            edited={Boolean(reply.editedAt)}
            extra={
              <>
                <Text className="text-xs font-bold text-ink-faint">{`#${reply.number}`}</Text>
                {reply.byThreadAuthor && (
                  <Text className="text-xs font-black text-brand">{t("reply.byThreadAuthor")}</Text>
                )}
              </>
            }
          />
        </View>
        {onMore && (
          <MoreButton
            testID={`reply-more-${reply.number}`}
            label={t("reply.more", { number: reply.number })}
            onPress={onMore}
          />
        )}
      </View>
      {reply.state === community.PostState.HIDDEN && <HiddenNote reason={reply.hiddenReason} />}
      {quoted && (
        <View className="rounded-control border-l-4 border-line bg-surface-2 px-3 py-1.5">
          <Text numberOfLines={2} className="text-xs text-ink-soft">
            {quoted.unavailable
              ? t("reply.quoteGone")
              : `${quoted.pseudonym ? pseudonymName(quoted.pseudonym, i18n.language) : nameOf({ user: quoted.author })}: ${quote}`}
          </Text>
        </View>
      )}
      <PostBody text={reply.body} mentions={reply.mentions} />
      <TextLinkCard text={reply.body} preview={reply.linkPreview} />
      <PostImages images={reply.images} />
      {reply.stamp && <SentStamp stamp={reply.stamp} size={96} />}
      <View className="flex-row items-center gap-2">
        <View className="flex-1 flex-row">
          <ReactionBar
            key={reply.id}
            subject={{ type: common.SubjectType.COMMUNITY_REPLY, id: reply.id }}
            testID={`reply-${reply.number}`}
          />
        </View>
        {onReply && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("reply.replyTo", { number: reply.number })}
            onPress={onReply}
            className="min-h-11 justify-center px-2"
          >
            <Text className="text-sm font-bold text-ink-soft">{t("reply.action")}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** Why a reply cannot be written here, from the server's `can_reply` and what the caller is. */
function cannotReplyKey(thread: community.Thread, member: boolean, timedOut: boolean): string {
  if (!member) return "reply.joinFirst";
  if (timedOut) return "reply.timedOut";
  if (thread.locked) return "reply.locked";
  if (thread.state === community.PostState.HIDDEN) return "reply.hiddenThread";
  return "reply.notAllowed";
}

function ReplyComposer({
  thread,
  member,
  timedOut,
  replyTo,
  onClearReplyTo,
}: {
  thread: community.Thread;
  member: boolean;
  timedOut: boolean;
  replyTo: community.Reply | null;
  onClearReplyTo(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [pickingStamp, setPickingStamp] = useState(false);
  const photos = usePhotoUploads(MAX_IMAGES);

  if (!thread.viewer?.canReply)
    return (
      <Text
        testID="reply-blocked"
        className="m-3 rounded-2xl bg-surface-2 px-4 py-3 text-center text-sm font-bold text-ink-soft"
      >
        {t(cannotReplyKey(thread, member, timedOut))}
      </Text>
    );

  const ready =
    (Boolean(body.trim()) || photos.photos.length > 0) && !photos.busy && !photos.failed;

  /** Sends what is written, or only `stamp` (a stamp goes out the moment it is picked). */
  const send = async (stamp?: common.StampRef) => {
    if ((!stamp && !ready) || sending) return;
    setSending(true);
    try {
      const answer = await asAccount(() =>
        boardClient().createReply({
          threadId: thread.id,
          body: stamp ? "" : body.trim(),
          assetIds: stamp ? [] : photos.assetIds,
          stampId: stamp?.id ?? "",
          replyToId: replyTo?.id ?? "",
        }),
      );
      if (!answer) return;
      const { reply } = answer;
      if (!stamp) {
        setBody("");
        photos.clear();
      }
      onClearReplyTo();
      if (reply) {
        upsertReply(queryClient, reply);
        if (reply.state === community.PostState.HIDDEN) toast(t("compose.held"));
      }
      void queryClient.invalidateQueries({ queryKey: communityKeys.thread(thread.shortId) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.thread(thread.id) });
    } catch (error) {
      complain(error);
    } finally {
      setSending(false);
    }
  };

  const replyName = replyTo
    ? replyTo.pseudonym
      ? pseudonymName(replyTo.pseudonym, i18n.language)
      : nameOf({ user: replyTo.author })
    : "";
  return (
    <View className="gap-1.5 border-t border-line bg-surface px-3 pt-2 pb-2">
      {thread.pseudonym && (
        <Text className="px-1 text-[11px] text-ink-soft">{`🎭 ${t("anonymous.replyHint")}`}</Text>
      )}
      {replyTo && (
        <View className="flex-row items-center gap-2 px-1">
          <Text numberOfLines={1} className="flex-1 text-xs font-bold text-brand">
            {t("compose.replyingTo", { number: replyTo.number, name: replyName })}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("compose.cancelReplyTo")}
            onPress={onClearReplyTo}
          >
            <X size={16} color={colors["ink-soft"]} />
          </Pressable>
        </View>
      )}
      <PhotoStrip photos={photos.photos} onRemove={photos.remove} everyone="fixed" />
      <View className="flex-row items-end gap-1">
        <Pressable
          testID="reply-add-photo"
          accessibilityRole="button"
          accessibilityLabel={t("compose.addImage")}
          disabled={photos.full}
          onPress={photos.pick}
          className={`size-11 items-center justify-center ${photos.full ? "opacity-40" : ""}`}
        >
          <ImagePlus size={22} color={colors.brand} />
        </Pressable>
        {photos.node}
        <Pressable
          testID="reply-add-stamp"
          accessibilityRole="button"
          accessibilityLabel={t("compose.stamp")}
          disabled={sending}
          onPress={() => setPickingStamp(true)}
          className="size-11 items-center justify-center"
        >
          <Sticker size={22} color={colors.brand} />
        </Pressable>
        <TextInput
          testID="reply-input"
          accessibilityLabel={t("compose.reply")}
          multiline
          maxLength={2000}
          value={body}
          onChangeText={setBody}
          placeholder={t("compose.replyPlaceholder")}
          placeholderTextColor={colors["ink-faint"]}
          className="max-h-32 min-h-11 flex-1 rounded-2xl bg-surface-2 px-4 py-2.5 text-base text-ink"
        />
        <Pressable
          testID="reply-send"
          accessibilityRole="button"
          accessibilityLabel={t("compose.send")}
          disabled={!ready || sending}
          onPress={() => void send()}
          className={`size-11 items-center justify-center rounded-full ${ready ? "bg-brand" : "bg-surface-3"}`}
        >
          <SendHorizontal size={20} color={ready ? colors["on-brand"] : colors["ink-faint"]} />
        </Pressable>
      </View>
      <StampPicker
        visible={pickingStamp}
        onPick={(stamp) => {
          setPickingStamp(false);
          void send(stamp);
        }}
        onClose={() => setPickingStamp(false)}
      />
    </View>
  );
}
