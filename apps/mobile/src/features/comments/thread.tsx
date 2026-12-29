import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { common, engagement, toMillis } from "@tokuly/api";
import { COMMENTS_ANSWERS } from "@tokuly/core/comments/answers";
import type { Subject } from "@tokuly/core/engagement";
import { durationClock, formatNumber } from "@tokuly/core/format";
import { sameAuthor } from "@tokuly/core/identity";
import { Clock, Heart, type LucideIcon, Pin, ThumbsDown, ThumbsUp } from "lucide-react-native";
import { useContext, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, type ScrollViewInstance, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { type IdentityProps, UserFace, UserName, useNameOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import {
  copyLine,
  type LineAction,
  type LineMenuContent,
  LineMenus,
  MessageLine,
} from "#/components/message";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { type Part, Reveal, useReveal } from "#/components/reveal";
import { TextLinkCard } from "#/features/engagement/link-card";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useMe } from "#/features/session/store";
import { SentStamp } from "#/features/stamps/sent-stamp";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { CommentText } from "./comment-text";
import { CommentComposer, type CommentVideo } from "./composer";
import { type CommentOrder, useCommentActions, useHoldsReply, useReplies, useThread } from "./data";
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
  /** Runs before a profile opens from the thread: the sheet it is in closes first. */
  onLeave?(): void;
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
  onLeave,
  onChanged,
  layout = "page",
  closedNotice,
  linked,
  playing,
  defaultChannelId,
}: ThreadProps) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(["comments", "message"]);
  const signedIn = useMe() !== null;
  const [order, setOrder] = useState<CommentOrder>("top");
  const [replyTo, setReplyTo] = useState<engagement.Comment>();
  const [editing, setEditing] = useState<engagement.Comment>();
  const [reporting, setReporting] = useState<Subject | null>(null);
  const thread = useThread(subject, order);
  const actions = useCommentActions(subject, onChanged);
  const decision = useDecision();
  const first = thread.data?.pages[0];
  const open = first?.commentsEnabled ?? true;
  const read = thread.data?.pages.flatMap((page) => page.comments) ?? [];
  const comments =
    linked && thread.data
      ? [
          read.find((comment) => comment.id === linked.root.id) ?? linked.root,
          ...read.filter((comment) => comment.id !== linked.root.id),
        ]
      : read;
  const holdsReply = useHoldsReply(subject);
  const holds = (id: string) =>
    comments.some((comment) => comment.id === id) || linked?.reply?.id === id || holdsReply(id);
  const list = useRef<FlashListRef<engagement.Comment>>(null);
  const scroller = {
    get current() {
      // The scroll view itself; FlashList's types name the component instead.
      return (list.current?.getNativeScrollRef() ?? null) as ScrollViewInstance | null;
    },
  };
  const reveal = useReveal(scroller);
  // Where the list begins, what was just written shows above the rest; further down, nothing moves.
  const [atStart, setAtStart] = useState(true);
  const choose = (next: CommentOrder) => {
    setAtStart(true);
    setOrder(next);
  };
  const total = Number(first?.totalCount ?? 0n);

  const confirmRemove = (comment: engagement.Comment) =>
    void confirm({
      title: t("confirm.deleteTitle"),
      description:
        comment.replyCount > 0
          ? t("confirm.deleteWithReplies", { count: comment.replyCount })
          : t("confirm.deleteBody"),
      confirmLabel: t("message:actions.delete"),
      danger: true,
      onConfirm: () => void actions.remove(comment),
    });
  const confirmBlock = (comment: engagement.Comment) =>
    void confirm({
      title: t("confirm.blockTitle", { name: nameOf(comment) }),
      description: t("confirm.blockBody"),
      confirmLabel: t("message:actions.block"),
      danger: true,
      onConfirm: () => decide("block", comment),
    });
  const decide = (choice: "hide" | "block", comment: engagement.Comment) =>
    decision.mutate({ decision: choice, comment }, { onSuccess: actions.reread });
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
      others && published && { key: "hide", onPress: () => decide("hide", comment) },
      others && { key: "block", onPress: () => confirmBlock(comment) },
      !viewer?.isAuthor && {
        key: "report",
        onPress: () => setReporting({ type: common.SubjectType.COMMENT, id: comment.id }),
      },
      viewer?.canDelete && { key: "delete", onPress: () => confirmRemove(comment) },
    ];
    return {
      id: comment.id,
      title: t("actions.moreOf", { name: nameOf(comment) }),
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
        onCancelReply={() => setReplyTo(undefined)}
        onSend={async (draft) => {
          const written = await actions.write(draft);
          if (!written) return false;
          setReplyTo(undefined);
          // Held for the owner's review: it shows once approved.
          if (written.comment?.status === engagement.CommentStatus.HELD)
            say(COMMENTS_ANSWERS, "composer.held");
          return true;
        }}
      />
    ) : null;

  const row = (comment: engagement.Comment) => (
    <CommentRow
      key={comment.id}
      subject={subject}
      comment={comment}
      subjectAuthor={subjectAuthor}
      onLeave={onLeave}
      playing={playing}
      menuOf={menuOf}
      onReact={(target, kind) => void actions.react(target, kind)}
      onHeart={(target) => void actions.heart(target, !target.hearted)}
      lit={comment.id === linked?.root.id && !linked.reply}
      linkedReply={comment.id === linked?.root.id ? linked.reply : undefined}
    />
  );
  // Before the rows, or instead of them: still reading, the read failed, nobody wrote yet.
  const state = thread.isPending ? (
    <Spinner />
  ) : thread.isLoadingError && comments.length === 0 ? (
    <LoadFailed
      testID="comments-failed"
      error={thread.error}
      namespace="comments"
      retry={() => void thread.refetch()}
    />
  ) : comments.length === 0 && open ? (
    <EmptyState emoji="💬" title={t("empty.title")} body={t("empty.body")} />
  ) : null;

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
      <ReportSheet subject={reporting} onClose={() => setReporting(null)} />
    </>
  );

  if (layout === "sheet")
    return (
      <View testID="comment-thread" className="h-[520px] flex-shrink gap-3">
        <View className="px-4">{header}</View>
        <Reveal value={reveal}>
          <LineMenus holds={holds}>
            <FlashList
              // Another order begins at its start.
              key={order}
              ref={list}
              maintainVisibleContentPosition={{ disabled: atStart }}
              onScroll={({ nativeEvent }) => setAtStart(nativeEvent.contentOffset.y <= 0)}
              contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 8 }}
              ItemSeparatorComponent={() => <View className="h-1" />}
              keyboardShouldPersistTaps="handled"
              data={comments}
              keyExtractor={(comment) => comment.id}
              renderItem={({ item }) => row(item)}
              ListEmptyComponent={state ?? undefined}
              onEndReached={() => loadMore(thread)}
              onEndReachedThreshold={0.5}
              ListFooterComponent={<LoadMore query={thread} />}
            />
          </LineMenus>
        </Reveal>
        {composer}
        {sheets}
      </View>
    );

  return (
    <View testID="comment-thread" className="gap-4">
      {header}
      {composer}
      <LineMenus holds={holds}>
        {state ?? (
          <View className="gap-1">
            {comments.map(row)}
            <LoadMore query={thread} button />
          </View>
        )}
      </LineMenus>
      {sheets}
    </View>
  );
}

