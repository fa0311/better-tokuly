import { FlashList } from "@shopify/flash-list";
import { common, engagement, toMillis } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { COMMENT_INPUT_MAX, commentRefusal } from "@tokuly/core/engagement/rules";
import { compactAge } from "@tokuly/core/format";
import { Heart, MessageCircle, MoreHorizontal, Send, X } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { UserByline, useNameOf } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { TextLinkCard } from "#/features/engagement/link-card";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useMe } from "#/features/session/store";
import { StampImage } from "#/features/stamps/stamp-image";
import { useTheme } from "#/lib/theme";
import { useAttention } from "#/lib/use-attention";
import { type CommentOrder, useCommentActions, useReplies, useThread } from "./data";
import { CommentPicture } from "./picture";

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
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("comments");
  const { t: te } = useTranslation("engagement");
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
      title: t("confirm.deleteTitle"),
      description:
        comment.replyCount > 0
          ? t("confirm.deleteWithReplies", { count: comment.replyCount })
          : t("confirm.deleteBody"),
      confirmLabel: t("actions.delete"),
      danger: true,
      onConfirm: () => void actions.remove(comment),
    });
  const menu: SheetAction[] = menuFor
    ? [
        ...(menuFor.viewer?.canDelete
          ? [
              {
                key: "delete",
                label: t("actions.delete"),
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
                label: te("report.action"),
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
        {closedNotice ?? t("disabled")}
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
          if (written.comment?.status === engagement.CommentStatus.HELD) toast(t("composer.held"));
          return true;
        }}
      />
    ) : null;

  const row = (comment: engagement.Comment) => (
    <CommentRow
      key={comment.id}
      subject={subject}
      comment={comment}
      renderText={renderText}
      onLeave={onLeave}
      onReply={open && signedIn ? setReplyTo : undefined}
      onMore={setMenuFor}
      onLike={(target, like) => void actions.like(target, like)}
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
      <Text numberOfLines={1} className="min-w-0 flex-1 text-lg font-black text-ink">
        {t("title")}
        {total > 0 && (
          <Text className="text-base font-bold text-ink-soft">
            {"  "}
            {t("count", { formatted: total.toLocaleString(i18n.language) })}
          </Text>
        )}
      </Text>
      {/* At the end of the line: the number of comments comes later and moves nothing. */}
      <Tabs<CommentOrder>
        testID="comments-order"
        value={order}
        onChange={setOrder}
        items={[
          { value: "top", label: t("sort.top") },
          { value: "new", label: t("sort.new") },
        ]}
      />
    </View>
  );

  const sheets = (
    <>
      <ActionSheet
        visible={menuFor !== undefined}
        title={menuFor ? t("actions.moreOf", { name: nameOf(menuFor) }) : undefined}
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
        <FlashList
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
        <View className="border-line border-t px-4 pt-2">{composer}</View>
        {sheets}
      </View>
    );

  return (
    <View testID="comment-thread" className="gap-4">
      {header}
      {composer}
      {state ?? (
        <View className="gap-1">
          {comments.map(row)}
          <LoadMore query={thread} button />
        </View>
      )}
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
  const nameOf = useNameOf();
  const { t } = useTranslation("comments");
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [focused, setFocused] = useState(false);
  useAttention(focused || text.trim() !== "");
  // The server's rule, checked here as it counts (code points of the cleaned text).
  const refusal = commentRefusal(text, false);
  const send = async () => {
    const body = text.trim();
    if (refusal || sending) return;
    setSending(true);
    if (await onSend(body)) setText("");
    setSending(false);
  };
  return (
    <View className="gap-1.5">
      {replyTo && (
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 text-xs font-bold text-ink-soft" numberOfLines={1}>
            {t("composer.replyingTo", { name: nameOf(replyTo) })}
          </Text>
          <Pressable
            testID="comment-reply-cancel"
            accessibilityRole="button"
            accessibilityLabel={t("composer.cancelReply")}
            onPress={onCancelReply}
            className="min-h-[44px] min-w-[44px] items-center justify-center"
          >
            <X size={18} color={colors["ink-soft"]} />
          </Pressable>
        </View>
      )}
      <FieldRow
        className="flex-row items-center gap-2"
        error={refusal === "COMMENT_TOO_LONG" ? t("errors.COMMENT_TOO_LONG") : undefined}
      >
        <TextInput
          testID="comment-input"
          value={text}
          maxLength={COMMENT_INPUT_MAX}
          multiline
          onChangeText={setText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={replyTo ? t("composer.replyPlaceholder") : t("composer.placeholder")}
          placeholderTextColor={colors["ink-faint"]}
          className="max-h-28 flex-1 rounded-3xl bg-surface-2 px-4 py-2.5 text-base text-ink"
        />
        <Pressable
          testID="comment-send"
          accessibilityRole="button"
          accessibilityLabel={replyTo ? t("composer.reply") : t("composer.post")}
          disabled={Boolean(refusal) || sending}
          onPress={() => void send()}
          className="min-h-[44px] min-w-[44px] items-center justify-center"
        >
          <Send color={colors.brand} size={24} />
        </Pressable>
      </FieldRow>
    </View>
  );
}

/** One comment: who wrote it and when, its text, stamp and picture, its like, its replies and its menu. */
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
  onLike(comment: engagement.Comment, like: boolean): void;
  reply?: boolean;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("comments");
  const { colors } = useTheme();
  const [showReplies, setShowReplies] = useState(false);
  const replies = useReplies(subject, comment.id, showReplies);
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
        {comment.text !== "" &&
          (renderText ? (
            renderText(comment.text)
          ) : (
            <Text className="text-base leading-6 text-ink">{comment.text}</Text>
          ))}
        <TextLinkCard text={comment.text} preview={comment.linkPreview} />
        {comment.stamp && (
          <View className="mt-1.5">
            <StampImage stamp={comment.stamp} size={reply ? 88 : 112} />
          </View>
        )}
        {comment.image && (
          <CommentPicture image={comment.image} mine={comment.viewer?.isAuthor ?? false} />
        )}
      </UserByline>
      <View className="flex-row items-center pl-9">
        <Pressable
          testID={`comment-like-${comment.id}`}
          accessibilityRole="button"
          accessibilityLabel={t("actions.like")}
          accessibilityState={{ selected: liked }}
          onPress={() => onLike(comment, !liked)}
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
            accessibilityLabel={t("actions.reply")}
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
          accessibilityLabel={t("actions.moreOf", { name })}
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
          accessibilityState={{ expanded: showReplies }}
          onPress={() => setShowReplies((shown) => !shown)}
          className="min-h-[44px] justify-center pl-11"
        >
          <Text className="text-sm font-black text-brand">
            {t("replies.toggle", { count: comment.replyCount })}
          </Text>
        </Pressable>
      )}
      {showReplies &&
        (replies.isPending ? (
          <Spinner />
        ) : (
          <>
            {replies.data?.pages
              .flatMap((page) => page.replies)
              .map((child) => (
                <CommentRow
                  key={child.id}
                  subject={subject}
                  comment={child}
                  renderText={renderText}
                  onLeave={onLeave}
                  onMore={onMore}
                  onLike={onLike}
                  reply
                />
              ))}
            {replies.isLoadingError && (
              <Text className="pl-11 text-sm font-bold text-ink-faint">{t("replies.error")}</Text>
            )}
            {replies.hasNextPage && (
              <Pressable
                testID={`comment-replies-more-${comment.id}`}
                accessibilityRole="button"
                disabled={replies.isFetchingNextPage}
                onPress={() => void replies.fetchNextPage()}
                className="min-h-[44px] justify-center pl-11"
              >
                <Text className="text-sm font-black text-brand">{t("replies.more")}</Text>
              </Pressable>
            )}
          </>
        ))}
    </View>
  );
}
