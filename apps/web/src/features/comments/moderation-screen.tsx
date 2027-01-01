import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { common, engagement } from "@tokuly/api";
import { deletionLead } from "@tokuly/core/comments";
import { COMMENTS_ANSWERS } from "@tokuly/core/comments/answers";
import { RECEIVED_FILTERS } from "@tokuly/core/comments/moderation";
import { Ban, Check, EyeOff, Flag, Trash2, UserSearch, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DecisionPlace, useDecided } from "#/components/decided";
import { useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { RowMore } from "#/components/ui/row-more";
import { SearchField } from "#/components/ui/search-field";
import { Tabs } from "#/components/ui/tabs";
import { ReportDialog } from "#/features/engagement";
import { dropDraftsOf } from "#/lib/drop-drafts";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import {
  commentClient,
  commentKeys,
  moderationClient,
  type ReceivedFilter,
  useHeldCount,
} from "./api";
import { ContextRow } from "./context-row";
import { BlockedCommenters, Rules } from "./moderation-rules";
import type { ModerationTab } from "./moderation-search";
import { useReviewQueueRealtime } from "./realtime";

const { CommentStatus } = engagement;

type ReceivedPages = InfiniteData<engagement.ListReceivedCommentsResponse>;

/**
 * `/settings/comments`: everything about comments that belongs to the
 * signed-in person — the ones waiting for their review, all they received
 * on their own content, the ones they wrote, their screening rules and the
 * people they stopped from commenting.
 */
export function CommentModerationScreen({
  tab,
  onTabChange,
}: {
  tab: ModerationTab;
  onTabChange(tab: ModerationTab): void;
}) {
  const { t } = useTranslation("comments");
  const held = useHeldCount();
  useReviewQueueRealtime();

  return (
    <Page title={t("moderation.title")} back="/settings">
      <div>
        <Tabs<ModerationTab>
          className="mb-4"
          value={tab}
          onChange={onTabChange}
          items={[
            { value: "queue", label: t("moderation.tabs.queue"), badge: held.data },
            { value: "received", label: t("moderation.tabs.received") },
            { value: "mine", label: t("moderation.tabs.mine") },
            { value: "rules", label: t("moderation.tabs.rules") },
            { value: "blocked", label: t("moderation.tabs.blocked") },
          ]}
        />
      </div>
      {tab === "queue" && <Received key="queue" queue />}
      {tab === "received" && <Received key="received" />}
      {tab === "mine" && <MyComments />}
      {tab === "rules" && <Rules />}
      {tab === "blocked" && <BlockedCommenters />}
    </Page>
  );
}

function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy>
      {[0, 1, 2].map((row) => (
        <Skeleton key={row} className="h-32 rounded-card" />
      ))}
    </div>
  );
}

const writerOf = (author: engagement.Comment["author"]) => author?.channel?.id ?? author?.user?.id;

