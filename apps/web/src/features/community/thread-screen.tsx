import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, community } from "@tokuly/api";
import {
  communityHref,
  communityKeys,
  dropReply,
  dropThread,
  isMember,
  patchThread,
  pseudonymName,
  REPLY_BODY_LENGTH,
  type ReplyAction,
  replyActions,
  storeThread,
  THREAD_BODY_LENGTH,
  THREAD_TITLE_LENGTH,
  type ThreadAction,
  threadActions,
  threadChanges,
  threadEditOf,
  timeoutUntilMs,
  upsertReply,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import {
  communityTitleRule,
  REPLY_FIELD_OF_REASON,
  replyBodyRule,
  THREAD_FIELD_OF_REASON,
  threadBodyRule,
  threadTagsRule,
} from "@tokuly/core/community/rules";
import {
  ArrowDownUp,
  Bell,
  BellOff,
  CornerDownRight,
  Eye,
  History,
  Lock,
  Megaphone,
  MoreHorizontal,
  Pencil,
  Pin,
  Reply as ReplyIcon,
  Trash2,
  Unlock,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { MessageComposer, useComposerField, usePeopleSuggestions } from "#/components/message";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { EmojiText } from "#/features/emoji";
import { ReactionBar } from "#/features/engagement";
import { useTextInLine } from "#/features/engagement/link-target";
import { StampImage, StampSheet } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { boardClient, NS, useChannels, useReplies, useThread } from "./api";
import { ReplyComposer } from "./composer";
import { useCurrentCommunity } from "./context";
import { ContentHistoryDialog, ReasonDialog, RevealAuthorDialog } from "./mod-dialogs";
import { Notice, PostAuthor, PostBody, PostImages, TagList } from "./parts";
import { ThreadPoll } from "./poll";
import { useShareMenu } from "./share";
import { ThreadFlags } from "./thread-card";

/** A thread with its poll, its replies and the box to answer. */
export function ThreadScreen({
  threadId,
  focusReplyId,
}: {
  threadId: string;
  /** A reply to bring into view and highlight: the `?reply=<id>` of a notification link. */
  focusReplyId?: string;
}) {
  const c = useCurrentCommunity();
  const queryClient = useQueryClient();
  const query = useThread(threadId);
  const thread = query.data;
  const back = communityHref(c.handle);
  const member = isMember(c);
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
        void queryClient.invalidateQueries({ queryKey: communityKeys.channels(c.id) });
        void queryClient.invalidateQueries({ queryKey: communityKeys.communities });
        void queryClient.invalidateQueries({ queryKey: communityKeys.my });
      })
      .catch(() => {});
  }, [threadUuid, member, unread, queryClient, c.id]);

  // Taken down while it was open: what was read of it does not stay.
  if (notRead(query) || !thread || thread.communityId !== c.id)
    return (
      <Page title={c.name} back={back}>
        <NotRead
          query={query}
          namespace={NS}
          loading={
            <Held>
              <Skeleton className="h-64 rounded-card" />
            </Held>
          }
        />
      </Page>
    );
  return (
    <Page title={<EmojiText text={c.name} />} back={back}>
      <ThreadBody community={c} thread={thread} focusReplyId={focusReplyId} />
    </Page>
  );
}

