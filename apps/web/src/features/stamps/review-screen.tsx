import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type common, stamp, toDate } from "@tokuly/api";
import { draftKey } from "@tokuly/core/drafts";
import { formatDate } from "@tokuly/core/format";
import { patchPack, stampKeys } from "@tokuly/core/stamps";
import { STAMPS_ANSWERS } from "@tokuly/core/stamps/answers";
import { PACK_REJECTION_MAX, packRejectionRule } from "@tokuly/core/stamps/rules";
import {
  BadgeCheck,
  Check,
  MoreHorizontal,
  ShieldCheck,
  ShieldOff,
  UserRound,
  X,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";
import { DecisionPlace, type Hold, useDecided } from "#/components/decided";
import { UserHandle, UserLink, UserName, useHandleOf, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Coins } from "#/components/ui/coins";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { LoadMore } from "#/components/ui/load-more";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SearchField } from "#/components/ui/search-field";
import { SwitchRow } from "#/components/ui/switch";
import { Tabs } from "#/components/ui/tabs";
import { ConsolePage } from "#/features/admin/console";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useDraft } from "#/lib/use-draft";
import { useTranslation } from "#/lib/use-translation";
import { reviewClient, storeClient } from "./api";
import { PackCover, PackRow, StampTile } from "./parts";
import { StampImage } from "./stamp-image";

type Tab = "queue" | "store";

/**
 * The staff page for stamps, inside the admin console: the review queue
 * (approve or decline what creators submitted) and the store's shelves
 * (what is featured, which creators publish without review).
 */
export function ReviewScreen() {
  const { t } = useTranslation("stamps");
  const [tab, setTab] = useState<Tab>("queue");
  const queue = useInfiniteQuery({
    queryKey: stampKeys.reviewQueue,
    queryFn: ({ pageParam }) =>
      reviewClient().listReviewQueue({ page: { limit: 10, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const waiting = queue.data?.pages[0]?.pendingCount;

  return (
    <ConsolePage title={t("review.title")}>
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        items={[
          { value: "queue", label: t("review.tabs.queue"), badge: waiting },
          { value: "store", label: t("review.tabs.store") },
        ]}
      />
      <div className="mt-4">
        {tab === "queue" &&
          (notRead(queue) ? (
            <NotRead
              query={queue}
              namespace="stamps"
              loading={
                <div className="flex flex-col gap-4">
                  <Skeleton className="h-64" />
                  <Skeleton className="h-64" />
                </div>
              }
            />
          ) : (
            <Queue
              items={queue.data.pages.flatMap((page) => page.items)}
              waiting={waiting ?? 0}
              more={<LoadMore query={queue} />}
            />
          ))}
        {tab === "store" && <StoreShelves />}
      </div>
    </ConsolePage>
  );
}

// ───────────────────────────── Queue ─────────────────────────────

function Queue({
  items,
  waiting,
  more,
}: {
  items: stamp.ReviewItem[];
  waiting: number;
  more: ReactNode;
}) {
  const { t } = useTranslation("stamps");
  const packs = useDecided(items, submissionOf);
  if (packs.rows.length === 0)
    return <EmptyState emoji="🍵" title={t("review.empty")} body={t("review.emptyBody")} />;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-bold text-ink-soft">{t("review.waiting", { count: waiting })}</p>
      {packs.rows.map(
        (item) =>
          item.pack?.summary && (
            <ReviewCard
              key={submissionOf(item)}
              item={item}
              said={packs.saidOf(item)}
              hold={(answer) => packs.hold(answer, item)}
              onDecided={(decision) => packs.decide(item, t(decisionKey(decision)))}
            />
          ),
      )}
      {more}
    </div>
  );
}

const submissionOf = ({ pack }: stamp.ReviewItem) =>
  `${pack?.summary?.id}:${pack?.review?.submittedAt?.seconds}`;

function useTrust() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { userId: string; trusted: boolean }) =>
      reviewClient().setCreatorTrusted(input),
    onSuccess: (_, input) => {
      say(STAMPS_ANSWERS, input.trusted ? "toast.trusted" : "toast.untrusted");
      return queryClient.invalidateQueries({ queryKey: stampKeys.review });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "stamps" })),
  });
}

