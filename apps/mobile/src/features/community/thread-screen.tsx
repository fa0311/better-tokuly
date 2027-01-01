import { useQueryClient } from "@tanstack/react-query";
import { common, community, toMillis } from "@tokuly/api";
import { showsAtOnce } from "@tokuly/core/arrivals";
import {
  communityKeys,
  isMember,
  patchThread,
  postedAnswer,
  postReply,
  pseudonymName,
  REPLY_BODY_LENGTH,
  readThread,
  replyArrivals,
  timeoutUntilMs,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { draftKey } from "@tokuly/core/drafts";
import {
  type MiniAppPlace,
  type OfferedCommand,
  threadPlace,
  typedCommand,
} from "@tokuly/core/miniapps";
import { router, Stack } from "expo-router";
import { ArrowDownUp, Bell, BellOff, ImagePlus, VenetianMask } from "lucide-react-native";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { ArrivedPill, useArrivals } from "#/components/arrivals";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { useNameOf } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { AsksOverAttached } from "#/components/leave-guard";
import { FlashList, useListScroller } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import {
  type LineMenuContent,
  LineMenus,
  MessageComposer,
  MessageLine,
  useComposerField,
  usePeopleSuggestions,
} from "#/components/message";
import { Notice } from "#/components/notice";
import { NotRead, notRead, Skeleton, Spinner } from "#/components/page";
import type { Part } from "#/components/reveal";
import { SafeAreaView } from "#/components/safe-area";
import { STAYS_CLEAR, useFootBar } from "#/components/stands-on-top";
import { toast } from "#/components/toast";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useTextInLine } from "#/features/engagement/link-card";
import { ReactionBar } from "#/features/engagement/reactions";
import { PhotoStrip } from "#/features/media/photo-strip";
import { usePhotoUploads } from "#/features/media/photos";
import { commandSuggestions, openCommand, useCommands } from "#/features/miniapps/commands";
import { SentStamp } from "#/features/stamps/sent-stamp";
import { errorMessage } from "#/lib/errors";
import { useLookedAt } from "#/lib/looked-at";
import { useLeavesOnceGone } from "#/lib/once-gone";
import { usePullRefresh } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import {
  asAccount,
  boardClient,
  itemsOf,
  MAX_IMAGES,
  NS,
  useChannels,
  useCommunity,
  useReplies,
  useThread,
} from "./data";
import { Byline, ChannelChip, PostFace, PostMarks, PostName, TagList, ThreadFlags } from "./parts";
import { ThreadPoll } from "./poll";
import { PostBody, PostImages } from "./post-body";
import { ThreadMenu, useReplyMenu } from "./post-menu";
import { SlowModeLine, useSlowMode, useSlowWait } from "./slow-mode";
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
  const footBar = useFootBar();
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const c = useCommunity(handle).data;
  useCommunitySubject(c);
  useCommunityTopic(c);
  const query = useThread(threadId);
  const { shown: thread, leaving, leave } = useLeavesOnceGone(query.data);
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
  // Oldest first, a new one goes to the end and moves nothing.
  const live = useArrivals(listed, `${threadId}:${newestFirst}`);
  const { height } = useWindowDimensions();
  /** Where the replies start, for whether that is in view. */
  const start = useRef<Part>(null);
  const hears = useEffectEvent((reply: community.Reply) => {
    if (!newestFirst || reply.threadId !== thread?.id) return;
    const top = start.current?.getBoundingClientRect().top;
    const own = reply.viewer?.mine ?? false;
    const below = top !== undefined && top >= height;
    if (!showsAtOnce({ own, empty: listed.length === 0, below })) live.waits(reply.id);
  });
  useEffect(() => replyArrivals.hear((reply) => hears(reply)), []);
  // With the start in view, what is let in shows there; further down, nothing moves.
  const [head, setHead] = useState(0);
  const [atStart, setAtStart] = useState(!linkedReplyId);
  const { list, scroller } = useListScroller<community.Reply>();
  const refresh = usePullRefresh(async () => {
    live.letIn();
    await Promise.all([query.refetch(), replies.refetch()]);
  });
  const [replyTo, setReplyTo] = useState<community.Reply | null>(null);
  const menu = useReplyMenu(c ?? undefined, thread?.viewer?.canReply ? setReplyTo : undefined);
  const member = isMember(c ?? undefined);
  const threadUuid = thread?.id;
  const unread = thread?.viewer?.unread ?? false;

  // Opening a thread reads it, and so does looking at it as a reply comes.
  const lookedAt = useLookedAt();
  const unreadReplies = thread?.viewer?.unreadReplyCount;
  // Again for a reply that comes while the ones before it are being read.
  useEffect(() => {
    if (!lookedAt || !thread || !member || !unread) return;
    readThread(queryClient, boardClient, thread).catch(() => {});
  }, [lookedAt, threadUuid, member, unread, unreadReplies, queryClient]);

  // Taken down while it was open: what was read of it does not stay.
  if (!thread || (!leaving && (notRead(query) || (c && thread.communityId !== c.id))))
    return (
      <View className="flex-1 bg-bg" testID="thread-missing">
        <NotRead
          query={query}
          namespace={NS}
          gone={
            c && (
              <Button onPress={() => router.replace(`/g/${c.handle}`)}>
                {t("thread.toCommunity")}
              </Button>
            )
          }
        />
      </View>
    );
  if (searching) return <Spinner />;

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="thread-screen">
      <Stack.Screen options={{ title: c?.name ?? "" }} />
      <KeyboardAvoidingView className="flex-1" keepsFootOf={scroller}>
        <LineMenus holds={(id) => id === thread.id || listed.some((reply) => reply.id === id)}>
          <FlashList
            ref={list}
            data={live.shown}
            maintainVisibleContentPosition={{ disabled: atStart }}
            onScroll={({ nativeEvent }) => setAtStart(nativeEvent.contentOffset.y <= head)}
            initialScrollIndex={linkedAt < 0 ? undefined : linkedAt}
            keyExtractor={(reply) => reply.id}
            renderItem={({ item }) => (
              <ReplyRow
                reply={item}
                lit={item.id === linkedReplyId}
                place={thread && threadPlace(thread)}
                menu={c ? () => menu.of(item) : undefined}
              />
            )}
            refreshing={refresh.refreshing}
            onRefresh={refresh.onRefresh}
            onEndReached={() => loadMore(replies)}
            ListHeaderComponent={
              <View onLayout={({ nativeEvent }) => setHead(nativeEvent.layout.height)}>
                <ThreadHead
                  community={c}
                  thread={thread}
                  member={member}
                  onDeleted={() => leave(() => router.dismissTo(`/g/${c?.handle ?? handle}`))}
                />
                <View className="flex-row items-center gap-2 border-b border-line py-1 pl-4">
                  <Heading level={3} inLine="fills">
                    {t("thread.replies", { count: thread.replyCount })}
                  </Heading>
                  <Button
                    testID="replies-order"
                    variant="ghost"
                    icon={<ArrowDownUp size={16} color={colors.ink} />}
                    onPress={() => setNewestFirst(!newestFirst)}
                  >
                    {newestFirst ? t("reply.newest") : t("reply.oldest")}
                  </Button>
                </View>
                <View ref={start} collapsable={false} className="py-2">
                  <ArrivedPill
                    testID="replies-arrived"
                    label={
                      live.arrived > 0 && t("comments:replies.arrived", { count: live.arrived })
                    }
                    onShow={() => {
                      setAtStart(true);
                      live.letIn();
                    }}
                  />
                </View>
              </View>
            }
            ListEmptyComponent={
              notRead(replies) ? (
                <NotRead query={replies} loading={<Spinner />} namespace={NS} />
              ) : (
                <Text className="px-4 py-8 text-center text-sm text-ink-soft">
                  {t("reply.empty")}
                </Text>
              )
            }
            ListFooterComponent={
              <View style={{ paddingBottom: STAYS_CLEAR }}>
                <LoadMore query={replies} />
              </View>
            }
          />
        </LineMenus>
        <View onLayout={footBar}>
          <ReplyComposer
            community={c ?? undefined}
            thread={thread}
            member={member}
            timedOut={timeoutUntilMs(c?.viewer, Date.now()) > 0}
            replyTo={replyTo}
            onClearReplyTo={() => setReplyTo(null)}
          />
        </View>
      </KeyboardAvoidingView>
      {menu.sheets}
    </SafeAreaView>
  );
}

