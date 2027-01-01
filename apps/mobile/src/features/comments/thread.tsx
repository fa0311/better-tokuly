import { useQueryClient } from "@tanstack/react-query";
import { common, engagement, toMillis } from "@tokuly/api";
import { NONE_WAITING, shownOf, showsAtOnce, type Waiting } from "@tokuly/core/arrivals";
import { deletionLead } from "@tokuly/core/comments";
import { COMMENTS_ANSWERS } from "@tokuly/core/comments/answers";
import { holdsReply, isOwnArriving, rereadLikes, threadUuid } from "@tokuly/core/comments/thread";
import { compactCount, type Subject, subjectTopic } from "@tokuly/core/engagement";
import { durationClock, formatNumber } from "@tokuly/core/format";
import { sameAuthor } from "@tokuly/core/identity";
import { Clock, Heart, type LucideIcon, Pin, ThumbsDown, ThumbsUp } from "lucide-react-native";
import { memo, useContext, useEffect, useEffectEvent, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { ArrivedPill, useArrivals } from "#/components/arrivals";
import { Heading } from "#/components/block";
import { Chip } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { HeldBack, HeldScope, useHeld } from "#/components/held";
import { type IdentityProps, UserFace, UserName, useNameOf } from "#/components/identity";
import { KeepsPlace, PagePlace } from "#/components/keep-place";
import { FlashList, useListScroller } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import {
  copyLine,
  type LineAction,
  type LineMenuContent,
  LineMenus,
  MessageLine,
  TIGHT_SLOP,
  useTightLine,
} from "#/components/message";
import { EmptyState, NotRead, Spinner } from "#/components/page";
import { type Part, Reveal, useReveal } from "#/components/reveal";
import { loadEngagement } from "#/features/engagement/data";
import { TextLinkCard } from "#/features/engagement/link-card";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useMe } from "#/features/session/store";
import { SentStamp } from "#/features/stamps/sent-stamp";
import { useCardTopic } from "#/lib/card-topic";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { CommentText } from "./comment-text";
import { CommentComposer, type CommentVideo } from "./composer";
import {
  type CommentOrder,
  useCommentActions,
  useCommentIdentities,
  useLiveThread,
  useReplies,
  useThread,
} from "./data";
import { EditCommentSheet } from "./edit-sheet";
import { useDecision } from "./moderation";
import { CommentPicture } from "./picture";

export interface ThreadProps {
  subject: Subject;
  /** Who made what is commented on: their own comments are marked. */
  subjectAuthor?: IdentityProps["author"];
  /** The player of the video the comments are about: a comment can carry a moment of it. */
  playing?: CommentVideo;
  /** The channel new comments are from unless another is chosen. */
  defaultChannelId?: string;
  /** Something the thread changed that its page counts too (a plan's row). */
  onChanged?(): void;
  /**
   * `sheet`: the list scrolls in a box of its own and the field sits under it,
   * as in a sheet over a short; `page`: the field first, then the list, in
   * the page's own scrolling.
   */
  layout?: "page" | "sheet";
  /**
   * What the thread says when it takes no comments, instead of "comments are
   * off": a page whose content is answered its own way and keeps the
   * comments written before readable (a note's earlier comments).
   */
  closedNotice?: string;
  /** The comment the address led to: first in the list and lit, with the reply it is about under it. */
  linked?: Linked;
}

export interface Linked {
  root: engagement.Comment;
  reply?: engagement.Comment;
}

/**
 * The comments of any subject, the same everywhere in the app (`CommentThread`
 * in a page, `CommentsSheet` in a sheet): top or newest first, a field to write while the
 * subject takes comments, one level of replies opened on demand, and on each
 * comment what the viewer may do: like it, answer, change, pin, hide or delete it.
 */