/** Comments other people wrote on the viewer's content: the review queue (`queue`) or all of them with filters. */
function Received({ queue }: { queue?: boolean }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["comments", "message"]);
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<engagement.CommentStatus>(
    queue ? CommentStatus.HELD : CommentStatus.UNSPECIFIED,
  );
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [authorOf, setAuthorOf] = useState<{ commentId: string; name: string } | null>(null);
  const [reporting, setReporting] = useState<engagement.Comment | null>(null);
  const [confirming, setConfirming] = useState<{
    kind: "delete" | "block";
    comment: engagement.Comment;
  } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const filter: ReceivedFilter = { status, query, authorOfCommentId: authorOf?.commentId ?? "" };
  const list = useInfiniteQuery({
    queryKey: commentKeys.receivedList(filter),
    queryFn: ({ pageParam }) =>
      moderationClient().listReceivedComments({
        ...filter,
        page: { limit: 30, cursor: pageParam },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });

  /** Updates (or, with `null`, drops) one row in every cached list of received comments. */
  const patchRow = (commentId: string, next: engagement.Comment | null) => {
    queryClient.setQueriesData<ReceivedPages>({ queryKey: commentKeys.received }, (data) =>
      data
        ? {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              comments: page.comments.flatMap((entry) =>
                entry.comment?.id !== commentId
                  ? [entry]
                  : next
                    ? [{ ...entry, comment: next }]
                    : [],
              ),
            })),
          }
        : data,
    );
  };
  const received = useDecided(
    list.data?.pages.flatMap((page) => page.comments) ?? [],
    ({ comment }) => comment?.id ?? "",
    JSON.stringify([status, query, filter.authorOfCommentId]),
  );
  /** Those that leave the list for what was done here keep their places in it. */
  const rowsOf = (which: (comment: engagement.Comment) => boolean) =>
    received.rows.filter(({ comment }) => comment && which(comment));
  const decided = (said: string, which: (comment: engagement.Comment) => boolean) => {
    for (const entry of rowsOf(which)) received.decide(entry, said);
  };
  const itself = (original: engagement.Comment) => (comment: engagement.Comment) =>
    comment.id === original.id;
  const bySame = (original: engagement.Comment) => (comment: engagement.Comment) =>
    writerOf(comment.author) === writerOf(original.author);
  const refreshCounts = () => {
    void queryClient.invalidateQueries({ queryKey: commentKeys.heldCount });
    // Threads on screen elsewhere show the change the next time they are read.
    void queryClient.invalidateQueries({ queryKey: [...commentKeys.all, "thread"] });
    void queryClient.invalidateQueries({ queryKey: [...commentKeys.all, "replies"] });
  };
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "comments" }));

  const approve = useMutation({
    mutationFn: (comment: engagement.Comment) =>
      received.hold(
        moderationClient().approveComment({ commentId: comment.id }),
        ...rowsOf(itself(comment)),
      ),
    onSuccess: ({ comment }, original) => {
      // In the queue an approved comment is done with; elsewhere it stays, now published.
      const stays = status === CommentStatus.UNSPECIFIED || status === CommentStatus.PUBLISHED;
      if (!stays) decided(t("toast.approved"), ({ id }) => id === original.id);
      patchRow(original.id, stays ? (comment ?? null) : null);
      refreshCounts();
      say(COMMENTS_ANSWERS, "toast.approved");
    },
    onError,
  });
  const hide = useMutation({
    mutationFn: (comment: engagement.Comment) =>
      received.hold(
        moderationClient().hideComment({ commentId: comment.id }),
        ...rowsOf(itself(comment)),
      ),
    onSuccess: ({ comment }, original) => {
      const stays = status === CommentStatus.UNSPECIFIED || status === CommentStatus.HIDDEN;
      if (!stays) decided(t("toast.hidden"), ({ id }) => id === original.id);
      patchRow(original.id, stays ? (comment ?? null) : null);
      refreshCounts();
      say(COMMENTS_ANSWERS, "toast.hidden");
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (comment: engagement.Comment) =>
      received.hold(
        commentClient().deleteComment({ commentId: comment.id }),
        ...rowsOf(itself(comment)),
      ),
    onSuccess: (_response, original) => {
      decided(t("toast.deleted"), ({ id }) => id === original.id);
      patchRow(original.id, null);
      dropDraftsOf("comment", original.id);
      refreshCounts();
      say(COMMENTS_ANSWERS, "toast.deleted");
    },
    onError: (error) => {
      onError(error);
    },
  });
  const block = useMutation({
    mutationFn: (comment: engagement.Comment) =>
      received.hold(
        moderationClient().blockCommenter({ target: { case: "commentId", value: comment.id } }),
        ...rowsOf(bySame(comment)),
      ),
    onSuccess: (_response, original) => {
      // Their comments leave these lists altogether.
      const name = nameOf({ author: original.author });
      decided(t("toast.blocked", { name }), bySame(original));
      void queryClient.invalidateQueries({ queryKey: commentKeys.received });
      void queryClient.invalidateQueries({ queryKey: commentKeys.blocked });
      refreshCounts();
      say(COMMENTS_ANSWERS, "toast.blocked", { name });
    },
    onError: (error) => {
      onError(error);
    },
  });

  const entries = received.rows;
  const filtered =
    query !== "" || authorOf !== null || (!queue && status !== CommentStatus.UNSPECIFIED);

  return (
    <div className="flex flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-ink-soft">
        {queue ? t("moderation.queueLead") : t("moderation.receivedLead")}
      </p>
      {!queue && (
        <>
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder={t("moderation.searchPlaceholder")}
            maxLength={100}
          />
          <ChoiceChips
            label={t("moderation.filter.label")}
            options={RECEIVED_FILTERS.map(({ value, key }) => ({ value, label: t(key) }))}
            value={status}
            onChange={setStatus}
            className="-mx-4 px-4"
          />
        </>
      )}
      {authorOf && (
        <p className="flex items-center gap-2 self-start rounded-full bg-brand-soft py-1 pr-1 pl-4 text-sm font-black text-brand-strong">
          {t("moderation.byAuthor", { name: authorOf.name })}
          <button
            type="button"
            aria-label={t("moderation.clearAuthor")}
            className="grid size-7 place-items-center rounded-full hover:bg-surface"
            onClick={() => setAuthorOf(null)}
          >
            <X className="size-4" />
          </button>
        </p>
      )}

      {notRead(list) ? (
        <NotRead query={list} loading={<RowsSkeleton />} namespace="comments" />
      ) : entries.length === 0 ? (
        filtered ? (
          <EmptyState emoji="🔍" title={t("moderation.emptyFiltered")} />
        ) : queue ? (
          <EmptyState
            emoji="🎉"
            title={t("moderation.emptyQueue")}
            body={t("moderation.emptyQueueBody")}
          />
        ) : (
          <EmptyState
            emoji="💌"
            title={t("moderation.emptyReceived")}
            body={t("moderation.emptyReceivedBody")}
          />
        )
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {entries.map((entry) => {
              const comment = entry.comment;
              if (!comment) return null;
              const published = comment.status === CommentStatus.PUBLISHED;
              return (
                <li key={comment.id}>
                  <ContextRow
                    entry={entry}
                    showAuthor
                    actions={
                      <DecisionPlace said={received.saidOf(entry)} className="w-full">
                        <span className="flex flex-wrap items-center justify-end gap-2">
                          {published ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              icon={<EyeOff className="size-4" />}
                              loading={hide.isPending && hide.variables?.id === comment.id}
                              onClick={() => hide.mutate(comment)}
                            >
                              {t("message:actions.hide")}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="lime"
                              icon={<Check className="size-4" />}
                              loading={approve.isPending && approve.variables?.id === comment.id}
                              onClick={() => approve.mutate(comment)}
                            >
                              {t("actions.approve")}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-danger"
                            icon={<Trash2 className="size-4" />}
                            onClick={() => setConfirming({ kind: "delete", comment })}
                          >
                            {t("message:actions.delete")}
                          </Button>
                          <span className="-m-1 shrink-0">
                            <RowMore
                              name={nameOf({ author: comment.author })}
                              menu={[
                                {
                                  label: t("moderation.onlyThisAuthor"),
                                  icon: <UserSearch />,
                                  onSelect: () =>
                                    setAuthorOf({
                                      commentId: comment.id,
                                      name: nameOf({ author: comment.author }),
                                    }),
                                },
                                {
                                  label: t("engagement:report.action"),
                                  icon: <Flag />,
                                  onSelect: () => setReporting(comment),
                                },
                                {
                                  label: t("message:actions.block"),
                                  icon: <Ban />,
                                  danger: true,
                                  onSelect: () => setConfirming({ kind: "block", comment }),
                                },
                              ]}
                            />
                          </span>
                        </span>
                      </DecisionPlace>
                    }
                  />
                </li>
              );
            })}
          </ul>
          <LoadMore query={list} />
        </>
      )}

      {reporting && (
        <ReportDialog
          subject={{ type: common.SubjectType.COMMENT, id: reporting.id }}
          open
          onOpenChange={(open) => !open && setReporting(null)}
          label={`${nameOf({ author: reporting.author })}: ${reporting.text.slice(0, 80)}`}
        />
      )}
      <ConfirmDialog
        open={confirming?.kind === "delete"}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={t("confirm.deleteTitle")}
        description={deletionLead(t, confirming?.comment.replyCount)}
        confirmLabel={t("message:actions.delete")}
        danger
        send={async () => confirming && remove.mutateAsync(confirming.comment)}
      />
      <ConfirmDialog
        open={confirming?.kind === "block"}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={t("confirm.blockTitle", {
          name: confirming ? nameOf({ author: confirming.comment.author }) : "",
        })}
        description={t("confirm.blockBody")}
        confirmLabel={t("message:actions.block")}
        danger
        send={async () => confirming && block.mutateAsync(confirming.comment)}
      />
    </div>
  );
}

/** Everything the signed-in person has commented, newest first, each leading to where it was written. */
function MyComments() {
  const { t } = useTranslation(["comments", "message"]);
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState<engagement.Comment | null>(null);
  const list = useInfiniteQuery({
    queryKey: commentKeys.mine,
    queryFn: ({ pageParam }) =>
      commentClient().listMyComments({ page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const remove = useMutation({
    mutationFn: (comment: engagement.Comment) =>
      commentClient().deleteComment({ commentId: comment.id }),
    onSuccess: (_response, comment) => {
      dropDraftsOf("comment", comment.id);
      queryClient.setQueryData<InfiniteData<engagement.ListMyCommentsResponse>>(
        commentKeys.mine,
        (data) =>
          data
            ? {
                ...data,
                pages: data.pages.map((page) => ({
                  ...page,
                  comments: page.comments.filter((entry) => entry.comment?.id !== comment.id),
                })),
              }
            : data,
      );
      void queryClient.invalidateQueries({ queryKey: [...commentKeys.all, "thread"] });
      void queryClient.invalidateQueries({ queryKey: [...commentKeys.all, "replies"] });
      say(COMMENTS_ANSWERS, "toast.deleted");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "comments" })),
  });
  const entries = list.data?.pages.flatMap((page) => page.comments) ?? [];

  return (
    <div className="flex flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-ink-soft">{t("moderation.mineLead")}</p>
      {notRead(list) ? (
        <NotRead query={list} loading={<RowsSkeleton />} namespace="comments" />
      ) : entries.length === 0 ? (
        <EmptyState
          emoji="✍️"
          title={t("moderation.emptyMine")}
          body={t("moderation.emptyMineBody")}
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {entries.map(
              (entry) =>
                entry.comment && (
                  <li key={entry.comment.id}>
                    <ContextRow
                      entry={entry}
                      showAuthor={false}
                      actions={
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-danger"
                          icon={<Trash2 className="size-4" />}
                          onClick={() => setDeleting(entry.comment ?? null)}
                        >
                          {t("message:actions.delete")}
                        </Button>
                      }
                    />
                  </li>
                ),
            )}
          </ul>
          <LoadMore query={list} />
        </>
      )}
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("confirm.deleteTitle")}
        description={deletionLead(t, deleting?.replyCount)}
        confirmLabel={t("message:actions.delete")}
        danger
        send={async () => deleting && remove.mutateAsync(deleting)}
      />
    </div>
  );
}