/** One comment: who wrote it and when, its text, stamp and picture, its likes, its replies and its menu. */
function CommentRow({
  subject,
  comment,
  subjectAuthor,
  onLeave,
  playing,
  menuOf,
  onReact,
  onHeart,
  reply = false,
  lit = false,
  linkedReply,
}: {
  subject: Subject;
  comment: engagement.Comment;
  subjectAuthor?: IdentityProps["author"];
  onLeave?(): void;
  playing?: CommentVideo;
  menuOf(comment: engagement.Comment): LineMenuContent;
  onReact(comment: engagement.Comment, kind: engagement.ReactionKind | undefined): void;
  onHeart(comment: engagement.Comment): void;
  reply?: boolean;
  /** The comment the address led to. */
  lit?: boolean;
  /** The reply the address led to: open from the start, right under what it answers. */
  linkedReply?: engagement.Comment;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("comments");
  const { colors } = useTheme();
  const [showReplies, setShowReplies] = useState(Boolean(linkedReply));
  const replies = useReplies(subject, comment.id, showReplies);
  const child = (each: engagement.Comment, linked = false) => (
    <CommentRow
      key={each.id}
      subject={subject}
      comment={each}
      subjectAuthor={subjectAuthor}
      onLeave={onLeave}
      playing={playing}
      menuOf={menuOf}
      onReact={onReact}
      onHeart={onHeart}
      reply
      lit={linked}
    />
  );
  const answers = replies.data?.pages.flatMap((page) => page.replies) ?? [];
  // Under a long comment the one the address led to can be below the edge: brought into view once.
  const row = useRef<Part>(null);
  const reveal = useContext(Reveal);
  const revealed = useRef(false);
  const held = comment.status === engagement.CommentStatus.HELD;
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
      face={<UserFace author={comment.author} size="sm" onOpen={onLeave} />}
      name={
        <UserName
          author={comment.author}
          size="xs"
          className="font-black text-ink-soft"
          onOpen={onLeave}
        />
      }
      time={toMillis(comment.createdAt)}
      edited={comment.edited}
      above={
        comment.pinned && (
          <View className="flex-row items-center gap-1">
            <Pin size={12} color={colors["ink-soft"]} />
            <Text className="text-xs font-black text-ink-soft">{t("item.pinned")}</Text>
          </View>
        )
      }
      badges={
        <>
          {sameAuthor(comment.author, subjectAuthor) && (
            <Badge look="bg-ink text-bg">{t("item.creator")}</Badge>
          )}
          {held && <Badge look="bg-sun text-[#17122b]">{t("status.held")}</Badge>}
          {comment.status === engagement.CommentStatus.HIDDEN && (
            <Badge look="bg-surface-3 text-ink-soft">{t("status.hidden")}</Badge>
          )}
        </>
      }
      menu={() => menuOf(comment)}
      foot={<Thumbs comment={comment} onReact={onReact} onHeart={onHeart} />}
      under={
        !reply && (
          <>
            {comment.replyCount > 0 && (
              <Pressable
                testID={`comment-replies-${comment.id}`}
                accessibilityRole="button"
                accessibilityState={{ expanded: showReplies }}
                onPress={() => setShowReplies((shown) => !shown)}
                className="min-h-[44px] justify-center"
              >
                <Text className="text-sm font-black text-brand">
                  {t("replies.toggle", { count: comment.replyCount })}
                </Text>
              </Pressable>
            )}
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
          </>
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
              <Clock size={12} color={colors.brand} />
              <Text className="text-xs font-black text-brand-strong">
                {durationClock(comment.timestampSeconds)}
              </Text>
            </Pressable>
          )}
          {comment.text !== "" && (
            <CommentText comment={comment} onSeek={playing?.seekTo} onLeave={onLeave} />
          )}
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

function Badge({ look, children }: { look: string; children: string }) {
  return (
    <Text className={`overflow-hidden rounded-full px-2 py-0.5 text-[11px] font-black ${look}`}>
      {children}
    </Text>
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
  const held = comment.viewer?.reaction?.kind;
  const likes = Number(comment.likeCount);
  const thumb = (kind: engagement.ReactionKind, Icon: LucideIcon, label: string, id: string) => (
    <Pressable
      testID={`comment-${id}-${comment.id}`}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: held === kind }}
      onPress={() => onReact(comment, held === kind ? undefined : kind)}
      className="min-h-11 min-w-11 flex-row items-center justify-center gap-1 px-2"
    >
      <Icon
        size={16}
        color={held === kind ? colors.brand : colors["ink-faint"]}
        fill={held === kind ? colors.brand : "transparent"}
      />
      {kind === LIKE && likes > 0 && (
        <Text className="text-xs font-black text-ink-soft">
          {formatNumber(i18n.language, likes)}
        </Text>
      )}
    </Pressable>
  );
  const heart = (
    <Heart
      size={16}
      color={comment.hearted ? colors.pink : colors["ink-faint"]}
      fill={comment.hearted ? colors.pink : "transparent"}
    />
  );
  return (
    <View className="-ml-2 flex-row items-center">
      {thumb(LIKE, ThumbsUp, t("actions.like"), "like")}
      {thumb(DISLIKE, ThumbsDown, t("actions.dislike"), "dislike")}
      {comment.viewer?.canModerate ? (
        <Pressable
          testID={`comment-heart-${comment.id}`}
          accessibilityRole="button"
          accessibilityLabel={t("actions.heart")}
          accessibilityState={{ selected: comment.hearted }}
          onPress={() => onHeart(comment)}
          className="min-h-11 min-w-11 items-center justify-center"
        >
          {heart}
        </Pressable>
      ) : (
        comment.hearted && (
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={t("item.hearted")}
            className="min-h-11 min-w-11 items-center justify-center"
          >
            {heart}
          </View>
        )
      )}
    </View>
  );
}