function ThreadBody({
  community: c,
  thread,
  focusReplyId,
}: {
  community: community.Community;
  thread: community.Thread;
  focusReplyId?: string;
}) {
  const { t } = useTranslation(NS);
  const [newestFirst, setNewestFirst] = useState(false);
  const [replyTo, setReplyTo] = useState<community.Reply>();
  const [stampId, setStampId] = useState<string>();
  // Unread is quiet: the thread is whole without the name of its board.
  const channels = useChannels(c.id);
  const channel = channels.data?.find((each) => each.id === thread.channelId);
  const replies = useReplies(thread.id, newestFirst);
  // A linked reply further down than the first page: the pages before it are read until it is there,
  // and the replies are shown then, with it in view.
  const focusLoaded = !focusReplyId || Boolean(replies.items?.some((r) => r.id === focusReplyId));
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = replies;
  // A page that fails ends the search: what was read is shown, and the list offers the rest.
  const searching = !focusLoaded && hasNextPage && !isFetchNextPageError;
  const readCount = replies.items?.length;
  useEffect(() => {
    if (searching && !isFetchingNextPage) void fetchNextPage();
    // `readCount`: a page that came between two renders leaves everything else as it was.
  }, [searching, isFetchingNextPage, fetchNextPage, readCount]);
  const viewer = thread.viewer;
  const timedOut = timeoutUntilMs(c.viewer, Date.now()) > 0;
  const subject = { type: common.SubjectType.COMMUNITY_THREAD, id: thread.id };

  return (
    <>
      <article className="sticker rounded-card bg-surface p-4 sm:p-5">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <PostAuthor
              author={thread.author}
              pseudonym={thread.pseudonym}
              mine={viewer?.mine}
              createdAtMs={Number(thread.createdAt?.seconds ?? 0n) * 1000}
              edited={Boolean(thread.editedAt)}
            />
          </div>
          <ThreadActions community={c} thread={thread} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {channels.isLoading && <Skeleton className="h-6 w-20 rounded-full" />}
          {channel && (
            <Link to="/g/$handle" params={{ handle: c.handle }} search={{ channel: channel.id }}>
              <Chip>
                {channel.emoji} {channel.name}
              </Chip>
            </Link>
          )}
          <ThreadFlags thread={thread} />
        </div>
        <h2 className="mt-2 break-words text-2xl font-black leading-snug">
          <EmojiText text={thread.title} />
        </h2>
        {thread.state === community.PostState.HIDDEN && (
          <Notice tone="warn" className="mt-3">
            {thread.hiddenReason === community.HiddenReason.MUTED_WORD
              ? t("hidden.mutedWord")
              : t("hidden.reports")}
          </Notice>
        )}
        <PostBody
          body={thread.body}
          mentions={thread.mentions}
          preview={thread.linkPreview}
          className="mt-3 text-[16px]"
        />
        {thread.images.length > 0 && (
          <div className="mt-3">
            <PostImages images={thread.images} mine={viewer?.mine ?? false} />
          </div>
        )}
        {thread.stamp && (
          <button
            type="button"
            className="mt-3 block"
            onClick={() => setStampId(thread.stamp?.id)}
            aria-label={thread.stamp.name || t("compose.stamp")}
          >
            <StampImage stamp={thread.stamp} size={128} />
          </button>
        )}
        {thread.poll && (
          <div className="mt-4">
            <ThreadPoll
              community={c}
              thread={thread}
              poll={thread.poll}
              canVote={isMember(c) && !timedOut}
            />
          </div>
        )}
        <TagList tags={thread.tags} className="mt-3" />
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <ReactionBar subject={subject} className="min-w-0 flex-1" />
          {isMember(c) && <FollowButton thread={thread} />}
        </div>
      </article>

      <div className="mt-6 mb-2 flex items-center gap-2 px-1">
        <h3 className="flex-1 text-base font-black">
          {t("thread.replies", { count: thread.replyCount })}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          icon={<ArrowDownUp className="size-4" />}
          onClick={() => setNewestFirst(!newestFirst)}
        >
          {newestFirst ? t("reply.newest") : t("reply.oldest")}
        </Button>
      </div>

      {replies.isPending || searching ? (
        <Held>
          <Skeleton className="h-24" />
        </Held>
      ) : (replies.items?.length ?? 0) === 0 ? (
        <p className="px-1 py-6 text-center text-sm text-ink-faint">{t("reply.empty")}</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {replies.items?.map((reply) => (
            <li key={reply.id}>
              <ReplyItem
                community={c}
                thread={thread}
                reply={reply}
                focused={reply.id === focusReplyId}
                onReplyTo={viewer?.canReply ? () => setReplyTo(reply) : undefined}
                onOpenStamp={setStampId}
              />
            </li>
          ))}
          <LoadMore query={replies} />
        </ol>
      )}

      {viewer?.canReply ? (
        <ReplyComposer
          community={c}
          thread={thread}
          channel={channel}
          replyTo={replyTo}
          onClearReplyTo={() => setReplyTo(undefined)}
        />
      ) : (
        <Notice className="mt-4" icon={thread.locked ? <Lock /> : undefined}>
          {thread.locked
            ? t("reply.locked")
            : !isMember(c)
              ? t("reply.joinFirst")
              : timedOut
                ? t("reply.timedOut")
                : thread.state === community.PostState.HIDDEN
                  ? t("reply.hiddenThread")
                  : t("reply.notAllowed")}
        </Notice>
      )}
      <StampSheet stampId={stampId} onClose={() => setStampId(undefined)} />
    </>
  );
}