/** The thread itself: who wrote it, its text, pictures and poll; reacting to it and following it. */
function ThreadHead({
  community: c,
  thread,
  member,
  onDeleted,
}: {
  community: community.Community | null | undefined;
  thread: community.Thread;
  member: boolean;
  onDeleted(): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const withEmoji = useEmojiText();
  const [sending, setSending] = useState(false);
  const subject = { type: common.SubjectType.COMMUNITY_THREAD, id: thread.id };
  const following = thread.viewer?.following ?? false;
  // Unread is quiet: the thread is read and answered without the name of its channel.
  const channels = useChannels(c?.id ?? "", Boolean(c));
  const channel = channels.data?.find((each) => each.id === thread.channelId);

  const follow = async () => {
    setSending(true);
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
      say(COMMUNITY_ANSWERS, now ? "follow.on" : "follow.off");
    } catch (error) {
      complain(error);
    } finally {
      setSending(false);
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
            at={toMillis(thread.createdAt)}
            edited={Boolean(thread.editedAt)}
          />
        </View>
        {c && <ThreadMenu community={c} thread={thread} onDeleted={onDeleted} />}
      </View>
      <View className="min-h-6 flex-row flex-wrap gap-1.5">
        {channels.isLoading && <Skeleton className="h-6 w-20 rounded-full" />}
        {c && channel && (
          <Pressable
            testID="thread-channel-open"
            accessibilityRole="link"
            hitSlop={8}
            onPress={() => router.push(`/g/${c.handle}?channel=${channel.id}`)}
          >
            <ChannelChip channel={channel} />
          </Pressable>
        )}
        <ThreadFlags thread={thread} />
      </View>
      <Heading level={1} selectable testID="thread-title">
        {withEmoji(thread.title, 24)}
      </Heading>
      {thread.state === community.PostState.HIDDEN && <HiddenNote reason={thread.hiddenReason} />}
      <PostBody
        text={thread.body}
        mentions={thread.mentions}
        preview={thread.linkPreview}
        card={thread.miniAppCard}
        place={threadPlace(thread)}
      />
      <PostImages images={thread.images} mine={thread.viewer?.mine ?? false} />
      {thread.stamp && <SentStamp stamp={thread.stamp} size={120} />}
      {c && thread.poll && (
        <ThreadPoll
          community={c}
          thread={thread}
          poll={thread.poll}
          canVote={member && timeoutUntilMs(c.viewer, Date.now()) === 0}
        />
      )}
      <TagList tags={thread.tags} />
      <View className="flex-row pt-1">
        <ReactionBar subject={subject} testID="thread">
          {member && (
            <Button
              testID="thread-follow"
              size="sm"
              variant={following ? "secondary" : "ghost"}
              loading={sending}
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
        </ReactionBar>
      </View>
    </View>
  );
}

/** Why only the staff and the author still see a post. */
function HiddenNote({ reason }: { reason: community.HiddenReason }) {
  const { t } = useTranslation(NS);
  return (
    <Notice tone="warn">
      {t(reason === community.HiddenReason.MUTED_WORD ? "hidden.mutedWord" : "hidden.reports")}
    </Notice>
  );
}

function ReplyRow({
  reply,
  lit,
  place,
  menu,
}: {
  reply: community.Reply;
  /** The reply a link led to. */
  lit: boolean;
  /** The thread, for a mini app opened from the reply. */
  place: MiniAppPlace | undefined;
  menu?(): LineMenuContent;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const quoted = reply.replyTo;
  const quote = useTextInLine(quoted?.excerpt ?? "");
  const withEmoji = useEmojiText();
  return (
    <MessageLine
      look="post"
      testID={`reply-${reply.number}`}
      menuTestID={`reply-more-${reply.number}`}
      menuLabel={t("reply.more", { number: reply.number })}
      replyLabel={t("reply.replyTo", { number: reply.number })}
      // Held back, it stands in a frame of its own; its words stay in line with the others'.
      className={
        reply.state === community.PostState.HIDDEN
          ? "mx-2 my-1 rounded-card border-2 border-dashed border-coral px-1.5 py-1.5"
          : "border-b border-line px-4 py-3"
      }
      lit={lit}
      face={<PostFace author={reply.author} pseudonym={reply.pseudonym} />}
      name={<PostName author={reply.author} pseudonym={reply.pseudonym} />}
      badges={
        <>
          <PostMarks pseudonym={reply.pseudonym} mine={reply.viewer?.mine} />
          {reply.byThreadAuthor && <Chip tone="lime">{t("reply.byThreadAuthor")}</Chip>}
          <Text className="text-xs font-bold text-ink-faint">{`#${reply.number}`}</Text>
        </>
      }
      time={reply.createdAt && toMillis(reply.createdAt)}
      edited={Boolean(reply.editedAt)}
      menu={menu}
      foot={
        <ReactionBar
          key={reply.id}
          subject={{ type: common.SubjectType.COMMUNITY_REPLY, id: reply.id }}
          testID={`reply-${reply.number}`}
        />
      }
    >
      {(press) => (
        <>
          {reply.state === community.PostState.HIDDEN && <HiddenNote reason={reply.hiddenReason} />}
          {quoted && (
            <View className="rounded-control border-l-4 border-line bg-surface-2 px-3 py-1.5">
              <Text numberOfLines={2} className="text-xs text-ink-soft">
                {quoted.unavailable
                  ? t("reply.quoteGone")
                  : withEmoji(
                      `${quoted.pseudonym ? pseudonymName(quoted.pseudonym, i18n.language) : nameOf({ user: quoted.author })}: ${quote}`,
                      14,
                    )}
              </Text>
            </View>
          )}
          <PostBody
            text={reply.body}
            mentions={reply.mentions}
            preview={reply.linkPreview}
            card={reply.miniAppCard}
            place={place}
            onLongPress={press}
          />
          <PostImages
            images={reply.images}
            mine={reply.viewer?.mine ?? false}
            onLongPress={press}
          />
          {reply.stamp && <SentStamp stamp={reply.stamp} size={96} onLongPress={press} />}
        </>
      )}
    </MessageLine>
  );
}

/** Why a reply cannot be written here, from the server's `can_reply` and what the caller is. */
function cannotReplyKey(thread: community.Thread, member: boolean, timedOut: boolean): string {
  if (thread.locked) return "reply.locked";
  if (!member) return "reply.joinFirst";
  if (timedOut) return "reply.timedOut";
  if (thread.state === community.PostState.HIDDEN) return "reply.hiddenThread";
  return "reply.notAllowed";
}

function ReplyComposer({
  community: c,
  thread,
  member,
  timedOut,
  replyTo,
  onClearReplyTo,
}: {
  community: community.Community | undefined;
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
  const field = useComposerField({
    draft: draftKey.thread(thread.id),
    completes: { mentions: "handles", commands: true },
  });
  const body = field.text;
  const people = usePeopleSuggestions(field);
  const [sending, setSending] = useState(false);
  // Someone pressed "reply": the field is ready to write in.
  useEffect(() => {
    if (replyTo) field.focus();
  }, [replyTo]);
  const photos = usePhotoUploads(MAX_IMAGES);
  const channel = useChannels(c?.id ?? "", Boolean(c)).data?.find(
    (each) => each.id === thread.channelId,
  );
  const wait = useSlowWait(channel?.id);
  // `/name …` opens a mini app and posts nothing, as in a chat: slow mode does not hold it up, and with a picture it is its words.
  const mayBeCommand = photos.photos.length === 0 && typedCommand(body) !== undefined;
  const commands = useCommands(mayBeCommand);
  const command = mayBeCommand ? commands.known(body) : undefined;
  /** Whether it is a command is being read: it is not sent yet. */
  const [reading, setReading] = useState(false);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);
  const open = (offered: OfferedCommand) => {
    // Left meanwhile: nothing opens over where the person is now, and what was typed is the thread's draft.
    if (!here.current) return;
    field.sent();
    openCommand(offered, body, { kind: "thread", id: thread.id });
  };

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
    (Boolean(body.trim()) || photos.photos.length > 0) &&
    !photos.busy &&
    !photos.failed &&
    !reading;

  /** Sends what is written, or only `stamp` (a stamp goes out the moment it is picked). */
  const send = async (stamp?: common.StampRef) => {
    if ((!stamp && !ready) || sending) return;
    setSending(true);
    try {
      const reply = await postReply(
        queryClient,
        { thread, community: c, channel },
        () =>
          asAccount(() =>
            boardClient().createReply({
              threadId: thread.id,
              body: stamp ? "" : body.trim(),
              assetIds: stamp ? [] : photos.assetIds,
              stampId: stamp?.id ?? "",
              replyToId: replyTo?.id ?? "",
            }),
          ),
        useSlowMode.setState,
      );
      if (!reply) return;
      if (!stamp) {
        field.sent();
        photos.clear();
      }
      onClearReplyTo();
      say(COMMUNITY_ANSWERS, postedAnswer(reply, "reply"));
    } catch (error) {
      complain(error);
    } finally {
      setSending(false);
    }
  };

  const submit = async () => {
    if (mayBeCommand) {
      setReading(true);
      const offered = await commands.find(body).finally(() => setReading(false));
      if (offered) return open(offered);
    }
    await send();
  };

  const replyName = replyTo
    ? replyTo.pseudonym
      ? pseudonymName(replyTo.pseudonym, i18n.language)
      : nameOf({ user: replyTo.author })
    : "";
  return (
    <>
      <MessageComposer
        field={field}
        label={t("compose.reply")}
        placeholder={t("compose.replyPlaceholder")}
        sendLabel={t("compose.send")}
        max={REPLY_BODY_LENGTH}
        inputMax={REPLY_BODY_LENGTH}
        suggestions={
          mayBeCommand ? [...people, ...commandSuggestions(field, commands.miniApps, open)] : people
        }
        adds={[
          {
            key: "photo",
            label: t("compose.addImage"),
            icon: ImagePlus,
            disabled: photos.full,
            onPress: photos.pick,
          },
        ]}
        stamp={{ onPick: (stamp) => void send(stamp), disabled: wait > 0 || sending }}
        about={
          replyTo
            ? {
                kind: "reply",
                title: t("compose.replyingTo", { number: replyTo.number, name: replyName }),
                body: replyTo.body,
                onCancel: onClearReplyTo,
              }
            : undefined
        }
        above={
          (thread.pseudonym || channel) && (
            <>
              {thread.pseudonym && (
                <View className="flex-row items-center gap-1.5 px-1">
                  <VenetianMask size={16} color={colors["ink-soft"]} />
                  <Text className="min-w-0 flex-1 text-xs font-bold text-ink-soft">
                    {t("anonymous.replyHint")}
                  </Text>
                </View>
              )}
              {channel && <SlowModeLine channel={channel} wait={wait} />}
            </>
          )
        }
        attached={
          photos.photos.length > 0 && (
            <PhotoStrip photos={photos.photos} onRemove={photos.remove} everyone="fixed" />
          )
        }
        wait={
          wait > 0 && !command ? (
            <Button testID="slow-mode-wait" disabled>
              {t("slow.button", { count: wait })}
            </Button>
          ) : undefined
        }
        canSend={ready}
        sending={sending}
        onSend={() => void submit()}
      />
      {photos.node}
      <AsksOverAttached attached={photos.photos.length > 0} />
    </>
  );
}
