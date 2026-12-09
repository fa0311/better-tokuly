import { common, engagement, toMillis } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { compactAge } from "@tokuly/core/format";
import { Heart, MessageCircle, MoreHorizontal, Send, X } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { nameOf, UserByline } from "#/components/identity";
import { EmptyState, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { type CommentOrder, useCommentActions, useReplies, useThread } from "./data";

const MAX_COMMENT = 1000;

export interface CommentThreadProps {
  subject: Subject;
  /** Read the thread (a sheet reads it only while open). */
  enabled?: boolean;
  /** How a comment's text is drawn: a video makes its times jump the player. */
  renderText?(text: string): ReactNode;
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
}

/**
 * The comments of any subject, the same everywhere in the app (`CommentsSheet`
 * holds it in a sheet): top or newest first, a field to write while the
 * subject takes comments, one level of replies opened on demand, a like on
 * each comment, and its menu (delete what the viewer may, report others').
 */
export function CommentThread({
  subject,
  enabled = true,
  renderText,
  onLeave,
  onChanged,
  layout = "page",
  closedNotice,
}: CommentThreadProps) {
  const { t, i18n } = useTranslation("mobile");
  const signedIn = useMe() !== null;
  const [order, setOrder] = useState<CommentOrder>("top");
  const [replyTo, setReplyTo] = useState<engagement.Comment>();
  const [menuFor, setMenuFor] = useState<engagement.Comment>();
  const [reporting, setReporting] = useState<Subject | null>(null);
  const thread = useThread(subject, order, enabled);
  const actions = useCommentActions(subject, onChanged);
  const first = thread.data?.pages[0];
  const open = first?.commentsEnabled ?? true;
  const comments = thread.data?.pages.flatMap((page) => page.comments) ?? [];
  const total = Number(first?.totalCount ?? 0n);

  const confirmRemove = (comment: engagement.Comment) =>
    void confirm({
      title: t("comments.deleteTitle"),
      description: comment.text,
      confirmLabel: t("comments.delete"),
      danger: true,
      onConfirm: () => void actions.remove(comment),
    });
  const menu: SheetAction[] = menuFor
    ? [
        ...(menuFor.viewer?.canDelete
          ? [
              {
                key: "delete",
                label: t("comments.delete"),
                destructive: true,
                onPress: () => confirmRemove(menuFor),
              },
            ]
          : []),
        ...(menuFor.viewer?.isAuthor
          ? []
          : [
              {
                key: "report",
                label: t("comments.report"),
                onPress: () => setReporting({ type: common.SubjectType.COMMENT, id: menuFor.id }),
              },
            ]),
      ]
    : [];

  const composer =
    thread.data && !open ? (
      <Text
        testID="comments-off"
        className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft"
      >
        {closedNotice ?? t("comments.off")}
      </Text>
    ) : signedIn ? (
      <Composer
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(undefined)}
        onSend={async (text) => {
          const written = await actions.write(text, replyTo?.parentId || replyTo?.id);
          if (!written) return false;
          setReplyTo(undefined);
          // Held for the owner's review: it shows once approved.
          if (written.comment?.status === engagement.CommentStatus.HELD) toast(t("comments.held"));
          return true;
        }}
      />
    ) : null;

  const list = thread.isPending ? (
    <Spinner />
  ) : comments.length === 0 ? (
    open && <EmptyState emoji="💬" title={t("comments.empty")} />
  ) : (
    <View className="gap-1">
      {comments.map((comment) => (
        <CommentRow
          key={comment.id}
          subject={subject}
          comment={comment}
          renderText={renderText}
          onLeave={onLeave}
          onReply={open && signedIn ? setReplyTo : undefined}
          onMore={setMenuFor}
          onLike={(like) => void actions.like(comment, like)}
        />
      ))}
      {thread.hasNextPage && (
        <Button
          variant="secondary"
          loading={thread.isFetchingNextPage}
          onPress={() => void thread.fetchNextPage()}
        >
          {t("comments.loadMore")}
        </Button>
      )}
    </View>
  );

  const header = (
    <View className="flex-row items-center gap-3">
      <Text className="text-lg font-black text-ink">
        {t("comments.title")}
        {total > 0 && (
          <Text className="text-base font-bold text-ink-soft">
            {"  "}
            {t("comments.count", { count: total, formatted: total.toLocaleString(i18n.language) })}
          </Text>
        )}
      </Text>
      <View className="flex-1">
        <Tabs<CommentOrder>
          testID="comments-order"
          value={order}
          onChange={setOrder}
          items={[
            { value: "top", label: t("comments.top") },
            { value: "new", label: t("comments.new") },
          ]}
        />
      </View>
    </View>
  );

  const sheets = (
    <>
      <ActionSheet
        visible={menuFor !== undefined}
        title={menuFor ? t("comments.moreOf", { name: nameOf(menuFor) }) : undefined}
        actions={menu}
        onClose={() => setMenuFor(undefined)}
      />
      <ReportSheet subject={reporting} onClose={() => setReporting(null)} />
    </>
  );

  if (layout === "sheet")
    return (
      <View testID="comment-thread" className="h-[520px] flex-shrink gap-3">
        <View className="px-4">{header}</View>
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-2 pb-2"
          keyboardShouldPersistTaps="handled"
          onScroll={({ nativeEvent }) => {
            const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
            if (
              layoutMeasurement.height + contentOffset.y >= contentSize.height - 200 &&
              thread.hasNextPage &&
              !thread.isFetchingNextPage
            )
              void thread.fetchNextPage();
          }}
          scrollEventThrottle={200}
        >
          {list}
        </ScrollView>
        <View className="border-line border-t px-4 pt-2">{composer}</View>
        {sheets}
      </View>
    );

  return (
    <View testID="comment-thread" className="gap-4">
      {header}
      {composer}
      {list}
      {sheets}
    </View>
  );
}

