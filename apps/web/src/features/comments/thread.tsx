import { keepPreviousData, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type common, engagement } from "@tokuly/api";
import {
  findComment,
  holdsReply,
  isOwnArriving,
  threadUuid,
  updateThread,
  withComment,
} from "@tokuly/core/comments/thread";
import type { Subject } from "@tokuly/core/engagement";
import { formatNumber } from "@tokuly/core/format";
import { journal } from "@tokuly/core/query";
import { MessageSquareOff, Settings2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { KeepsPlace, PagePlace, usePlace } from "#/components/keep-place";
import { UnsavedForms } from "#/components/leave-guard";
import { LineMenus } from "#/components/message";
import { ArrivedPill, useArrivals } from "#/components/ui/arrivals";
import { Heading } from "#/components/ui/block";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { useMe } from "#/stores/session";
import { commentClient, commentKeys, useCommentIdentities } from "./api";
import { CommentItem } from "./comment-item";
import { Composer } from "./composer";
import { useLinkedComment } from "./linked";
import { useThreadRealtime } from "./realtime";
import { type CommentVideoBridge, ThreadContext } from "./thread-context";

const { CommentSort } = engagement;
type SortTab = "top" | "new";

export interface CommentThreadProps {
  /**
   * What the comments are on. `id` may be the subject's UUID or its short ID;
   * live updates need the UUID (with a short ID they start once the first
   * comment is loaded, which names it).
   */
  subject: Pick<common.SubjectRef, "type" | "id">;
  /** The subject's own public author (for a video: `{ channel }`): their comments get the creator badge. */
  subjectAuthor?: common.Author;
  /**
   * For videos: lets a comment carry the current moment of the player, and
   * makes those moments (and clock times in the text) jump there.
   */
  video?: CommentVideoBridge;
  /** One of the viewer's channels to comment as by default (the subject's own channel, for its owner). */
  defaultChannelId?: string;
  /**
   * `sheet` when it fills a `CommentsSheet`: the sheet's title names the
   * thread and its count, so the thread leaves its own heading out.
   */
  variant?: "page" | "sheet";
  /**
   * What the thread says when it takes no comments, instead of "comments are
   * off": a page whose content is answered its own way and keeps the
   * comments written before readable (a note's earlier comments).
   */
  closedNotice?: string;
  className?: string;
}

/**
 * The comments of any subject — a video, a note, a short, a stream: sorted
 * top or new, one level of replies loaded on demand, a composer with
 * mentions and an optional stamp or image, edit and delete for authors, pin,
 * heart, hide and block for the subject's owner, and new comments arriving
 * live while it is on screen.
 */
export function CommentThread({
  subject,
  subjectAuthor,
  video,
  defaultChannelId,
  variant = "page",
  closedNotice,
  className,
}: CommentThreadProps) {
  const { t, i18n } = useTranslation("comments");
  const queryClient = useQueryClient();
  const me = useMe();
  const [sort, setSort] = useVisitState<SortTab>(`comments ${subject.type} ${subject.id}`, "top");
  const key: Subject = { type: subject.type, id: subject.id };

  const query = useInfiniteQuery({
    queryKey: commentKeys.thread(key, sort === "top" ? CommentSort.TOP : CommentSort.NEWEST),
    queryFn: ({ pageParam, signal }) =>
      commentClient().listComments(
        {
          subject: key,
          sort: sort === "top" ? CommentSort.TOP : CommentSort.NEWEST,
          page: { limit: 20, cursor: pageParam },
        },
        { signal },
      ),
    // Pushes made while a page is read apply to its answer too (`updateThread`).
    persister: journal,
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    // In the other order the same comments stay until its answer is there, and with them the box
    // someone may be writing in.
    placeholderData: keepPreviousData,
  });
  // The owner's way in, the order, the box to write in and the notice of a closed thread stand above
  // the comments and come with their first page, all at once (`waiting`): until then only the title is there.
  const first = query.data?.pages[0];
  const canModerate = first?.viewerCanModerate ?? false;
  const commentsEnabled = first?.commentsEnabled ?? true;
  const total = Number(first?.totalCount ?? 0n);

  // The comment the address leads to is brought to the top, lit and in view. The thread waits for it:
  // coming later it would push what is being read.
  const linked = useLinkedComment(key);
  const focusRoot = linked.root;
  const focusReply = linked.reply;
  // Unread is quiet: the box above the comments has a line for who signs it only where there is a choice.
  const identities = useCommentIdentities(Boolean(me));
  const waiting = query.isPending || identities.isLoading;

  // The comment a link points at joins the list (once), so everything done to it lands in one place.
  const loaded = query.data;
  useEffect(() => {
    if (focusRoot && loaded && !findComment(loaded, focusRoot.id))
      updateThread(queryClient, { type: subject.type, id: subject.id }, (data) =>
        withComment(data, focusRoot, false),
      );
  }, [focusRoot, loaded, queryClient, subject.type, subject.id]);

  const seen = new Set<string>();
  const listed = (query.data?.pages.flatMap((page) => page.comments) ?? []).filter(
    (comment) => !seen.has(comment.id) && seen.add(comment.id),
  );
  const section = useRef<HTMLElement>(null);
  const place = usePlace(section);
  const live = useArrivals(listed);
  const { shown: comments, arrived, start } = live;
  useThreadRealtime(key, threadUuid(key, listed), canModerate, (comment, parentId) => {
    const writing = queryClient.isMutating({ mutationKey: commentKeys.writing(key) }) > 0;
    live.arrives(comment.id, isOwnArriving(comment, { writing, myId: me?.user?.id }), parentId);
  });

  // The comment the link pointed at, then the rest in the order they were read.
  const ordered = focusRoot
    ? [
        comments.find((comment) => comment.id === focusRoot.id) ?? focusRoot,
        ...comments.filter((comment) => comment.id !== focusRoot.id),
      ]
    : comments;

  return (
    <ThreadContext
      value={{
        subject: key,
        canModerate,
        open: commentsEnabled,
        subjectAuthor,
        video,
        defaultChannelId,
        waiting: live.waiting,
        letIn: live.letIn,
        place,
      }}
    >
      <UnsavedForms>
        <section
          ref={section}
          aria-label={t("title")}
          data-testid="comment-thread"
          className={cn("fills-down flex flex-col gap-4", className)}
        >
          <header
            className={cn(
              "flex min-h-11 items-center gap-x-3 gap-y-2",
              !waiting && canModerate && "max-sm:flex-wrap",
            )}
          >
            {variant === "page" && (
              <Heading oneLine>
                {t("title")}
                {query.data && (
                  <span
                    className="ml-2 text-base font-bold text-ink-soft tabular-nums"
                    data-testid="comment-count"
                  >
                    {t("count", { count: total, formatted: formatNumber(i18n.language, total) })}
                  </span>
                )}
              </Heading>
            )}
            <span className="flex-1" />
            {!waiting && canModerate && (
              <Link
                to="/settings/comments"
                className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold text-ink-soft hover:bg-surface-2 hover:text-ink"
              >
                <Settings2 className="size-4 shrink-0" />
                {t("manage")}
              </Link>
            )}
            {/* On a phone the order has a row of its own where the owner's way in is. */}
            {!waiting && canModerate && <span className="basis-full sm:hidden" />}
            {!waiting && (
              <ChoiceChips<SortTab>
                wrap
                label={t("common:choose.order")}
                value={sort}
                onChange={(next) => {
                  live.letIn();
                  setSort(next);
                }}
                options={[
                  { value: "top", label: t("sort.top") },
                  { value: "new", label: t("sort.new") },
                ]}
              />
            )}
          </header>

          {/* A place of its own: the box that comes over the comments pushes nothing that was shown. */}
          {waiting ? (
            <Held>
              <CommentsSkeleton />
            </Held>
          ) : (
            <>
              {!commentsEnabled && query.data && (
                <p className="flex items-center gap-2 rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
                  <MessageSquareOff className="size-5 shrink-0" />
                  {closedNotice ?? (canModerate ? t("disabledOwner") : t("disabled"))}
                </p>
              )}
              {commentsEnabled && query.data && me && <Composer />}

              <div className="-mt-2">
                <ArrivedPill
                  testId="comments-arrived"
                  label={arrived > 0 && t("arrived", { count: arrived })}
                  start={start}
                  className="mb-2"
                  onShow={() => {
                    place.letGo();
                    live.letIn();
                  }}
                />
                <LineMenus
                  holds={(id) =>
                    ordered.some((comment) => comment.id === id) ||
                    focusReply?.id === id ||
                    holdsReply(queryClient, key, id)
                  }
                >
                  {linked.pending ? (
                    <Held>
                      <CommentsSkeleton />
                    </Held>
                  ) : notRead(query) ? (
                    <NotRead query={query} namespace="comments" compact />
                  ) : ordered.length === 0 ? (
                    commentsEnabled && (
                      <EmptyState emoji="💬" title={t("empty.title")} body={t("empty.body")} />
                    )
                  ) : (
                    <div className="flex flex-col gap-5">
                      <PagePlace value={place}>
                        <KeepsPlace>
                          {ordered.map((comment) => (
                            <CommentItem
                              key={comment.id}
                              comment={comment}
                              focused={comment.id === focusRoot?.id && !focusReply}
                              focusReply={comment.id === focusRoot?.id ? focusReply : undefined}
                            />
                          ))}
                        </KeepsPlace>
                      </PagePlace>
                      <LoadMore query={query} />
                    </div>
                  )}
                </LineMenus>
              </div>
            </>
          )}
        </section>
      </UnsavedForms>
    </ThreadContext>
  );
}

function CommentsSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex gap-3">
          <Skeleton className="size-8 shrink-0 rounded-[0.6rem]" />
          <div className="flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-2 h-4 w-full max-w-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