/** One submission: everything a moderator needs to decide, and the two decisions. */
function ReviewCard({
  item,
  said,
  hold,
  onDecided,
}: {
  item: stamp.ReviewItem;
  said: string | undefined;
  hold: Hold;
  onDecided(decision: stamp.ReviewDecision): void;
}) {
  const handleOf = useHandleOf();
  const { t, i18n } = useTranslation("stamps");
  const queryClient = useQueryClient();
  const pack = item.pack!;
  const summary = pack.summary!;
  const creator = summary.creator;
  const submitted = toDate(pack.review?.submittedAt);
  const fresh = pack.stamps.filter((entry) => entry.pendingReview).length;
  // While a pack waits, "needs review" is exactly "its creator is not trusted".
  const trusted = pack.review ? !pack.review.needsReview : false;

  const [rejecting, setRejecting] = useState(false);
  const [preview, setPreview] = useState<stamp.Stamp | null>(null);

  const decided = (decision: stamp.ReviewDecision) => {
    onDecided(decision);
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: stampKeys.review }),
      queryClient.invalidateQueries({ queryKey: stampKeys.store }),
    ]);
  };
  const onError = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: "stamps" }));
    // Someone else may have decided meanwhile: show the queue as it is.
    void queryClient.invalidateQueries({ queryKey: stampKeys.review });
  };
  const approve = useMutation({
    mutationFn: () => hold(reviewClient().approvePack({ packId: summary.id })),
    onSuccess: () => {
      say(STAMPS_ANSWERS, "toast.approved", { name: summary.name });
      return decided(stamp.ReviewDecision.APPROVED);
    },
    onError,
  });
  const reason = useDraft(draftKey.refusal(summary.id));
  const rejection = useAppForm({
    defaultValues: { reason: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await hold(reviewClient().rejectPack({ packId: summary.id, reason: value.reason.trim() }));
      } catch (error) {
        showRefusal(formApi, error, { REASON_REQUIRED: "reason" }, "stamps");
        // Someone else may have decided meanwhile: show the queue as it is.
        return queryClient.invalidateQueries({ queryKey: stampKeys.review });
      }
      reason.save("");
      setRejecting(false);
      say(STAMPS_ANSWERS, "toast.rejected", { name: summary.name });
      await decided(stamp.ReviewDecision.REJECTED);
    },
  });
  const trust = useTrust();

  return (
    <article
      className="rounded-2xl border-2 border-line bg-surface"
      data-testid="review-item"
      aria-label={summary.name}
    >
      {/* Drawn by hand: the head of the pack under review, with its two decisions. */}
      <header className="flex flex-wrap items-center gap-3 border-b-2 border-line p-4">
        <PackCover pack={summary} className="size-16 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 basis-48">
          <Heading oneLine>{summary.name}</Heading>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            {summary.official ? (
              <span className="inline-flex items-center gap-1 font-bold text-brand">
                <BadgeCheck className="size-4" />
                {t("official")}
              </span>
            ) : creator ? (
              <UserLink
                user={creator}
                className="inline-flex min-w-0 items-center gap-1.5 font-bold hover:underline"
              >
                <Avatar user={creator} size="xs" />
                <span className="truncate">
                  <UserName user={creator} link={false} />
                </span>
                <UserHandle user={creator} className="text-ink-faint" />
              </UserLink>
            ) : (
              <span className="text-ink-faint">{t("deletedCreator")}</span>
            )}
            {summary.price > 0 ? (
              <Coins amount={summary.price} size="sm" />
            ) : (
              <span className="font-bold text-ink-soft">{t("free")}</span>
            )}
            {submitted && (
              <span className="text-xs text-ink-faint">
                {t("review.submitted", {
                  date: formatDate(i18n.language, submitted, "dateTime"),
                })}
              </span>
            )}
          </div>
        </div>
        {/* On phones the two decisions get a row of their own, so the pack's details keep their room. */}
        <DecisionPlace said={said} className="w-full shrink-0 sm:w-auto">
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              icon={<X className="size-4" />}
              onClick={() => setRejecting(true)}
            >
              {t("review.reject")}
            </Button>
            <Button
              variant="lime"
              icon={<Check className="size-4" />}
              loading={approve.isPending}
              onClick={() => approve.mutate()}
            >
              {t("review.approve")}
            </Button>
          </div>
        </DecisionPlace>
      </header>

      <div className="grid gap-4 p-4 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <p className="pb-1 text-xs font-bold text-ink-faint">
            {t("review.stamps", { count: pack.stamps.length, fresh })}
          </p>
          <div className="grid grid-cols-4 gap-1 rounded-2xl bg-surface-2 p-2 sm:grid-cols-6 xl:grid-cols-8">
            {pack.stamps.map((entry) => (
              <StampTile
                key={entry.stampRef?.id}
                item={entry}
                hidePending={fresh === pack.stamps.length}
                onPress={setPreview}
              />
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-3 text-sm">
          {pack.description ? (
            <p className="leading-relaxed break-words whitespace-pre-wrap">{pack.description}</p>
          ) : (
            <p className="text-ink-faint">{t("studio.pack.noDescription")}</p>
          )}
          {summary.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {summary.tags.map((tag) => (
                <Chip key={tag}>#{tag}</Chip>
              ))}
            </div>
          )}
          {creator && !summary.official && (
            <div className="rounded-2xl border-2 border-line">
              <SwitchRow
                label={t("review.trust")}
                hint={t("review.trustHint")}
                checked={trusted}
                disabled={said !== undefined}
                sending={trust.isPending}
                onChange={(next) => trust.mutate({ userId: creator.id, trusted: next })}
              />
            </div>
          )}
          {item.history.length > 0 && (
            <div>
              <p className="pb-1 text-xs font-black text-ink-soft">{t("review.history")}</p>
              <ul className="flex flex-col gap-1.5">
                {item.history.map((record, index) => (
                  <li key={index} className="rounded-xl bg-surface-2 px-3 py-2">
                    <p className="flex flex-wrap items-baseline gap-x-2 text-xs font-bold">
                      <span>{t(decisionKey(record.decision))}</span>
                      <span className="text-ink-faint">
                        {formatDate(i18n.language, toDate(record.decidedAt), "dateNumeric")}
                        {record.moderator && ` · ${handleOf({ user: record.moderator })}`}
                      </span>
                    </p>
                    {record.note && (
                      <p className="mt-0.5 break-words whitespace-pre-wrap">{record.note}</p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <rejection.AppForm>
        <FormDialog
          open={rejecting}
          onOpenChange={setRejecting}
          startsFrom={() => ({ reason: reason.text })}
          title={t("review.rejectTitle", { name: summary.name })}
          description={t("review.rejectBody")}
          submitLabel={t("review.reject")}
          danger
        >
          <rejection.AppField
            name="reason"
            validators={{ onChange: packRejectionRule }}
            listeners={{ onChange: ({ value }) => reason.save(value) }}
          >
            {(field) => (
              <field.TextArea
                namespace="stamps"
                label={t("review.reason")}
                placeholder={t("review.reasonPlaceholder")}
                maxLength={PACK_REJECTION_MAX}
                data-kept={reason.kept ? "" : undefined}
                rows={3}
                autoFocus
              />
            )}
          </rejection.AppField>
        </FormDialog>
      </rejection.AppForm>
      <Dialog
        open={preview !== null}
        onOpenChange={(open) => !open && setPreview(null)}
        title={preview?.stampRef?.name || t("stamp.unnamed")}
      >
        {preview?.stampRef && (
          <div className="flex flex-col items-center gap-3">
            <div className="grid w-full place-items-center rounded-[2rem] bg-surface-2 py-6">
              <StampImage stamp={preview.stampRef} size={224} play="always" />
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {preview.pendingReview && (
                <Chip className="bg-sun text-[#17122b]">{t("stamp.pending")}</Chip>
              )}
              {preview.emoji && <Chip className="text-sm">{preview.emoji}</Chip>}
              {preview.keywords.map((keyword) => (
                <Chip key={keyword}>{keyword}</Chip>
              ))}
            </div>
          </div>
        )}
      </Dialog>
    </article>
  );
}

function decisionKey(decision: stamp.ReviewDecision): string {
  switch (decision) {
    case stamp.ReviewDecision.APPROVED:
      return "review.decisions.approved";
    case stamp.ReviewDecision.REJECTED:
      return "review.decisions.rejected";
    case stamp.ReviewDecision.REMOVED:
      return "review.decisions.removed";
    default:
      return "review.decisions.unknown";
  }
}

// ───────────────────────────── Store shelves ─────────────────────────────

const SHELVES = ["featured", "new", "popular"] as const;
type Shelf = (typeof SHELVES)[number];
const SHELF_SECTION: Record<Shelf, stamp.StoreSection> = {
  featured: stamp.StoreSection.FEATURED,
  new: stamp.StoreSection.NEW,
  popular: stamp.StoreSection.POPULAR,
};

/** Published packs with the two things moderation decides about them: featured or not, creator trusted or not. */
function StoreShelves() {
  const { t } = useTranslation("stamps");
  const [shelf, setShelf] = useState<Shelf>("featured");
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const packs = useInfiniteQuery({
    queryKey: query
      ? stampKeys.storeSearch(query, stamp.PriceFilter.UNSPECIFIED)
      : stampKeys.storeList(SHELF_SECTION[shelf], "", stamp.PriceFilter.UNSPECIFIED),
    queryFn: async ({ pageParam }) => {
      const page = { limit: 24, cursor: pageParam };
      const response = query
        ? await storeClient().searchPacks({ query, page })
        : await storeClient().listStorePacks({ section: SHELF_SECTION[shelf], page });
      return { packs: response.packs, next: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.next || undefined,
  });
  // One taken off the shelf that is looked at stays there with its switch, which puts it back.
  const shown = useDecided(
    packs.data?.pages.flatMap((page) => page.packs) ?? [],
    (pack) => pack.id,
    `${query ? "" : shelf}:${query}`,
  );
  const items = shown.rows;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed text-ink-soft">{t("review.storeLead")}</p>
      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          className="min-w-56 flex-1"
          value={text}
          onChange={setText}
          placeholder={t("review.storeSearch")}
        />
        {!query && (
          <ChoiceChips<Shelf>
            label={t("common:choose.show")}
            value={shelf}
            onChange={setShelf}
            options={SHELVES.map((value) => ({ value, label: t(`review.shelves.${value}`) }))}
          />
        )}
      </div>
      {notRead(packs) ? (
        <NotRead
          query={packs}
          namespace="stamps"
          loading={
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {[0, 1, 2, 3].map((index) => (
                <Skeleton key={index} className="h-32" />
              ))}
            </div>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          emoji="🧺"
          title={
            query
              ? t("browse.noResults", { query })
              : shelf === "featured"
                ? t("review.noFeatured")
                : t("browse.empty")
          }
        />
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
            {items.map((pack) => (
              <li key={pack.id}>
                <ShelfCard
                  pack={pack}
                  hold={(answer) => shown.hold(answer, pack)}
                  onSwitched={(now) => shown.decide(now, "")}
                />
              </li>
            ))}
          </ul>
          <LoadMore query={packs} />
        </>
      )}
    </div>
  );
}

function ShelfCard({
  pack,
  hold,
  onSwitched,
}: {
  pack: stamp.PackSummary;
  hold: Hold;
  onSwitched(pack: stamp.PackSummary): void;
}) {
  const { t } = useTranslation("stamps");
  const queryClient = useQueryClient();
  const feature = useMutation({
    mutationFn: (featured: boolean) =>
      hold(reviewClient().setPackFeatured({ packId: pack.id, featured })),
    // The switch flips at once and flips back if the server refuses.
    onMutate: (featured) =>
      patchPack(queryClient, pack.id, (summary) => ({ ...summary, featured })),
    onSuccess: (response, featured) => {
      const updated = response.pack;
      if (updated)
        patchPack(queryClient, pack.id, (summary) => ({ ...summary, featured: updated.featured }));
      say(STAMPS_ANSWERS, featured ? "toast.featured" : "toast.unfeatured", { name: pack.name });
      onSwitched({ ...pack, featured });
      return queryClient.invalidateQueries({ queryKey: stampKeys.store });
    },
    onError: (error, featured) => {
      patchPack(queryClient, pack.id, (summary) => ({ ...summary, featured: !featured }));
      toast.error(errorMessage(error, { namespace: "stamps" }));
    },
  });

  return (
    <div className="rounded-2xl border-2 border-line bg-surface p-1" data-testid="shelf-pack">
      <PackRow
        pack={pack}
        trailing={
          pack.creator && !pack.official ? <CreatorMenu creator={pack.creator} /> : undefined
        }
      />
      <SwitchRow
        label={t("review.featured")}
        hint={t("review.featuredHint")}
        checked={pack.featured}
        sending={feature.isPending}
        onChange={(next) => feature.mutate(next)}
      />
    </div>
  );
}

/**
 * Trust controls for the creator of a published pack. Whether they are
 * trusted is read when the menu opens (one creator at a time, not one call
 * per pack on the shelf), and only the change that applies is offered.
 */
function CreatorMenu({ creator }: { creator: common.UserSummary }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("stamps");
  const trust = useTrust();
  const [opened, setOpened] = useState(false);
  const [asking, setAsking] = useState<boolean | null>(null);
  const current = useQuery({
    queryKey: stampKeys.creatorTrusted(creator.id),
    queryFn: async () => (await reviewClient().getCreatorTrusted({ userId: creator.id })).trusted,
    enabled: opened,
  });
  // Unknown when the read failed: both changes are offered, as each is confirmed.
  const trusted = current.isLoadingError ? null : current.data;
  return (
    <>
      <Menu
        title={nameOf({ user: creator })}
        onOpenChange={(open) => open && setOpened(true)}
        trigger={
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t("review.creatorMenu", { name: nameOf({ user: creator }) })}
          >
            <MoreHorizontal className="size-5" />
          </Button>
        }
        actions={[
          ...(trusted !== true
            ? [
                {
                  label: t("review.trustCreator"),
                  icon: <ShieldCheck />,
                  disabled: trusted === undefined,
                  onSelect: () => setAsking(true),
                },
              ]
            : []),
          ...(trusted !== false
            ? [
                {
                  label: t("review.untrustCreator"),
                  icon: <ShieldOff />,
                  disabled: trusted === undefined,
                  onSelect: () => setAsking(false),
                },
              ]
            : []),
          {
            label: t("review.openProfile"),
            icon: <UserRound />,
            onSelect: () => window.open(`/u/${creator.handle}`, "_blank", "noopener"),
          },
        ]}
      />
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        title={
          asking
            ? t("review.trustTitle", { name: nameOf({ user: creator }) })
            : t("review.untrustTitle", { name: nameOf({ user: creator }) })
        }
        description={asking ? t("review.trustHint") : t("review.untrustHint")}
        confirmLabel={asking ? t("review.trustCreator") : t("review.untrustCreator")}
        send={async () =>
          asking !== null && trust.mutateAsync({ userId: creator.id, trusted: asking })
        }
      />
    </>
  );
}