export function Thread({
  subject,
  subjectAuthor,
  onChanged,
  layout = "page",
  closedNotice,
  linked,
  playing,
  defaultChannelId,
}: ThreadProps) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(["comments", "message"]);
  const { height } = useWindowDimensions();
  const me = useMe();
  const signedIn = me !== null;
  const [order, setOrder] = useState<CommentOrder>("top");
  const [replyTo, setReplyTo] = useState<engagement.Comment>();
  const [editing, setEditing] = useState<engagement.Comment>();
  const [reporting, setReporting] = useState<engagement.Comment>();
  const thread = useThread(subject, order);
  // Unread is quiet: the comment is written as oneself without the channels.
  const identities = useCommentIdentities(signedIn);
  // In a page, what stands under it waits until its first comments, and the line for who signs, have their size.
  useHeld({ isLoading: layout === "page" && (thread.isLoading || identities.isLoading) });
  const actions = useCommentActions(subject, onChanged);
  // Of what a mutation hands out, what is the same at every draw.
  const { mutateAsync: sendDecision } = useDecision();
  const first = thread.data?.pages[0];
  const open = first?.commentsEnabled ?? true;
  const listed = thread.data?.pages.flatMap((page) => page.comments) ?? [];
  /** The start of a page's list, for whether it is in view. */
  const start = useRef<Part>(null);
  /** One's own is on its way: its push may come before its answer. */
  const writing = useRef(false);
  /** The reply just written: under the replies there are, it can be below the edge. */
  const [answered, setAnswered] = useState<string>();
  const live = useArrivals(listed);
  const { shown: read, arrived } = live;
  useLiveThread(
    subject,
    threadUuid(subject, listed),
    first?.viewerCanModerate ?? false,
    (comment, parentId) => {
      const top = layout === "page" ? start.current?.getBoundingClientRect().top : undefined;
      const own = isOwnArriving(comment, { writing: writing.current, myId: me?.user?.id });
      const empty = !parentId && listed.length === 0;
      const below = !parentId && top !== undefined && top >= height;
      if (!showsAtOnce({ own, empty, below })) live.waits(comment.id, parentId);
    },
  );
  const comments =
    linked && thread.data
      ? [
          read.find((comment) => comment.id === linked.root.id) ?? linked.root,
          ...read.filter((comment) => comment.id !== linked.root.id),
        ]
      : read;
  const queryClient = useQueryClient();
  const holds = (id: string) =>
    comments.some((comment) => comment.id === id) ||
    linked?.reply?.id === id ||
    holdsReply(queryClient, subject, id);
  const { list, scroller } = useListScroller<engagement.Comment>();
  const reveal = useReveal(scroller);
  // Where the list begins, what was just written shows above the rest; further down, nothing moves.
  const [atStart, setAtStart] = useState(true);
  const page = useRef<KeepsPlace>(null);
  const choose = (next: CommentOrder) => {
    page.current?.letGo();
    live.letIn();
    setAtStart(true);
    setOrder(next);
  };
  const total = Number(first?.totalCount ?? 0);

  const confirmRemove = (comment: engagement.Comment) =>
    void confirm({
      title: t("confirm.deleteTitle"),
      description: deletionLead(t, comment.replyCount),
      confirmLabel: t("message:actions.delete"),
      danger: true,
      send: () => actions.remove(comment),
    });
  const confirmBlock = (comment: engagement.Comment) =>
    void confirm({
      title: t("confirm.blockTitle", { name: nameOf(comment) }),
      description: t("confirm.blockBody"),
      confirmLabel: t("message:actions.block"),
      danger: true,
      send: () => decide("block", comment),
    });
  const decide = (choice: "hide" | "block", comment: engagement.Comment) =>
    sendDecision({ decision: choice, comment }, { onSuccess: actions.recount });
  const pin = async (comment: engagement.Comment) => {
    if (await actions.pin(comment, !comment.pinned))
      say(COMMENTS_ANSWERS, comment.pinned ? "toast.unpinned" : "toast.pinned");
  };
  /** What the viewer may do to a comment. */
  const menuOf = (comment: engagement.Comment): LineMenuContent => {
    const { viewer } = comment;
    const published =
      comment.status !== engagement.CommentStatus.HELD &&
      comment.status !== engagement.CommentStatus.HIDDEN;
    const others = viewer?.canModerate && !viewer.isAuthor;
    const offered: (LineAction | false | undefined)[] = [
      open && signedIn && { key: "reply", onPress: () => setReplyTo(comment) },
      ...copyLine(comment.text),
      open && viewer?.canEdit && { key: "edit", onPress: () => setEditing(comment) },
      viewer?.canModerate &&
        !comment.parentId &&
        published && {
          key: comment.pinned ? "unpin" : "pin",
          onPress: () => void pin(comment),
        },
      others &&
        published && { key: "hide", onPress: () => void decide("hide", comment).catch(() => {}) },
      others && { key: "block", onPress: () => confirmBlock(comment) },
      !viewer?.isAuthor && {
        key: "report",
        onPress: () => setReporting(comment),
      },
      viewer?.canDelete && { key: "delete", onPress: () => confirmRemove(comment) },
    ];
    return {
      id: comment.id,
      title: nameOf(comment),
      description: comment.text.slice(0, 80),
      actions: offered.filter((action) => action !== false && action !== undefined),
    };
  };

  const composer =
    thread.data && !open ? (
      <Text
        testID="comments-off"
        className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft"
      >
        {closedNotice ?? t("disabled")}
      </Text>
    ) : signedIn ? (
      <CommentComposer
        look={layout === "sheet" ? "line" : "box"}
        replyTo={replyTo}
        playing={playing}
        defaultChannelId={defaultChannelId}
        subject={subject}
        onReplied={() => setReplyTo(undefined)}
        onSend={async (draft) => {
          writing.current = true;
          const written = await actions.write(draft);
          writing.current = false;
          if (!written) return false;
          // Held for the owner's review: it shows once approved.
          if (written.comment?.status === engagement.CommentStatus.HELD)
            say(COMMENTS_ANSWERS, "composer.held");
          if (draft.parentId) setAnswered(written.comment?.id);
          return true;
        }}
      />
    ) : null;

  // Made here and not in each row: a row that is given the same as before is not drawn again.
  const react = (comment: engagement.Comment, kind: engagement.ReactionKind | undefined) =>
    void actions.react(comment, kind);
  const heart = (comment: engagement.Comment) => void actions.heart(comment, !comment.hearted);
  const row = (comment: engagement.Comment) => (
    <CommentRow
      key={comment.id}
      subject={subject}
      comment={comment}
      subjectAuthor={subjectAuthor}
      playing={playing}
      waiting={live.waiting}
      letIn={live.letIn}
      menuOf={menuOf}
      onReact={react}
      onHeart={heart}
      lit={comment.id === linked?.root.id && !linked.reply}
      linkedReply={comment.id === linked?.root.id ? linked.reply : undefined}
      answered={answered}
    />
  );
  // Before the rows, or instead of them: still reading, the read failed, nobody wrote yet.
  const state = thread.isPending ? (
    <Spinner />
  ) : thread.isLoadingError && comments.length === 0 ? (
    <NotRead testID="comments-failed" query={thread} loading={null} namespace="comments" />
  ) : comments.length === 0 && open ? (
    <EmptyState emoji="💬" title={t("empty.title")} body={t("empty.body")} />
  ) : null;

  const pill = (
    <ArrivedPill
      testID="comments-arrived"
      label={arrived > 0 && t("arrived", { count: arrived })}
      within={layout === "page" ? start : undefined}
      className="mb-2"
      onShow={() => {
        page.current?.letGo();
        setAtStart(true);
        live.letIn();
      }}
    />
  );

  const header = (
    <View className="flex-row items-center gap-3">
      <Heading oneLine inLine="fills">
        {t("title")}
        {total > 0 && (
          <Text className="text-base font-bold text-ink-soft">
            {"  "}
            {t("count", { formatted: formatNumber(i18n.language, total) })}
          </Text>
        )}
      </Heading>
      {/* At the end of the line: the number of comments comes later and moves nothing. */}
      <ChoiceChips<CommentOrder>
        wrap
        label={t("common:choose.order")}
        testID="comments-order"
        value={order}
        onChange={choose}
        options={[
          { value: "top", label: t("sort.top") },
          { value: "new", label: t("sort.new") },
        ]}
      />
    </View>
  );

  const sheets = (
    <>
      {editing && (
        <EditCommentSheet
          key={editing.id}
          comment={editing}
          save={actions.edit}
          onClose={() => setEditing(undefined)}
        />
      )}
      <ReportSheet
        subject={reporting ? { type: common.SubjectType.COMMENT, id: reporting.id } : null}
        label={reporting && `${nameOf(reporting)}: ${reporting.text.slice(0, 80)}`}
        onClose={() => setReporting(undefined)}
      />
    </>
  );

  if (layout === "sheet")
    return (
      <View testID="comment-thread" className="h-[520px] flex-shrink gap-3">
        <View className="px-4">{header}</View>
        <Reveal value={reveal}>
          <LineMenus holds={holds}>
            <View className="flex-1">
              <PagePlace scroller={scroller}>
                <FlashList
                  // Another order begins at its start.
                  key={order}
                  ref={list}
                  maintainVisibleContentPosition={{ disabled: atStart }}
                  onScroll={({ nativeEvent }) => setAtStart(nativeEvent.contentOffset.y <= 0)}
                  contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 8 }}
                  ItemSeparatorComponent={() => <View className="h-1" />}
                  ListHeaderComponent={pill}
                  data={comments}
                  keyExtractor={(comment) => comment.id}
                  renderItem={({ item }) => row(item)}
                  ListEmptyComponent={state ?? undefined}
                  onEndReached={() => loadMore(thread)}
                  onEndReachedThreshold={0.5}
                  ListFooterComponent={<LoadMore query={thread} />}
                />
              </PagePlace>
            </View>
          </LineMenus>
        </Reveal>
        <HeldScope>
          <HeldBack>{composer}</HeldBack>
        </HeldScope>
        {sheets}
      </View>
    );

  return (
    <View testID="comment-thread" className="gap-4">
      {header}
      <HeldScope>
        <HeldBack className="gap-4">
          {composer}
          <LineMenus holds={holds}>
            <View ref={start} collapsable={false} className="-mt-2">
              {pill}
              {state ?? (
                <KeepsPlace ref={page}>
                  <View className="gap-1">
                    {comments.map(row)}
                    <LoadMore query={thread} button />
                  </View>
                </KeepsPlace>
              )}
            </View>
          </LineMenus>
        </HeldBack>
      </HeldScope>
      {sheets}
    </View>
  );
}