function FollowButton({ thread }: { thread: community.Thread }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const following = thread.viewer?.following ?? false;
  const follow = useMutation({
    mutationFn: (next: boolean) =>
      boardClient().setThreadFollow({ threadId: thread.id, following: next }),
    onSuccess: ({ following: next }) => {
      patchThread(queryClient, thread.id, (each) =>
        each.viewer ? { ...each, viewer: { ...each.viewer, following: next } } : each,
      );
      void queryClient.invalidateQueries({ queryKey: communityKeys.followed });
      say(COMMUNITY_ANSWERS, next ? "follow.on" : "follow.off");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  return (
    <Button
      variant={following ? "secondary" : "ghost"}
      size="sm"
      aria-pressed={following}
      loading={follow.isPending}
      icon={following ? <Bell className="size-4" /> : <BellOff className="size-4" />}
      onClick={() => follow.mutate(!following)}
      labels={[t("follow.following"), t("follow.action")]}
    >
      {following ? t("follow.following") : t("follow.action")}
    </Button>
  );
}

/** The menu of a thread: the author's and the staff's actions, then share and report. */
function ThreadActions({
  community: c,
  thread,
}: {
  community: community.Community;
  thread: community.Thread;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const viewer = thread.viewer;
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [history, setHistory] = useState(false);
  const share = useShareMenu({
    title: thread.title,
    subject: { type: common.SubjectType.COMMUNITY_THREAD, id: thread.id },
    report: !viewer?.mine,
    share: c.visibility !== community.CommunityVisibility.HIDDEN,
  });

  const store = (next: community.Thread | undefined) => {
    if (next) storeThread(queryClient, next);
  };
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));
  const pin = useMutation({
    mutationFn: (pinned: boolean) => boardClient().pinThread({ threadId: thread.id, pinned }),
    onSuccess: ({ thread: next }) => {
      store(next);
      say(COMMUNITY_ANSWERS, next?.pinned ? "thread.pinDone" : "thread.unpinDone");
    },
    onError,
  });
  const lock = useMutation({
    mutationFn: (locked: boolean) => boardClient().lockThread({ threadId: thread.id, locked }),
    onSuccess: ({ thread: next }) => {
      store(next);
      say(COMMUNITY_ANSWERS, next?.locked ? "thread.lockDone" : "thread.unlockDone");
    },
    onError,
  });
  const announce = useMutation({
    mutationFn: (announcement: boolean) =>
      boardClient().setAnnouncement({ threadId: thread.id, announcement }),
    onSuccess: ({ thread: next }) => {
      store(next);
      say(COMMUNITY_ANSWERS, next?.announcement ? "thread.announceDone" : "thread.unannounceDone");
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (reason: string) => boardClient().deleteThread({ threadId: thread.id, reason }),
    onSuccess: () => {
      setDeleting(false);
      dropThread(queryClient, thread);
      say(COMMUNITY_ANSWERS, "thread.deleted");
      void navigate({ to: "/g/$handle", params: { handle: c.handle } });
    },
  });

  const entries: Record<ThreadAction, Omit<MenuAction, "label"> & { label?: string }> = {
    edit: { label: t("edit"), icon: <Pencil />, onSelect: () => setEditing(true) },
    pin: { icon: <Pin />, onSelect: () => pin.mutate(true) },
    unpin: { icon: <Pin />, onSelect: () => pin.mutate(false) },
    lock: { icon: <Lock />, onSelect: () => lock.mutate(true) },
    unlock: { icon: <Unlock />, onSelect: () => lock.mutate(false) },
    announce: { icon: <Megaphone />, onSelect: () => announce.mutate(true) },
    unannounce: { icon: <Megaphone />, onSelect: () => announce.mutate(false) },
    history: { label: t("history.action"), icon: <History />, onSelect: () => setHistory(true) },
    reveal: { label: t("reveal.action"), icon: <Eye />, onSelect: () => setRevealing(true) },
    delete: {
      label: t("delete"),
      icon: <Trash2 />,
      danger: true,
      onSelect: () => setDeleting(true),
    },
  };
  const own = threadActions(c, thread).map((action) => ({
    action,
    entry: { label: t(`thread.${action}`), ...entries[action] },
  }));
  const actions: MenuAction[] = [
    ...own.filter(({ action }) => action !== "delete").map(({ entry }) => entry),
    ...share.actions,
    ...own.filter(({ action }) => action === "delete").map(({ entry }) => entry),
  ];

  return (
    <>
      <Menu
        title={thread.title}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={t("thread.more")}>
            <MoreHorizontal className="size-5" />
          </Button>
        }
        actions={actions}
      />
      {share.sheets}
      {editing && <EditThreadDialog thread={thread} onClose={() => setEditing(false)} />}
      {viewer?.mine ? (
        <ConfirmDialog
          open={deleting}
          onOpenChange={setDeleting}
          title={t("thread.deleteTitle")}
          description={t("thread.deleteBody")}
          confirmLabel={t("delete")}
          danger
          loading={remove.isPending}
          onConfirm={() => remove.mutate("", { onError })}
        />
      ) : (
        <ReasonDialog
          open={deleting}
          onOpenChange={setDeleting}
          title={t("thread.deleteTitle")}
          description={t("thread.deleteOtherBody")}
          confirmLabel={t("delete")}
          required
          onConfirm={(reason) => remove.mutateAsync(reason)}
        />
      )}
      <RevealAuthorDialog
        post={revealing ? { case: "threadId", value: thread.id } : undefined}
        onClose={() => setRevealing(false)}
      />
      <ContentHistoryDialog
        content={history ? { case: "threadId", value: thread.id } : undefined}
        onClose={() => setHistory(false)}
      />
    </>
  );
}

function EditThreadDialog({ thread, onClose }: { thread: community.Thread; onClose(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [before] = useState(() => threadEditOf(thread));
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      const changes = threadChanges(before, value);
      if (!changes) return onClose();
      try {
        const { thread: next } = await boardClient().updateThread({
          threadId: thread.id,
          ...changes,
        });
        if (next) storeThread(queryClient, next);
        say(COMMUNITY_ANSWERS, "saved");
        onClose();
      } catch (error) {
        showRefusal(formApi, error, THREAD_FIELD_OF_REASON, NS);
      }
    },
  });
  const body = useComposerField({
    initial: before.body,
    completes: { mentions: "handles" },
    onChange: (text) => form.setFieldValue("body", text),
  });
  const people = usePeopleSuggestions(body);
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(next) => !next && onClose()}
        title={t("thread.editTitle")}
        description={t("thread.editHint")}
        submitLabel={t("save")}
        cancelLabel={false}
      >
        <form.AppField name="title" validators={{ onChange: communityTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="community"
              label={t("compose.title")}
              maxLength={THREAD_TITLE_LENGTH}
            />
          )}
        </form.AppField>

        <form.AppField name="body" validators={{ onChange: threadBodyRule }}>
          {(field) => (
            <div>
              <MessageComposer
                look="box"
                rows={6}
                field={body}
                label={t("compose.body")}
                max={THREAD_BODY_LENGTH}
                inputMax={THREAD_BODY_LENGTH}
                suggestions={people}
              />
              <field.Errors namespace={NS} />
            </div>
          )}
        </form.AppField>
        <form.AppField name="tags" validators={{ onChange: threadTagsRule }}>
          {(field) => (
            <field.TextField
              namespace="community"
              label={t("compose.tags")}
              hint={t("compose.tagsHint")}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

function ReplyItem({
  community: c,
  thread,
  reply,
  onReplyTo,
  onOpenStamp,
  focused,
}: {
  community: community.Community;
  thread: community.Thread;
  reply: community.Reply;
  /** The reply a link pointed at: scrolled to and highlighted. */
  focused?: boolean;
  onReplyTo?: () => void;
  onOpenStamp(stampId: string): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [history, setHistory] = useState(false);
  const viewer = reply.viewer;
  const subject = { type: common.SubjectType.COMMUNITY_REPLY, id: reply.id };
  const root = useRef<HTMLElement>(null);
  // Before it is painted: the replies are first seen with the linked one in view.
  useLayoutEffect(() => {
    if (focused) root.current?.scrollIntoView({ block: "center" });
  }, [focused]);
  const share = useShareMenu({
    title: reply.body.slice(0, 60) || thread.title,
    subject,
    share: false,
    report: !viewer?.mine,
  });
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));
  const remove = useMutation({
    mutationFn: (reason: string) => boardClient().deleteReply({ replyId: reply.id, reason }),
    onSuccess: () => {
      setDeleting(false);
      dropReply(queryClient, reply);
      say(COMMUNITY_ANSWERS, "reply.deleted");
    },
  });

  const entries: Record<ReplyAction, MenuAction> = {
    edit: { label: t("edit"), icon: <Pencil />, onSelect: () => setEditing(true) },
    history: { label: t("history.action"), icon: <History />, onSelect: () => setHistory(true) },
    reveal: { label: t("reveal.action"), icon: <Eye />, onSelect: () => setRevealing(true) },
    delete: {
      label: t("delete"),
      icon: <Trash2 />,
      danger: true,
      onSelect: () => setDeleting(true),
    },
  };
  const own = replyActions(c, reply);
  const actions: MenuAction[] = [
    ...own.filter((action) => action !== "delete").map((action) => entries[action]),
    ...share.actions,
    ...own.filter((action) => action === "delete").map((action) => entries[action]),
  ];

  const quoted = reply.replyTo;
  const quote = useTextInLine(quoted?.excerpt ?? "");
  return (
    <article
      ref={root}
      data-testid="community-reply"
      data-focused={focused || undefined}
      className={cn(
        "rounded-card bg-surface p-4",
        reply.state === community.PostState.HIDDEN && "border-2 border-dashed border-coral",
        focused && "bg-brand-soft/60 ring-2 ring-brand",
      )}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <PostAuthor
            size="sm"
            author={reply.author}
            pseudonym={reply.pseudonym}
            mine={viewer?.mine}
            createdAtMs={Number(reply.createdAt?.seconds ?? 0n) * 1000}
            edited={Boolean(reply.editedAt)}
            badges={
              reply.byThreadAuthor ? (
                <Chip className="bg-lime text-[#17122b]">{t("reply.byThreadAuthor")}</Chip>
              ) : undefined
            }
          />
        </div>
        <span className="pt-1 text-xs font-bold text-ink-faint">#{reply.number}</span>
        {actions.length > 0 && (
          <Menu
            title={t("reply.more", { number: reply.number })}
            trigger={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("reply.more", { number: reply.number })}
              >
                <MoreHorizontal className="size-5" />
              </Button>
            }
            actions={actions}
          />
        )}
      </div>
      {reply.state === community.PostState.HIDDEN && (
        <Notice tone="warn" className="mt-2">
          {reply.hiddenReason === community.HiddenReason.MUTED_WORD
            ? t("hidden.mutedWord")
            : t("hidden.reports")}
        </Notice>
      )}
      {quoted && (
        <div className="mt-2 flex items-start gap-1.5 rounded-xl bg-surface-2 px-3 py-2 text-sm text-ink-soft">
          <CornerDownRight className="mt-0.5 size-4 shrink-0" />
          <p className="min-w-0 flex-1 break-words">
            {quoted.unavailable ? (
              t("reply.quoteGone")
            ) : (
              <>
                <span className="font-bold">
                  {quoted.pseudonym
                    ? pseudonymName(quoted.pseudonym, i18n.language)
                    : nameOf({ user: quoted.author })}
                </span>{" "}
                <EmojiText text={quote} />
              </>
            )}
          </p>
        </div>
      )}
      {editing ? (
        <EditReplyForm reply={reply} onClose={() => setEditing(false)} />
      ) : (
        <PostBody
          body={reply.body}
          mentions={reply.mentions}
          preview={reply.linkPreview}
          className="mt-2"
        />
      )}
      {reply.images.length > 0 && (
        <div className="mt-2">
          <PostImages images={reply.images} mine={viewer?.mine ?? false} />
        </div>
      )}
      {reply.stamp && (
        <button
          type="button"
          className="mt-2 block"
          onClick={() => reply.stamp && onOpenStamp(reply.stamp.id)}
          aria-label={reply.stamp.name || t("compose.stamp")}
        >
          <StampImage stamp={reply.stamp} size={104} />
        </button>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <ReactionBar subject={subject} className="min-w-0 flex-1" />
        {onReplyTo && (
          <Button
            variant="ghost"
            size="sm"
            icon={<ReplyIcon className="size-4" />}
            onClick={onReplyTo}
            aria-label={t("reply.replyTo", { number: reply.number })}
          >
            {t("reply.action")}
          </Button>
        )}
      </div>
      {share.sheets}
      {viewer?.mine ? (
        <ConfirmDialog
          open={deleting}
          onOpenChange={setDeleting}
          title={t("reply.deleteTitle")}
          confirmLabel={t("delete")}
          danger
          loading={remove.isPending}
          onConfirm={() => remove.mutate("", { onError })}
        />
      ) : (
        <ReasonDialog
          open={deleting}
          onOpenChange={setDeleting}
          title={t("reply.deleteTitle")}
          description={t("thread.deleteOtherBody")}
          confirmLabel={t("delete")}
          required
          onConfirm={(reason) => remove.mutateAsync(reason)}
        />
      )}
      <RevealAuthorDialog
        post={revealing ? { case: "replyId", value: reply.id } : undefined}
        onClose={() => setRevealing(false)}
      />
      <ContentHistoryDialog
        content={history ? { case: "replyId", value: reply.id } : undefined}
        onClose={() => setHistory(false)}
      />
    </article>
  );
}

/** A reply being edited in its place. */
function EditReplyForm({ reply, onClose }: { reply: community.Reply; onClose(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  // What was there when it was opened: an edit from elsewhere does not change what is typed.
  const [defaultValues] = useState({ body: reply.body });
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value, formApi }) => {
      try {
        const { reply: next } = await boardClient().updateReply({
          replyId: reply.id,
          body: value.body.trim(),
        });
        if (next) upsertReply(queryClient, next);
        onClose();
      } catch (error) {
        showRefusal(formApi, error, REPLY_FIELD_OF_REASON, NS);
      }
    },
  });
  const body = useComposerField({
    initial: defaultValues.body,
    completes: { mentions: "handles" },
    onChange: (text) => form.setFieldValue("body", text),
  });
  const people = usePeopleSuggestions(body);
  const { input } = body;
  // The person just chose "edit".
  useEffect(() => focusOnOpen(input.current), [input]);
  return (
    <form.AppForm>
      <form.AppField name="body" validators={{ onChange: replyBodyRule }}>
        {(field) => (
          <div>
            <form.Subscribe selector={({ canSubmit, isSubmitting }) => [canSubmit, isSubmitting]}>
              {([canSubmit = false, isSubmitting = false]) => (
                <MessageComposer
                  look="box"
                  className="mt-2"
                  field={body}
                  label={t("reply.editLabel")}
                  sendLabel={t("save")}
                  max={REPLY_BODY_LENGTH}
                  inputMax={REPLY_BODY_LENGTH}
                  suggestions={people}
                  about={{ kind: "edit", title: t("reply.editLabel"), onCancel: onClose }}
                  canSend={canSubmit}
                  sending={isSubmitting}
                  onSend={() => void form.handleSubmit()}
                />
              )}
            </form.Subscribe>
            <field.Errors namespace={NS} />
          </div>
        )}
      </form.AppField>
    </form.AppForm>
  );
}
