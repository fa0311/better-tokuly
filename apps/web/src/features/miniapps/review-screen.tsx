import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { miniAppKeys } from "@tokuly/core/miniapps";
import { toast } from "sonner";
import { handleOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Card, Chip } from "#/components/ui/card";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { useStaffAccess } from "#/features/admin";
import { REVIEW_NOTE_MAX, reviewNoteRule } from "#/features/dev/rules";
import { EmojiText } from "#/features/emoji";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { type dev, NS, reviewClient } from "./api";
import { AppIcon } from "./parts";

/**
 * The staff console's mini-app review: manifests waiting, longest first.
 * A decision names the revision it was made on; one the owner changed since
 * comes back as outdated and is read again. Nobody decides on their own app.
 */
export function ReviewScreen() {
  const { t } = useTranslation(NS);
  const access = useStaffAccess();
  return (
    <Page title={t("review.title")} width="full">
      <div className="mx-auto max-w-3xl">
        {access.moderator ? (
          <Queue />
        ) : (
          <EmptyState emoji="🔐" title={t("review.gateTitle")} body={t("review.gateBody")} />
        )}
      </div>
    </Page>
  );
}

function Queue() {
  const { t } = useTranslation(NS);
  const queue = useInfiniteQuery({
    queryKey: miniAppKeys.queue,
    queryFn: ({ pageParam }) =>
      reviewClient().listMiniAppReviews({ page: { limit: 20, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  if (queue.isPending) return <Skeleton className="h-48" />;
  if (queue.isError)
    return <LoadFailed error={queue.error} retry={() => void queue.refetch()} namespace={NS} />;
  const reviews = queue.data.pages.flatMap((page) => page.reviews);
  if (reviews.length === 0)
    return <EmptyState emoji="🎉" title={t("review.emptyTitle")} body={t("review.emptyBody")} />;
  return (
    <div className="flex flex-col gap-4">
      {reviews.map((review) => (
        <ReviewCard key={`${review.appId}:${review.revision}`} review={review} />
      ))}
      <LoadMore query={queue} />
    </div>
  );
}

function ReviewCard({ review }: { review: dev.MiniAppReview }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const me = useMe();
  const draft = review.draft;
  const owner = review.app?.owner;
  const own = owner?.id === me?.user?.id;
  const form = useAppForm({
    defaultValues: { note: "", decision: "approve" as "approve" | "decline" },
    onSubmit: async ({ value, formApi }) => {
      const approve = value.decision === "approve";
      try {
        await reviewClient().reviewMiniApp({
          appId: review.appId,
          revision: review.revision,
          approve,
          note: value.note.trim(),
        });
        toast.success(t(approve ? "review.approved" : "review.rejected"));
      } catch (error) {
        showRefusal(
          formApi,
          error,
          { REVIEW_NOTE_REQUIRED: "note", REVIEW_NOTE_TOO_LONG: "note" },
          NS,
        );
      }
      await queryClient.invalidateQueries({ queryKey: miniAppKeys.queue });
    },
  });
  const mark = useMutation({
    mutationFn: (adultsOnly: boolean) =>
      reviewClient().markMiniApp({ appId: review.appId, adultsOnly }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: miniAppKeys.queue }),
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  if (!draft) return null;
  return (
    <Card className="flex flex-col gap-3 p-4" data-testid="mini-app-review">
      <div className="flex items-center gap-3">
        <AppIcon icon={draft.icon} name={draft.name} className="size-12" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-black">
            <EmojiText text={draft.name} />
          </p>
          <p className="flex items-center gap-1.5 truncate text-sm text-ink-soft">
            {owner && <Avatar user={owner} size="xs" />}
            {handleOf({ user: owner })} · <EmojiText text={review.app?.name ?? ""} />
          </p>
        </div>
        {review.live && <Chip>{t("review.update")}</Chip>}
      </div>
      <dl className="grid gap-2 text-sm">
        <div>
          <dt className="text-xs font-bold text-ink-faint">{t("review.launchUrl")}</dt>
          <dd className="font-mono text-xs break-all">{draft.launchUrl}</dd>
          {review.live && review.live.launchUrl !== draft.launchUrl && (
            <dd className="font-mono text-xs break-all text-ink-faint line-through">
              {review.live.launchUrl}
            </dd>
          )}
        </div>
        <div>
          <dt className="text-xs font-bold text-ink-faint">{t("review.scopes")}</dt>
          <dd>
            {draft.scopes.length === 0
              ? t("review.noScopes")
              : draft.scopes.map((scope) => (
                  <Chip key={scope} className="mr-1.5 font-mono">
                    {scope}
                  </Chip>
                ))}
          </dd>
        </div>
        {draft.description && (
          <div>
            <dt className="text-xs font-bold text-ink-faint">{t("review.description")}</dt>
            <dd className="text-ink-soft">
              <EmojiText text={draft.description} />
            </dd>
          </div>
        )}
      </dl>
      <div className="rounded-2xl border-2 border-line">
        <SwitchRow
          label={t("review.adultsOnly")}
          hint={t(draft.adultsOnly ? "review.adultsOnlyByDeveloper" : "review.adultsOnlyHint")}
          checked={draft.adultsOnly || (mark.isPending ? mark.variables : review.markedAdultsOnly)}
          disabled={own || draft.adultsOnly || mark.isPending}
          onChange={(on) => mark.mutate(on)}
        />
      </div>
      {own ? (
        <p className="rounded-2xl bg-surface-2 px-3.5 py-3 text-sm font-bold text-ink-soft">
          {t("review.own")}
        </p>
      ) : (
        <form.AppForm>
          <form.Form className="flex flex-col gap-3">
            <form.AppField name="note" validators={{ onChange: reviewNoteRule }}>
              {(field) => (
                <field.TextArea
                  namespace={NS}
                  label={t("review.note")}
                  hint={t("review.noteHint")}
                  maxLength={REVIEW_NOTE_MAX}
                />
              )}
            </form.AppField>
            <div className="flex flex-wrap gap-2">
              <form.SubmitButton name="decision" value="approve">
                {t("review.approve")}
              </form.SubmitButton>
              <form.Subscribe selector={(state) => state.values.note.trim() === ""}>
                {(empty) => (
                  <form.SubmitButton
                    name="decision"
                    value="decline"
                    variant="secondary"
                    disabled={empty}
                  >
                    {t("review.reject")}
                  </form.SubmitButton>
                )}
              </form.Subscribe>
            </div>
          </form.Form>
        </form.AppForm>
      )}
    </Card>
  );
}
