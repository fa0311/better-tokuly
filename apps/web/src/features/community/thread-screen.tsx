import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, community, toMillis } from "@tokuly/api";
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
  readThread,
  replyActions,
  replyArrivals,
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
import { draftKey } from "@tokuly/core/drafts";
import { type MiniAppPlace, threadPlace } from "@tokuly/core/miniapps";
import { ArrowDownUp, Bell, BellOff, CornerDownRight, Lock } from "lucide-react";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import {
  copyLine,
  type LineAction,
  LineMenu,
  LineMenus,
  MessageComposer,
  MessageLine,
  useComposerField,
  usePeopleSuggestions,
} from "#/components/message";
import { ArrivedPill, useArrivals } from "#/components/ui/arrivals";
import { Heading } from "#/components/ui/block";
import { Button, buttonLook } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Page, Skeleton } from "#/components/ui/page";
import { EmojiText } from "#/features/emoji";
import { ReactionBar, ReportDialog } from "#/features/engagement";
import { useTextInLine } from "#/features/engagement/link-target";
import { SentStamp, StampSheet } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { dropDraftsOf } from "#/lib/drop-drafts";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { useLookedAt } from "#/lib/looked-at";
import { say } from "#/lib/say";
import { askUnsent } from "#/lib/unsent";
import { useDraft } from "#/lib/use-draft";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { boardClient, NS, useChannels, useReplies, useThread } from "./api";
import { ReplyComposer } from "./composer";
import { useCurrentCommunity } from "./context";
import { ContentHistoryDialog, ReasonDialog, RevealAuthorDialog } from "./mod-dialogs";
import { PostAuthor, PostBody, PostFace, PostImages, PostName, TagList } from "./parts";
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
  const { t } = useTranslation(NS);
  const c = useCurrentCommunity();
  const queryClient = useQueryClient();
  const query = useThread(threadId);
  const thread = query.data;
  const back = communityHref(c.handle);
  const member = isMember(c);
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
  if (notRead(query) || !thread || thread.communityId !== c.id)
    return (
      <Page title={c.name} back={back}>
        <NotRead
          query={query}
          namespace={NS}
          gone={
            <Link to="/g/$handle" params={{ handle: c.handle }} className={buttonLook()}>
              {t("thread.toCommunity")}
            </Link>
          }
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
  const [newestFirst, setNewestFirst] = useVisitState(`community thread ${thread.id}`, false);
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
  // Oldest first, a new one goes to the end and moves nothing.
  const live = useArrivals(replies.items ?? [], `${thread.id}:${newestFirst}`);
  const hears = useEffectEvent((reply: community.Reply) => {
    if (newestFirst && reply.threadId === thread.id)
      live.arrives(reply.id, reply.viewer?.mine ?? false);
  });
  useEffect(() => replyArrivals.hear((reply) => hears(reply)), []);
  const viewer = thread.viewer;
  const place = threadPlace(thread);
  const timedOut = timeoutUntilMs(c.viewer, Date.now()) > 0;
  const subject = { type: common.SubjectType.COMMUNITY_THREAD, id: thread.id };

  return (
    <LineMenus
      holds={(id) => id === thread.id || Boolean(replies.items?.some((reply) => reply.id === id))}
    >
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
        <Heading level={1} className="mt-2">
          <EmojiText text={thread.title} />
        </Heading>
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
          card={thread.miniAppCard}
          place={place}
          className="mt-3 text-[16px]"
        />
        {thread.images.length > 0 && (
          <div className="mt-3">
            <PostImages images={thread.images} mine={viewer?.mine ?? false} />
          </div>
        )}
        {thread.stamp && (
          <SentStamp stamp={thread.stamp} size={128} onOpen={setStampId} className="mt-3" />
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
        {/* At the first line of the reactions, however many there come to be. */}
        <div className="mt-4 flex items-start gap-2">
          <ReactionBar subject={subject} className="min-w-0 flex-1" />
          {isMember(c) && (
            <div className="flex h-11 shrink-0 items-center">
              <FollowButton thread={thread} />
            </div>
          )}
        </div>
      </article>

      <div className="mt-6 mb-2 flex items-center gap-2 px-1">
        <Heading level={3} className="flex-1">
          {t("thread.replies", { count: thread.replyCount })}
        </Heading>
        <Button
          variant="ghost"
          size="sm"
          icon={<ArrowDownUp className="size-4" />}
          onClick={() => setNewestFirst(!newestFirst)}
        >
          {newestFirst ? t("reply.newest") : t("reply.oldest")}
        </Button>
      </div>

      <div>
        <ArrivedPill
          testId="replies-arrived"
          label={live.arrived > 0 && t("comments:replies.arrived", { count: live.arrived })}
          start={live.start}
          className="mb-2"
          onShow={live.letIn}
        />
        {replies.isPending || searching ? (
          <Held>
            <Skeleton className="h-24" />
          </Held>
        ) : (replies.items?.length ?? 0) === 0 ? (
          <p className="px-1 py-6 text-center text-sm text-ink-faint">{t("reply.empty")}</p>
        ) : (
          <ol className="flex flex-col gap-2">
            {live.shown.map((reply) => (
              <li key={reply.id}>
                <ReplyItem
                  community={c}
                  thread={thread}
                  reply={reply}
                  focused={reply.id === focusReplyId}
                  place={place}
                  onReplyTo={viewer?.canReply ? () => setReplyTo(reply) : undefined}
                  onOpenStamp={setStampId}
                />
              </li>
            ))}
            <LoadMore query={replies} />
          </ol>
        )}
      </div>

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
    </LineMenus>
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
  const [reporting, setReporting] = useState(false);
  const subject = { type: common.SubjectType.COMMUNITY_THREAD, id: thread.id };
  const share = useShareMenu({
    title: thread.title,
    subject,
    report: false,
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
      dropThread(queryClient, thread);
      dropDraftsOf("thread", thread.id);
      say(COMMUNITY_ANSWERS, "thread.deleted");
      void navigate({ to: "/g/$handle", params: { handle: c.handle } });
    },
  });

  const run: Record<ThreadAction, () => void> = {
    edit: () => setEditing(true),
    pin: () => pin.mutate(true),
    unpin: () => pin.mutate(false),
    lock: () => lock.mutate(true),
    unlock: () => lock.mutate(false),
    announce: () => announce.mutate(true),
    unannounce: () => announce.mutate(false),
    history: () => setHistory(true),
    reveal: () => setRevealing(true),
    delete: () => setDeleting(true),
  };
  const actions: LineAction[] = [
    ...copyLine(thread.body),
    ...threadActions(c, thread).map((key) => ({ key, onSelect: run[key] })),
    ...share.actions.map((action) => ({ ...action, key: "share" as const })),
    ...(viewer?.mine ? [] : [{ key: "report" as const, onSelect: () => setReporting(true) }]),
  ];

  return (
    <>
      <LineMenu id={thread.id} title={thread.title} label={t("thread.more")} actions={actions} />
      {reporting && (
        <ReportDialog subject={subject} open onOpenChange={setReporting} label={thread.title} />
      )}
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
          send={() => remove.mutateAsync("", { onError })}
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
  // What it says: each save is measured against it.
  const [before, setBefore] = useState(() => threadEditOf(thread));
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
        setBefore(value);
        // What was changed while it was being saved stays, for another save.
        if (!threadChanges(value, formApi.state.values)) onClose();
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
  place,
  onOpenStamp,
  focused,
}: {
  community: community.Community;
  thread: community.Thread;
  reply: community.Reply;
  /** The reply a link pointed at: scrolled to and highlighted. */
  focused?: boolean;
  onReplyTo?: () => void;
  /** The thread, for a mini app opened from the reply. */
  place: MiniAppPlace | undefined;
  onOpenStamp(stampId: string): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [history, setHistory] = useState(false);
  const [reporting, setReporting] = useState(false);
  const viewer = reply.viewer;
  const subject = { type: common.SubjectType.COMMUNITY_REPLY, id: reply.id };
  const root = useRef<HTMLElement>(null);
  // Before it is painted: the replies are first seen with the linked one in view.
  useLayoutEffect(() => {
    if (focused) root.current?.scrollIntoView({ block: "center" });
  }, [focused]);
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));
  const remove = useMutation({
    mutationFn: (reason: string) => boardClient().deleteReply({ replyId: reply.id, reason }),
    onSuccess: () => {
      setDeleting(false);
      dropReply(queryClient, reply);
      dropDraftsOf("reply", reply.id);
      say(COMMUNITY_ANSWERS, "reply.deleted");
    },
  });

  const run: Record<ReplyAction, () => void> = {
    edit: () => setEditing(true),
    history: () => setHistory(true),
    reveal: () => setRevealing(true),
    delete: () => setDeleting(true),
  };
  const actions: LineAction[] = [
    ...(onReplyTo ? [{ key: "reply" as const, onSelect: onReplyTo }] : []),
    ...copyLine(reply.body),
    ...replyActions(c, reply).map((key) => ({ key, onSelect: run[key] })),
    ...(viewer?.mine ? [] : [{ key: "report" as const, onSelect: () => setReporting(true) }]),
  ];

  const quoted = reply.replyTo;
  const quote = useTextInLine(quoted?.excerpt ?? "");
  return (
    <>
      <MessageLine
        look="post"
        ref={root}
        data-testid="community-reply"
        data-focused={focused || undefined}
        lit={focused}
        className={cn(
          "rounded-card bg-surface p-4",
          reply.state === community.PostState.HIDDEN && "border-2 border-dashed border-coral",
        )}
        face={<PostFace author={reply.author} pseudonym={reply.pseudonym} />}
        name={<PostName author={reply.author} pseudonym={reply.pseudonym} mine={viewer?.mine} />}
        badges={
          <>
            {reply.byThreadAuthor && (
              <Chip className="bg-lime text-[#17122b]">{t("reply.byThreadAuthor")}</Chip>
            )}
            <span className="text-xs font-bold text-ink-faint">#{reply.number}</span>
          </>
        }
        time={toMillis(reply.createdAt)}
        edited={Boolean(reply.editedAt)}
        menuId={reply.id}
        menuTitle={`#${reply.number}`}
        menuDescription={reply.body.slice(0, 80)}
        menuLabel={t("reply.more", { number: reply.number })}
        actions={editing ? [] : actions}
        foot={<ReactionBar subject={subject} className="min-w-0 flex-1" />}
      >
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
            card={reply.miniAppCard}
            place={place}
            className="mt-2"
          />
        )}
        {reply.images.length > 0 && (
          <div className="mt-2">
            <PostImages images={reply.images} mine={viewer?.mine ?? false} />
          </div>
        )}
        {reply.stamp && (
          <SentStamp stamp={reply.stamp} size={104} onOpen={onOpenStamp} className="mt-2" />
        )}
      </MessageLine>
      {reporting && (
        <ReportDialog
          subject={subject}
          open
          onOpenChange={setReporting}
          label={reply.body.slice(0, 60) || thread.title}
        />
      )}
      {viewer?.mine ? (
        <ConfirmDialog
          open={deleting}
          onOpenChange={setDeleting}
          title={t("reply.deleteTitle")}
          confirmLabel={t("delete")}
          danger
          send={() => remove.mutateAsync("", { onError })}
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
    </>
  );
}

/** A reply being edited in its place. */
function EditReplyForm({ reply, onClose }: { reply: community.Reply; onClose(): void }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const key = draftKey.change("reply", reply.id);
  const draft = useDraft(key);
  // What was there when it was opened: an edit from elsewhere does not change what is typed.
  const [before, setBefore] = useState(reply.body);
  const [defaultValues] = useState({ body: draft.text || before });
  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value, formApi }) => {
      try {
        const { reply: next } = await boardClient().updateReply({
          replyId: reply.id,
          body: value.body.trim(),
        });
        if (next) upsertReply(queryClient, next);
        setBefore(value.body);
        if (body.saved()) onClose();
      } catch (error) {
        showRefusal(formApi, error, REPLY_FIELD_OF_REASON, NS);
      }
    },
  });
  const body = useComposerField({
    draft: key,
    initial: before,
    completes: { mentions: "handles" },
    onChange: (text) => form.setFieldValue("body", text),
  });
  const people = usePeopleSuggestions(body);
  const { input } = body;
  const close = () => {
    draft.save("");
    onClose();
  };
  const cancel = () => (body.text.trim() === before.trim() ? close() : askUnsent(close));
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
                  about={{ kind: "edit", title: t("reply.editLabel"), onCancel: cancel }}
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