function Composer({
  replyTo,
  onCancelReply,
  onSend,
}: {
  replyTo?: engagement.Comment;
  onCancelReply(): void;
  /** Sends the text; true once it was written (the field empties). */
  onSend(text: string): Promise<boolean>;
}) {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    if (await onSend(body)) setText("");
    setSending(false);
  };
  return (
    <View className="gap-1.5">
      {replyTo && (
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 text-xs font-bold text-ink-soft" numberOfLines={1}>
            {t("comments.replyingTo", { name: nameOf(replyTo) })}
          </Text>
          <Pressable
            testID="comment-reply-cancel"
            accessibilityRole="button"
            accessibilityLabel={t("comments.cancelReply")}
            onPress={onCancelReply}
            className="min-h-[44px] min-w-[44px] items-center justify-center"
          >
            <X size={18} color={colors["ink-soft"]} />
          </Pressable>
        </View>
      )}
      <View className="flex-row items-center gap-2">
        <TextInput
          testID="comment-input"
          value={text}
          maxLength={MAX_COMMENT}
          multiline
          onChangeText={setText}
          placeholder={replyTo ? t("comments.replyPlaceholder") : t("comments.placeholder")}
          placeholderTextColor={colors["ink-faint"]}
          className="max-h-28 flex-1 rounded-3xl bg-surface-2 px-4 py-2.5 text-base text-ink"
        />
        <Pressable
          testID="comment-send"
          accessibilityRole="button"
          accessibilityLabel={t("comments.send")}
          disabled={!text.trim() || sending}
          onPress={() => void send()}
          className="min-h-[44px] min-w-[44px] items-center justify-center"
        >
          <Send color={colors.brand} size={24} />
        </Pressable>
      </View>
    </View>
  );
}

/** One comment: who wrote it and when, its text, its like, its replies and its menu. */
function CommentRow({
  subject,
  comment,
  renderText,
  onLeave,
  onReply,
  onMore,
  onLike,
  reply = false,
}: {
  subject: Subject;
  comment: engagement.Comment;
  renderText?(text: string): ReactNode;
  onLeave?(): void;
  onReply?(comment: engagement.Comment): void;
  onMore(comment: engagement.Comment): void;
  onLike(like: boolean): void;
  reply?: boolean;
}) {
  const { t, i18n } = useTranslation("mobile");
  const { colors } = useTheme();
  const [showReplies, setShowReplies] = useState(false);
  const replies = useReplies(subject, comment.id, showReplies);
  const actions = useCommentActions(subject);
  const liked = comment.viewer?.reaction?.kind === engagement.ReactionKind.LIKE;
  const likes = Number(comment.likeCount);
  const name = nameOf(comment);
  return (
    <View testID={`comment-${comment.id}`} className={reply ? "py-1.5 pl-11" : "px-2 py-2"}>
      <UserByline
        author={comment.author}
        size="sm"
        nameSize="xs"
        nameClassName="font-black text-ink-soft"
        showHandle={false}
        onOpen={onLeave}
        meta={
          <Text className="text-xs text-ink-faint">
            {compactAge(i18n, toMillis(comment.createdAt))}
          </Text>
        }
      >
        {renderText ? (
          renderText(comment.text)
        ) : (
          <Text className="text-base leading-6 text-ink">{comment.text}</Text>
        )}
      </UserByline>
      <View className="flex-row items-center pl-9">
        <Pressable
          testID={`comment-like-${comment.id}`}
          accessibilityRole="button"
          accessibilityLabel={t("comments.like")}
          accessibilityState={{ selected: liked }}
          onPress={() => onLike(!liked)}
          className="min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-1 px-2"
        >
          <Heart
            size={16}
            color={liked ? colors.pink : colors["ink-faint"]}
            fill={liked ? colors.pink : "transparent"}
          />
          {likes > 0 && <Text className="text-xs font-black text-ink-soft">{likes}</Text>}
        </Pressable>
        {onReply && !reply && (
          <Pressable
            testID={`comment-reply-${comment.id}`}
            accessibilityRole="button"
            accessibilityLabel={t("comments.reply")}
            onPress={() => onReply(comment)}
            className="min-h-[44px] min-w-[44px] items-center justify-center px-2"
          >
            <MessageCircle size={16} color={colors["ink-faint"]} />
          </Pressable>
        )}
        <View className="flex-1" />
        <Pressable
          testID={`comment-more-${comment.id}`}
          accessibilityRole="button"
          accessibilityLabel={t("comments.moreOf", { name })}
          onPress={() => onMore(comment)}
          className="min-h-[44px] min-w-[44px] items-center justify-center"
        >
          <MoreHorizontal size={18} color={colors["ink-faint"]} />
        </Pressable>
      </View>
      {!reply && comment.replyCount > 0 && (
        <Pressable
          testID={`comment-replies-${comment.id}`}
          accessibilityRole="button"
          onPress={() => setShowReplies((shown) => !shown)}
          className="min-h-[44px] justify-center pl-11"
        >
          <Text className="text-sm font-black text-brand">
            {showReplies
              ? t("comments.hideReplies")
              : t("comments.replies", { count: comment.replyCount })}
          </Text>
        </Pressable>
      )}
      {showReplies &&
        (replies.isPending ? (
          <Spinner />
        ) : (
          replies.data?.pages
            .flatMap((page) => page.replies)
            .map((child) => (
              <CommentRow
                key={child.id}
                subject={subject}
                comment={child}
                renderText={renderText}
                onLeave={onLeave}
                onMore={onMore}
                onLike={(like) => void actions.like(child, like)}
                reply
              />
            ))
        ))}
    </View>
  );
}
