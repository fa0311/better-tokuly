import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { community } from "@tokuly/api";
import { can, communityKeys, reviewedPost } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { Eye, History } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DecisionPlace, type Hold, useDecided } from "#/components/decided";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { RowMore } from "#/components/ui/row-more";
import { EmojiText } from "#/features/emoji";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient, NS, useReviewQueue } from "../api";
import { ContentHistoryDialog, ReasonDialog, RevealAuthorDialog } from "../mod-dialogs";
import { PostAuthor, PostBody, PostImages } from "../parts";

/** Hidden posts waiting for a decision: put back, or removed for good. */
export function QueueSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const queue = useReviewQueue(c.id);
  const posts = useDecided(queue.items ?? [], hiddenPost);
  if (notRead(queue))
    return <NotRead query={queue} loading={<Skeleton className="h-40" />} namespace={NS} />;
  return (
    <div className="flex flex-col gap-3">
      <Notice>{t("manage.queue.hint")}</Notice>
      {posts.rows.length === 0 ? (
        <EmptyState emoji="🧹" title={t("manage.queue.empty")} body={t("manage.queue.emptyBody")} />
      ) : (
        <>
          {posts.rows.map((item) => (
            <QueueItem
              key={hiddenPost(item)}
              community={c}
              item={item}
              said={posts.saidOf(item)}
              hold={(answer) => posts.hold(answer, item)}
              onDecided={(said) => posts.decide(item, said)}
            />
          ))}
          <LoadMore query={queue} />
        </>
      )}
    </div>
  );
}

/** A post as it waits now: one that is hidden again waits anew. */
const hiddenPost = ({ post, hiddenAt }: community.ReviewItem) =>
  `${post.value?.id}:${hiddenAt?.seconds}`;

function QueueItem({
  community: c,
  item,
  said,
  hold,
  onDecided,
}: {
  community: community.Community;
  item: community.ReviewItem;
  said: string | undefined;
  hold: Hold;
  onDecided(said: string): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [removing, setRemoving] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [history, setHistory] = useState(false);
  const post = item.post.value;
  const isThread = item.post.case === "thread";
  const ref = reviewedPost(item);
  const threadId =
    item.post.case === "thread" ? item.post.value.id : (item.post.value?.threadId ?? "");

  const review = useMutation({
    mutationFn: (input: { decision: community.ReviewDecision; reason: string }) =>
      hold(moderationClient().reviewPost({ post: { post: ref }, ...input })),
    onSuccess: (_, { decision }) => {
      setRemoving(false);
      const restored = decision === community.ReviewDecision.RESTORE;
      onDecided(t(restored ? "manage.queue.restored" : "manage.queue.removed"));
      void queryClient.invalidateQueries({ queryKey: communityKeys.queue(c.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.threadLists(c.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.communities });
      say(COMMUNITY_ANSWERS, restored ? "manage.queue.restored" : "manage.queue.removed");
    },
  });
  if (!post) return null;
  return (
    <article className="rounded-card bg-surface p-4">
      <div className="flex items-center gap-1.5">
        <Chip className="bg-coral text-[#17122b]">
          {item.reason === community.HiddenReason.MUTED_WORD
            ? t("manage.queue.mutedWord")
            : t("manage.queue.reports", { count: item.reportCount })}
        </Chip>
        <Chip>{isThread ? t("manage.queue.thread") : t("manage.queue.reply")}</Chip>
        <span className="-my-2.5 -mr-2 ml-auto">
          <RowMore
            name={item.threadTitle}
            menu={[
              {
                id: "history",
                label: t("history.action"),
                icon: <History />,
                onSelect: () => setHistory(true),
              },
              ...(post.pseudonym && can(c, community.Permission.REVEAL_AUTHOR)
                ? [
                    {
                      id: "reveal",
                      label: t("reveal.action"),
                      icon: <Eye />,
                      onSelect: () => setRevealing(true),
                    },
                  ]
                : []),
            ]}
          />
        </span>
      </div>
      <Link
        to="/g/$handle/t/$threadId"
        params={{ handle: c.handle, threadId }}
        className="mt-2 block break-words text-sm font-bold text-brand"
      >
        <EmojiText text={item.threadTitle} />
      </Link>
      <div className="mt-2">
        <PostAuthor
          size="sm"
          author={post.author}
          pseudonym={post.pseudonym}
          mine={post.viewer?.mine}
          createdAtMs={Number(post.createdAt?.seconds ?? 0n) * 1000}
        />
      </div>
      <PostBody
        body={post.body}
        mentions={post.mentions}
        preview={post.linkPreview}
        card={post.miniAppCard}
        className="mt-2"
      />
      {post.images.length > 0 && (
        <div className="mt-2">
          <PostImages images={post.images} mine={post.viewer?.mine ?? false} />
        </div>
      )}
      <DecisionPlace said={said} className="mt-3">
        <div className="flex justify-end gap-2">
          <Button
            variant="danger"
            size="sm"
            disabled={review.isPending}
            onClick={() => setRemoving(true)}
          >
            {t("manage.queue.remove")}
          </Button>
          <Button
            variant="lime"
            size="sm"
            disabled={review.isPending}
            onClick={() =>
              review.mutate(
                { decision: community.ReviewDecision.RESTORE, reason: "" },
                { onError: (error) => toast.error(errorMessage(error, { namespace: NS })) },
              )
            }
          >
            {t("manage.queue.restore")}
          </Button>
        </div>
      </DecisionPlace>
      <ReasonDialog
        open={removing}
        onOpenChange={setRemoving}
        title={t("manage.queue.removeTitle")}
        description={t("manage.queue.removeBody")}
        confirmLabel={t("manage.queue.remove")}
        onConfirm={(reason) =>
          review.mutateAsync({ decision: community.ReviewDecision.REMOVE, reason })
        }
      />
      <RevealAuthorDialog post={revealing ? ref : undefined} onClose={() => setRevealing(false)} />
      <ContentHistoryDialog content={history ? ref : undefined} onClose={() => setHistory(false)} />
    </article>
  );
}