/**
 * One comment: who wrote it and when, its text, stamp and picture, its likes, its replies and its menu. Drawn again only
 * when something it is given changed: a thread can have hundreds.
 */
const CommentRow = memo(DrawnComment);
function DrawnComment({
  subject,
  comment,
  subjectAuthor,
  playing,
  menuOf,
  onReact,
  onHeart,
  waiting = NONE_WAITING,
  letIn,
  reply = false,
  lit = false,
  linkedReply,
  answered,
}: {
  subject: Subject;
  comment: engagement.Comment;
  subjectAuthor?: IdentityProps["author"];
  playing?: CommentVideo;
  menuOf(comment: engagement.Comment): LineMenuContent;
  onReact(comment: engagement.Comment, kind: engagement.ReactionKind | undefined): void;
  onHeart(comment: engagement.Comment): void;
  /** The replies that arrived and are not shown yet, and what shows them (`useLiveThread`). */
  waiting?: Waiting;
  letIn?(parentId: string): void;
  reply?: boolean;
  /** The comment the address led to. */
  lit?: boolean;
  /** The reply the address led to: open from the start, right under what it answers. */
  linkedReply?: engagement.Comment;
  /** The reply the viewer just wrote: brought into view where its replies are open. */
  answered?: string;
}) {
  const queryClient = useQueryClient();
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("comments");
  const tight = useTightLine();
  const { colors } = useTheme();
  const [showReplies, setShowReplies] = useState(Boolean(linkedReply));
  const replies = useReplies(subject, comment.id, showReplies);
  const child = (each: engagement.Comment, linked = false) => (
    <CommentRow
      key={each.id}
      subject={subject}
      comment={each}
      subjectAuthor={subjectAuthor}
      playing={playing}
      menuOf={menuOf}
      onReact={onReact}
      onHeart={onHeart}
      reply
      lit={linked}
      answered={answered}
    />
  );
  const { shown: answers, arrived } = shownOf(
    replies.data?.pages.flatMap((page) => page.replies) ?? [],
    waiting,
  );
  // Under a long comment the one the address led to can be below the edge: brought into view once.
  const row = useRef<Part>(null);
  const reveal = useContext(Reveal);
  const revealed = useRef(false);
  const mine = reply && answered === comment.id;
  const show = useEffectEvent(() => row.current && reveal(row.current));
  useEffect(() => {
    if (!mine) return;
    // The list takes its new height first: before that there is nothing to scroll to.
    const frame = requestAnimationFrame(() => show());
    return () => cancelAnimationFrame(frame);
  }, [mine]);
  const held = comment.status === engagement.CommentStatus.HELD;
  // Its likes, as others give them: also those given before the topic is followed.
  useCardTopic(
    comment.status === engagement.CommentStatus.PUBLISHED
      ? subjectTopic(common.SubjectType.COMMENT, comment.id)
      : undefined,
    () => {
      // A read that fails only delays the numbers until the next push.
      rereadLikes(queryClient, loadEngagement, subject, comment.id).catch(() => {});
    },
    true,
  );
  const { stamp } = comment;
  return (
    <MessageLine
      look="post"
      ref={row}
      testID={`comment-${comment.id}`}
      menuTestID={`comment-more-${comment.id}`}
      menuLabel={t("actions.moreOf", { name: nameOf(comment) })}
      replyTestID={`comment-reply-${comment.id}`}
      className={reply ? "py-1.5" : "px-2 py-2"}
      lit={lit}
      onLayout={
        lit
          ? () => {
              if (row.current && !revealed.current) reveal(row.current);
              revealed.current = true;
            }
          : undefined
      }
      face={<UserFace author={comment.author} size="sm" />}
      name={<UserName author={comment.author} size="xs" className="font-black text-ink-soft" />}
      time={toMillis(comment.createdAt)}
      edited={comment.edited}
      above={
        comment.pinned && (
          <View className="flex-row items-center gap-1">
            <Pin size={12} color={colors["ink-soft"]} />
            <Text className="text-[11px] leading-[14px] font-black text-ink-soft">
              {t("item.pinned")}
            </Text>
          </View>
        )
      }
      badges={
        <>
          {sameAuthor(comment.author, subjectAuthor) && <Chip tone="ink">{t("item.creator")}</Chip>}
          {held && <Chip tone="sun">{t("status.held")}</Chip>}
          {comment.status === engagement.CommentStatus.HIDDEN && (
            <Chip tone="gray">{t("status.hidden")}</Chip>
          )}
        </>
      }
      menu={() => menuOf(comment)}
      foot={
        <>
          <Thumbs comment={comment} onReact={onReact} onHeart={onHeart} />
          {/* In the line that is there: the first reply, and those after it, move nothing under it. */}
          {!reply && comment.replyCount > 0 && (
            <>
              <Pressable
                testID={`comment-replies-${comment.id}`}
                accessibilityRole="button"
                accessibilityState={{ expanded: showReplies }}
                onPress={() => {
                  letIn?.(comment.id);
                  setShowReplies((shown) => !shown);
                }}
                hitSlop={tight ? TIGHT_SLOP : undefined}
                className={`min-h-11 shrink justify-center ${tight ? "px-1" : "px-2"}`}
              >
                <Text numberOfLines={1} className="text-sm font-black text-brand">
                  {t("replies.toggle", { count: comment.replyCount })}
                </Text>
              </Pressable>
              {showReplies && arrived > 0 && (
                <Pressable
                  testID={`comment-replies-arrived-${comment.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={t("replies.arrived", { count: arrived })}
                  hitSlop={tight ? TIGHT_SLOP : undefined}
                  onPress={() => letIn?.(comment.id)}
                  className="min-h-11 justify-center"
                >
                  <Text
                    className={`overflow-hidden rounded-full bg-brand py-1 text-sm font-black text-on-brand ${tight ? "px-1" : "px-2.5"}`}
                  >
                    +{formatNumber(i18n.language, arrived)}
                  </Text>
                </Pressable>
              )}
            </>
          )}
        </>
      }
      under={
        !reply && (
          <KeepsPlace>
            {showReplies &&
              linkedReply &&
              child(answers.find(({ id }) => id === linkedReply.id) ?? linkedReply, true)}
            {showReplies &&
              (replies.isPending ? (
                <Spinner />
              ) : (
                <>
                  {answers.filter(({ id }) => id !== linkedReply?.id).map((each) => child(each))}
                  {replies.isLoadingError && (
                    <Text className="text-sm font-bold text-ink-faint">{t("replies.error")}</Text>
                  )}
                  {replies.hasNextPage && (
                    <Pressable
                      testID={`comment-replies-more-${comment.id}`}
                      accessibilityRole="button"
                      disabled={replies.isFetchingNextPage}
                      onPress={() => void replies.fetchNextPage()}
                      className="min-h-[44px] justify-center"
                    >
                      <Text className="text-sm font-black text-brand">{t("replies.more")}</Text>
                    </Pressable>
                  )}
                </>
              ))}
          </KeepsPlace>
        )
      }
    >
      {(press) => (
        <>
          {comment.timestampSeconds !== undefined && (
            <Pressable
              testID={`comment-moment-${comment.id}`}
              accessibilityRole="button"
              accessibilityLabel={t("item.jumpTo", {
                time: durationClock(comment.timestampSeconds),
              })}
              disabled={!playing}
              hitSlop={8}
              onPress={() => playing?.seekTo(comment.timestampSeconds ?? 0)}
              className="h-7 flex-row items-center gap-1 self-start rounded-full bg-brand-soft px-2.5"
            >
              <Clock size={12} color={colors["word-brand"]} />
              <Text className="text-xs font-black text-brand-strong">
                {durationClock(comment.timestampSeconds)}
              </Text>
            </Pressable>
          )}
          {comment.text !== "" && <CommentText comment={comment} onSeek={playing?.seekTo} />}
          <TextLinkCard text={comment.text} preview={comment.linkPreview} onLongPress={press} />
          {stamp &&
            (stamp.imageUrl || stamp.animationUrl ? (
              <SentStamp stamp={stamp} size={reply ? 88 : 112} onLongPress={press} />
            ) : (
              <Text className="text-sm text-ink-faint">{t("item.stampGone")}</Text>
            ))}
          {comment.image && (
            <CommentPicture image={comment.image} mine={comment.viewer?.isAuthor ?? false} />
          )}
          {held && comment.viewer?.isAuthor && (
            <Text className="text-xs leading-5 text-ink-soft">{t("status.heldHint")}</Text>
          )}
        </>
      )}
    </MessageLine>
  );
}

/** Liking and disliking a comment, and the heart of whoever made what it is on. */
function Thumbs({
  comment,
  onReact,
  onHeart,
}: {
  comment: engagement.Comment;
  onReact(comment: engagement.Comment, kind: engagement.ReactionKind | undefined): void;
  onHeart(comment: engagement.Comment): void;
}) {
  const { t, i18n } = useTranslation("comments");
  const { colors } = useTheme();
  const { LIKE, DISLIKE } = engagement.ReactionKind;
  const tight = useTightLine();
  const held = comment.viewer?.reaction?.kind;
  const likes = Number(comment.likeCount);
  const thumb = (kind: engagement.ReactionKind, Icon: LucideIcon, label: string, id: string) => (
    <Pressable
      testID={`comment-${id}-${comment.id}`}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: held === kind }}
      onPress={() => onReact(comment, held === kind ? undefined : kind)}
      hitSlop={tight ? TIGHT_SLOP : undefined}
      // As wide without a number as with one: the first like moves nothing beside it.
      className={`min-h-11 flex-row items-center gap-1 ${kind === LIKE ? `ps-3.5 ${tight ? "w-[63px]" : "w-[68px]"}` : `justify-center ${tight ? "w-8" : "w-11"}`}`}
    >
      <Icon
        size={16}
        color={held === kind ? colors["word-brand"] : colors["ink-faint"]}
        fill={held === kind ? colors["word-brand"] : "transparent"}
      />
      {kind === LIKE && likes > 0 && (
        <Text className="text-xs font-black text-ink-soft">
          {compactCount(likes, i18n.language)}
        </Text>
      )}
    </Pressable>
  );
  const heart = (
    <Heart
      size={16}
      color={comment.hearted ? colors["word-pink"] : colors["ink-faint"]}
      fill={comment.hearted ? colors["word-pink"] : "transparent"}
    />
  );
  return (
    <View className={`flex-row items-center ${tight ? "-ml-3.5" : "-ml-2"}`}>
      {thumb(LIKE, ThumbsUp, t("actions.like"), "like")}
      {thumb(DISLIKE, ThumbsDown, t("actions.dislike"), "dislike")}
      {comment.viewer?.canModerate ? (
        <Pressable
          testID={`comment-heart-${comment.id}`}
          accessibilityRole="button"
          accessibilityLabel={t("actions.heart")}
          accessibilityState={{ selected: comment.hearted }}
          hitSlop={tight ? TIGHT_SLOP : undefined}
          onPress={() => onHeart(comment)}
          className={`min-h-11 items-center justify-center ${tight ? "w-8" : "w-11"}`}
        >
          {heart}
        </Pressable>
      ) : (
        // Its room is there before it is: it can come while the line is read.
        <View className={`items-center ${tight ? "w-5" : "w-11"}`}>
          {comment.hearted && (
            <View accessible accessibilityRole="image" accessibilityLabel={t("item.hearted")}>
              {heart}
            </View>
          )}
        </View>
      )}
    </View>
  );
}
