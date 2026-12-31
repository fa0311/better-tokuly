import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { emoji as emojiApi, toDate } from "@tokuly/api";
import { emojiKeys, shortcode, toCatalogEmoji } from "@tokuly/core/emoji";
import { formatDate } from "@tokuly/core/format";
import { BadgeCheck, Check, Pencil, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DecisionPlace, type Hold, useDecided } from "#/components/decided";
import { UserHandle, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { Fact, Facts } from "#/components/ui/facts";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { EmojiImage } from "../emoji";
import { ThemePreview } from "../parts";
import { EmojiEditDialog, ReasonDialog } from "./dialogs";
import { emojiAdminClient, UserLine, useAdminRefresh } from "./shared";

export function useReviewQueue() {
  return useInfiniteQuery({
    queryKey: emojiKeys.adminQueue,
    queryFn: ({ pageParam }) =>
      emojiAdminClient().listReviewQueue({ page: { limit: 20, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
}

/** The review queue: what people submitted, oldest first, each with everything needed to decide. */
export function ReviewQueue() {
  const { t } = useTranslation("emoji");
  const queue = useReviewQueue();
  const items = useDecided(queue.data?.pages.flatMap((page) => page.emojis) ?? [], submissionOf);
  if (notRead(queue))
    return (
      <NotRead
        query={queue}
        namespace="emoji"
        loading={
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        }
      />
    );
  if (items.rows.length === 0)
    return <EmptyState emoji="🍵" title={t("admin.queueEmpty")} body={t("admin.queueEmptyBody")} />;
  return (
    <>
      <p className="mb-3 text-sm font-bold text-ink-soft">
        {t("admin.waiting", { count: queue.data.pages[0]?.pendingCount ?? items.rows.length })}
      </p>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {items.rows.map(
          (item) =>
            item.emoji && (
              <ReviewCard
                key={submissionOf(item)}
                detail={item}
                said={items.saidOf(item)}
                hold={(answer) => items.hold(answer, item)}
                onDecided={(action) =>
                  items.decide(item, t(`admin.history.${ACTION_KEYS[action]}`))
                }
              />
            ),
        )}
      </div>
      <LoadMore query={queue} />
    </>
  );
}

/** An emoji that was turned down can be handed in again: another line of its history. */
const submissionOf = ({ emoji, history }: emojiApi.EmojiDetail) =>
  `${emoji?.id}:${history.filter(({ action }) => action === emojiApi.ReviewAction.SUBMITTED).length}`;

const ACTION_KEYS: Record<emojiApi.ReviewAction, string> = {
  [emojiApi.ReviewAction.UNSPECIFIED]: "edited",
  [emojiApi.ReviewAction.SUBMITTED]: "submitted",
  [emojiApi.ReviewAction.APPROVED]: "approved",
  [emojiApi.ReviewAction.REJECTED]: "rejected",
  [emojiApi.ReviewAction.DISABLED]: "disabled",
  [emojiApi.ReviewAction.ENABLED]: "enabled",
  [emojiApi.ReviewAction.ADDED]: "added",
  [emojiApi.ReviewAction.IMPORTED]: "imported",
  [emojiApi.ReviewAction.EDITED]: "edited",
  [emojiApi.ReviewAction.TAKEN_DOWN]: "takenDown",
};

/** What happened to an emoji so far, newest first. */
export function History({ records }: { records: emojiApi.ReviewRecord[] }) {
  const { t, i18n } = useTranslation("emoji");
  if (records.length === 0) return null;
  return (
    <ol className="flex flex-col gap-1 text-xs text-ink-soft">
      {records.map((record, index) => {
        const at = toDate(record.createdAt);
        return (
          // Records have no ID and never reorder.
          <li key={index} className="flex flex-wrap gap-x-2">
            <span className="font-bold text-ink">
              {t(`admin.history.${ACTION_KEYS[record.action]}`)}
            </span>
            {record.actor && <UserHandle user={record.actor} />}
            {at && (
              <span className="text-ink-faint">{formatDate(i18n.language, at, "dayTime")}</span>
            )}
            {record.note && <span className="w-full break-words">{record.note}</span>}
          </li>
        );
      })}
    </ol>
  );
}

function ReviewCard({
  detail,
  said,
  hold,
  onDecided,
}: {
  detail: emojiApi.EmojiDetail;
  said: string | undefined;
  hold: Hold;
  onDecided(action: emojiApi.ReviewAction): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("emoji");
  const refresh = useAdminRefresh();
  const entry = toCatalogEmoji(detail.emoji as emojiApi.CustomEmoji);
  const code = shortcode(entry.name);
  const [rejecting, setRejecting] = useState(false);
  const [editing, setEditing] = useState(false);

  const onError = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: "emoji" }));
    // Someone else may have decided meanwhile: show the queue as it is.
    void refresh();
  };
  const approve = useMutation({
    mutationFn: () => hold(emojiAdminClient().approveEmoji({ emojiId: entry.id })),
    onSuccess: async () => {
      toast.success(t("admin.approved", { code }));
      onDecided(emojiApi.ReviewAction.APPROVED);
      await refresh();
    },
    onError,
  });
  const reject = useMutation({
    mutationFn: (reason: string) =>
      hold(emojiAdminClient().rejectEmoji({ emojiId: entry.id, reason })),
    onSuccess: async () => {
      setRejecting(false);
      toast.success(t("admin.rejected", { code }));
      onDecided(emojiApi.ReviewAction.REJECTED);
      await refresh();
    },
    // The dialog says why; the queue is shown as it is now.
    onError: () => void refresh(),
  });
  const trust = useMutation({
    mutationFn: () =>
      emojiAdminClient().setSubmitterTrusted({ userId: detail.author?.id ?? "", trusted: true }),
    onSuccess: async () => {
      toast.success(t("admin.trustedDone", { name: nameOf({ user: detail.author }) }));
      await refresh();
    },
    onError,
  });

  return (
    <article
      data-testid="review-card"
      aria-label={code}
      className="rounded-2xl border-2 border-line bg-surface p-4"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-surface-2">
          <EmojiImage emoji={entry} size={48} reveal className="size-12" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-lg font-bold">{code}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {entry.category && <Chip>{entry.category}</Chip>}
            {entry.animated && <Chip>{t("flags.animated")}</Chip>}
            {entry.sensitive && (
              <Chip className="bg-coral text-[#17122b]">{t("flags.sensitive")}</Chip>
            )}
          </div>
        </div>
      </div>
      <ThemePreview className="mt-3">
        <p>
          {t("form.previewBefore")}
          <EmojiImage emoji={entry} reveal />
          {t("form.previewAfter")}
        </p>
      </ThemePreview>
      <Facts className="mt-3">
        <Fact label={t("detail.author")}>
          <UserLine user={detail.author} />
        </Fact>
        <Fact label={t("fields.aliasesShort")}>{entry.aliases.join(" · ") || "—"}</Fact>
        <Fact label={t("fields.licenseShort")}>
          <span className="whitespace-pre-wrap">{detail.license || "—"}</span>
        </Fact>
      </Facts>
      {detail.history.length > 1 && (
        <div className="mt-3 rounded-xl bg-surface-2 px-3 py-2">
          <History records={detail.history} />
        </div>
      )}
      <DecisionPlace said={said} className="mt-4">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="lime"
            size="sm"
            icon={<Check className="size-4" />}
            loading={approve.isPending}
            onClick={() => approve.mutate()}
          >
            {t("admin.approve")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<X className="size-4" />}
            onClick={() => setRejecting(true)}
          >
            {t("admin.reject")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Pencil className="size-4" />}
            onClick={() => setEditing(true)}
          >
            {t("admin.edit")}
          </Button>
          {detail.author && !detail.author.deleted && (
            <Button
              variant="ghost"
              size="sm"
              icon={<BadgeCheck className="size-4" />}
              loading={trust.isPending}
              onClick={() => trust.mutate()}
            >
              {t("admin.trustAuthor")}
            </Button>
          )}
        </div>
      </DecisionPlace>
      <ReasonDialog
        open={rejecting}
        onOpenChange={setRejecting}
        title={t("admin.rejectTitle", { code })}
        confirmLabel={t("admin.reject")}
        onConfirm={reject.mutateAsync}
      />
      {editing && <EmojiEditDialog detail={detail} open onOpenChange={setEditing} />}
    </article>
  );
}
